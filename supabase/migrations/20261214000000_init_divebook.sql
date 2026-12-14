-- ============================================================================
-- Dive Book (Bubu's Paper Dive) — Initial Supabase Migration (Free-Tier Ready)
-- Enforces:
--   P3 Safety-neutrality : xp_ledger whitelist CHECK (zero depth/count/daily-dive XP)
--   P4 Offline-first     : dives.offline_client_id UNIQUE for idempotent sync
--   P5 Verified promotion: pending -> verified staging for user sites & species
--   P6 Legal compliance  : dive_shops stores ONLY google_place_id (never rating/reviews)
--   R1~R10 Stamp guards  : UNIQUE(dive_id, issuer_id), PostGIS GIST, immutable audit trigger
--   Supabase Security    : RLS on all public tables, TO authenticated + (select auth.uid()),
--                          UPDATE WITH CHECK, security_invoker views, Storage upsert policies
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. ENUM TYPES
CREATE TYPE user_role_enum AS ENUM ('diver', 'instructor', 'admin');
CREATE TYPE dive_mode_enum AS ENUM ('scuba', 'freedive');
CREATE TYPE theme_pref_enum AS ENUM ('pastel', 'paper', 'dark');
CREATE TYPE verification_status_enum AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE dive_source_enum AS ENUM ('computer', 'manual');
CREATE TYPE stamp_type_enum AS ENUM ('instructor', 'buddy', 'shop');
CREATE TYPE stamp_state_enum AS ENUM ('issued', 'pending_review', 'revoked');
CREATE TYPE stamp_request_state_enum AS ENUM ('pending', 'approved', 'rejected', 'expired');
CREATE TYPE stamp_issue_method_enum AS ENUM ('qr', 'group_code', 'proximity', 'request');
CREATE TYPE path_node_state_enum AS ENUM ('locked', 'current', 'done');
CREATE TYPE freedive_discipline_enum AS ENUM ('CWT', 'FIM', 'STA', 'DYN', 'CNF', 'CWTB');

-- 2. PROFILES & INSTRUCTOR VERIFICATIONS
CREATE TABLE public.profiles (
  id                     UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  handle                 TEXT UNIQUE NOT NULL CHECK (handle ~ '^@[a-z0-9_]{2,24}$'),
  display_name           TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 40),
  role                   user_role_enum NOT NULL DEFAULT 'diver',
  preferred_mode         dive_mode_enum NOT NULL DEFAULT 'scuba',
  preferred_theme        theme_pref_enum NOT NULL DEFAULT 'pastel',
  locale                 TEXT NOT NULL DEFAULT 'ko' CHECK (locale IN ('ko', 'en')),

  agency                 TEXT,
  cert_level             TEXT,
  level_rank             SMALLINT NOT NULL DEFAULT 10,
  is_instructor          BOOLEAN NOT NULL DEFAULT FALSE,
  instructor_verified    BOOLEAN NOT NULL DEFAULT FALSE,
  instructor_verified_at TIMESTAMPTZ,

  xp                     INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  level_num              SMALLINT NOT NULL DEFAULT 1 CHECK (level_num >= 1),
  pearls                 INTEGER NOT NULL DEFAULT 0 CHECK (pearls >= 0),
  bubu_stage             SMALLINT NOT NULL DEFAULT 1 CHECK (bubu_stage BETWEEN 1 AND 5),
  cosmetics              JSONB NOT NULL DEFAULT '{"head":null,"face":null,"back":null,"trail":null,"bg":null}'::jsonb,

  quiz_streak_days       INTEGER NOT NULL DEFAULT 0 CHECK (quiz_streak_days >= 0),
  log_streak_weeks       INTEGER NOT NULL DEFAULT 0 CHECK (log_streak_weeks >= 0),
  streak_freezes         SMALLINT NOT NULL DEFAULT 2 CHECK (streak_freezes >= 0),
  tanks                  SMALLINT NOT NULL DEFAULT 5 CHECK (tanks BETWEEN 0 AND 5),
  tanks_refilled_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.instructor_verifications (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  agency                 TEXT NOT NULL,
  instructor_number      TEXT NOT NULL,
  cert_level             TEXT NOT NULL,
  proof_storage_key      TEXT,
  status                 verification_status_enum NOT NULL DEFAULT 'pending',
  reviewed_by            UUID REFERENCES public.profiles(id),
  reviewed_at            TIMESTAMPTZ,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. DIVE SITES, SHOPS, SPECIES CATALOG
CREATE TABLE public.dive_sites (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                   TEXT UNIQUE NOT NULL,
  name                   TEXT NOT NULL,
  region                 TEXT NOT NULL,
  country_code           CHAR(2) NOT NULL,
  location               GEOGRAPHY(POINT, 4326) NOT NULL,
  accuracy_m             INTEGER DEFAULT 10,
  typical_depth_min_m    NUMERIC(5,1),
  typical_depth_max_m    NUMERIC(5,1),
  current_strength       TEXT,
  site_type              TEXT,
  peak_seasons           SMALLINT[] DEFAULT '{}',
  data_source            TEXT NOT NULL DEFAULT 'OpenStreetMap · OBIS/GBIF · Community',
  osm_id                 TEXT,
  status                 verification_status_enum NOT NULL DEFAULT 'verified',
  submitted_by           UUID REFERENCES public.profiles(id),
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dive_sites_geo ON public.dive_sites USING GIST (location);
CREATE INDEX idx_dive_sites_region ON public.dive_sites (region, country_code);

CREATE TABLE public.dive_shops (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                   TEXT NOT NULL,
  kind                   TEXT NOT NULL CHECK (kind IN ('shop', 'liveaboard')),
  region                 TEXT NOT NULL,
  country_code           CHAR(2) NOT NULL,
  location               GEOGRAPHY(POINT, 4326) NOT NULL,
  google_place_id        TEXT, -- Runtime lookup ONLY (P6)
  partner_price_from_usd NUMERIC(8,2),
  community_avg_price_usd NUMERIC(8,2),
  community_price_count  INTEGER NOT NULL DEFAULT 0,
  website_url            TEXT,
  status                 verification_status_enum NOT NULL DEFAULT 'verified',
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dive_shops_geo ON public.dive_shops USING GIST (location);

CREATE TABLE public.species_catalog (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scientific_name        TEXT UNIQUE NOT NULL,
  common_name_en         TEXT NOT NULL,
  common_name_ko         TEXT NOT NULL,
  category               TEXT NOT NULL,
  obis_taxon_id          TEXT,
  gbif_taxon_key         TEXT,
  is_protected           BOOLEAN NOT NULL DEFAULT FALSE,
  is_hazardous           BOOLEAN NOT NULL DEFAULT FALSE,
  region_season_map      JSONB NOT NULL DEFAULT '{}'::jsonb,
  license_attribution    TEXT NOT NULL DEFAULT 'OBIS/GBIF CC-BY 4.0',
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.site_species_bingo (
  site_id                UUID NOT NULL REFERENCES public.dive_sites(id) ON DELETE CASCADE,
  species_id             UUID NOT NULL REFERENCES public.species_catalog(id) ON DELETE CASCADE,
  slot_order             SMALLINT NOT NULL CHECK (slot_order BETWEEN 1 AND 12),
  rarity                 TEXT NOT NULL DEFAULT 'common' CHECK (rarity IN ('common','uncommon','seasonal','rare')),
  PRIMARY KEY (site_id, species_id)
);

-- 4. TRIPS, DIVES, PHOTOS & OBSERVATIONS
CREATE TABLE public.trips (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title                  TEXT NOT NULL,
  region                 TEXT NOT NULL,
  country_code           CHAR(2) NOT NULL,
  start_date             DATE NOT NULL,
  end_date               DATE NOT NULL,
  auto_clustered         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.dives (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  trip_id                UUID REFERENCES public.trips(id) ON DELETE SET NULL,
  site_id                UUID REFERENCES public.dive_sites(id) ON DELETE SET NULL,
  offline_client_id      UUID UNIQUE,

  dive_number            INTEGER,
  mode                   dive_mode_enum NOT NULL DEFAULT 'scuba',
  source                 dive_source_enum NOT NULL DEFAULT 'manual',
  device_name            TEXT,

  site_name              TEXT NOT NULL,
  region                 TEXT,
  country_code           CHAR(2),
  location               GEOGRAPHY(POINT, 4326),
  accuracy_m             INTEGER,

  dive_started_at        TIMESTAMPTZ NOT NULL,
  depth_m                NUMERIC(5,1) CHECK (depth_m >= 0 AND depth_m <= 350),
  duration_min           SMALLINT CHECK (duration_min >= 0 AND duration_min <= 600),
  temp_c                 NUMERIC(4,1),
  vis_m                  NUMERIC(4,1),
  depth_profile          JSONB,
  gear_details           JSONB DEFAULT '{}'::jsonb,

  story_lines            TEXT[] NOT NULL DEFAULT ARRAY['','','']
                         CHECK (array_length(story_lines, 1) IS NULL OR array_length(story_lines, 1) <= 3),
  moods                  TEXT[] NOT NULL DEFAULT '{}'
                         CHECK (array_length(moods, 1) IS NULL OR array_length(moods, 1) <= 3),

  freedive_discipline    freedive_discipline_enum,
  freedive_pb_value      NUMERIC(6,1),
  buddy_present          BOOLEAN NOT NULL DEFAULT TRUE,
  is_night_dive          BOOLEAN NOT NULL DEFAULT FALSE,
  is_cleanup_dive        BOOLEAN NOT NULL DEFAULT FALSE,
  log_elapsed_ms         INTEGER,

  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dives_user_date ON public.dives (user_id, dive_started_at DESC);
CREATE INDEX idx_dives_geo ON public.dives USING GIST (location);

CREATE TABLE public.dive_photos (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dive_id                UUID NOT NULL REFERENCES public.dives(id) ON DELETE CASCADE,
  user_id                UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  storage_key            TEXT NOT NULL,
  storage_provider       TEXT NOT NULL DEFAULT 'supabase' CHECK (storage_provider IN ('supabase','r2')),
  media_type             TEXT NOT NULL DEFAULT 'photo' CHECK (media_type IN ('photo','video')),
  ai_candidates          JSONB,
  sort_order             SMALLINT NOT NULL DEFAULT 0,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.dive_species_observations (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dive_id                UUID NOT NULL REFERENCES public.dives(id) ON DELETE CASCADE,
  user_id                UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  species_id             UUID NOT NULL REFERENCES public.species_catalog(id) ON DELETE RESTRICT,
  ai_confidence          NUMERIC(4,3) CHECK (ai_confidence BETWEEN 0 AND 1),
  confirmed_by_user      BOOLEAN NOT NULL DEFAULT TRUE,
  promotion_status       verification_status_enum NOT NULL DEFAULT 'pending',
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (dive_id, species_id)
);

-- 5. INSTRUCTOR STAMP SYSTEM & ANTI-ABUSE (R1~R10)
CREATE TABLE public.stamp_designs (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id          UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  shape                  TEXT NOT NULL DEFAULT 'circle'
                         CHECK (shape IN ('circle','square','hexagon','shield','shell','ribbon')),
  border_style           TEXT NOT NULL DEFAULT 'double'
                         CHECK (border_style IN ('solid','double','dashed','rope','bubble')),
  ink_code               TEXT NOT NULL DEFAULT 'coral'
                         CHECK (ink_code IN ('coral','navy','forest','sunset','aqua','ink','burgundy','violet')),
  emblem                 TEXT NOT NULL DEFAULT 'manta',
  top_text               TEXT NOT NULL CHECK (char_length(top_text) <= 20),
  bottom_text            TEXT NOT NULL,
  texture_level          SMALLINT NOT NULL DEFAULT 2 CHECK (texture_level BETWEEN 0 AND 3),
  signature_svg_path     TEXT,
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.stamp_qr_sessions (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_type           TEXT NOT NULL CHECK (session_type IN ('qr','group_code')),
  code                   TEXT UNIQUE NOT NULL,
  site_id                UUID REFERENCES public.dive_sites(id),
  issuer_location        GEOGRAPHY(POINT, 4326),
  expires_at             TIMESTAMPTZ NOT NULL,
  max_uses               INTEGER NOT NULL DEFAULT 1,
  uses_count             INTEGER NOT NULL DEFAULT 0,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.stamps (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stamp_type             stamp_type_enum NOT NULL DEFAULT 'instructor',
  issuer_id              UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  recipient_id           UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  dive_id                UUID NOT NULL REFERENCES public.dives(id) ON DELETE CASCADE,
  site_id                UUID REFERENCES public.dive_sites(id),
  country_code           CHAR(2),

  issuer_name_snapshot   TEXT NOT NULL,
  agency_snapshot        TEXT,
  level_snapshot         TEXT,
  site_name_snapshot     TEXT NOT NULL,
  design_snapshot        JSONB NOT NULL,
  message                TEXT CHECK (char_length(message) <= 120),

  issue_method           stamp_issue_method_enum NOT NULL,
  fraud_score            SMALLINT NOT NULL DEFAULT 0 CHECK (fraud_score BETWEEN 0 AND 100),
  state                  stamp_state_enum NOT NULL DEFAULT 'issued',
  issued_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at             TIMESTAMPTZ,
  revoke_reason          TEXT,

  UNIQUE (dive_id, issuer_id),
  CHECK (issuer_id <> recipient_id)
);

CREATE INDEX idx_stamps_recipient ON public.stamps (recipient_id, issued_at DESC);
CREATE INDEX idx_stamps_issuer_recent ON public.stamps (issuer_id, issued_at DESC);
CREATE INDEX idx_stamps_pair_recent ON public.stamps (issuer_id, recipient_id, issued_at DESC);

CREATE TABLE public.stamp_requests (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id           UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  instructor_id          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  dive_id                UUID NOT NULL REFERENCES public.dives(id) ON DELETE CASCADE,
  site_name              TEXT NOT NULL,
  state                  stamp_request_state_enum NOT NULL DEFAULT 'pending',
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at            TIMESTAMPTZ
);

CREATE TABLE public.stamp_audit_logs (
  id                     BIGSERIAL PRIMARY KEY,
  action                 TEXT NOT NULL CHECK (action IN ('issue_ok','issue_denied','issue_held','revoked','reported')),
  error_code             TEXT,
  issuer_id              UUID REFERENCES public.profiles(id),
  recipient_id           UUID REFERENCES public.profiles(id),
  dive_id                UUID REFERENCES public.dives(id),
  stamp_id               UUID REFERENCES public.stamps(id),
  fraud_score            SMALLINT,
  metadata               JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.prevent_audit_mutation() RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'stamp_audit_logs is append-only (R10 violation)';
END;
$$;

CREATE TRIGGER trg_stamp_audit_immutable
  BEFORE UPDATE OR DELETE ON public.stamp_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_mutation();

-- 6. SAFETY-NEUTRAL GAMIFICATION (P3)
CREATE TABLE public.xp_ledger (
  id                     BIGSERIAL PRIMARY KEY,
  user_id                UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind                   TEXT NOT NULL CHECK (kind IN (
                           'log_save','story','photo','species_confirm','new_species',
                           'community_verify','quiz_correct','quiz_complete','path_node',
                           'cleanup','instructor_stamp','buddy_stamp','invite','stamp_revoked_clawback'
                         )),
  amount                 INTEGER NOT NULL,
  ref_id                 UUID,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_xp_ledger_user_week ON public.xp_ledger (user_id, created_at DESC);

CREATE TABLE public.badges_catalog (
  code                   TEXT PRIMARY KEY,
  category               TEXT NOT NULL CHECK (category IN ('count','species','media','social','stamp','eco','travel','quiz')),
  icon                   TEXT NOT NULL,
  name_ko                TEXT NOT NULL,
  name_en                TEXT NOT NULL,
  rule_json              JSONB NOT NULL,
  xp_reward              INTEGER NOT NULL DEFAULT 50 CHECK (xp_reward >= 0)
);

CREATE TABLE public.user_badges (
  user_id                UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_code             TEXT NOT NULL REFERENCES public.badges_catalog(code) ON DELETE RESTRICT,
  earned_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, badge_code)
);

CREATE TABLE public.dive_path_nodes (
  id                     TEXT PRIMARY KEY,
  region                 TEXT NOT NULL,
  sort_order             SMALLINT NOT NULL,
  icon                   TEXT NOT NULL,
  label_ko               TEXT NOT NULL,
  label_en               TEXT NOT NULL,
  xp_reward              INTEGER NOT NULL,
  is_seasonal            BOOLEAN NOT NULL DEFAULT FALSE,
  season_label           TEXT,
  condition_json         JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE public.user_path_progress (
  user_id                UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  node_id                TEXT NOT NULL REFERENCES public.dive_path_nodes(id) ON DELETE CASCADE,
  state                  path_node_state_enum NOT NULL DEFAULT 'locked',
  progress_ratio         NUMERIC(3,2) NOT NULL DEFAULT 0.00 CHECK (progress_ratio BETWEEN 0 AND 1),
  completed_at           TIMESTAMPTZ,
  PRIMARY KEY (user_id, node_id)
);

CREATE TABLE public.quiz_questions (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category               TEXT NOT NULL,
  is_safety              BOOLEAN NOT NULL DEFAULT FALSE,
  prompt_ko              TEXT NOT NULL,
  prompt_en              TEXT NOT NULL,
  options_ko             TEXT[] NOT NULL,
  options_en             TEXT[] NOT NULL,
  correct_idx            SMALLINT NOT NULL,
  explanation_ko         TEXT NOT NULL,
  explanation_en         TEXT NOT NULL,
  silhouette_key         TEXT
);

CREATE TABLE public.quiz_attempts (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id            UUID NOT NULL REFERENCES public.quiz_questions(id),
  selected_idx           SMALLINT NOT NULL,
  is_correct             BOOLEAN NOT NULL,
  tank_deducted          BOOLEAN NOT NULL DEFAULT FALSE,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.friendships (
  user_a                 UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_b                 UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status                 TEXT NOT NULL CHECK (status IN ('pending','accepted')),
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_a, user_b),
  CHECK (user_a < user_b)
);

-- Safety-neutral weekly league view (security_invoker = true per Postgres 15+ best practice)
CREATE VIEW public.weekly_league_standings
WITH (security_invoker = true) AS
SELECT
  p.id AS user_id,
  p.display_name,
  p.handle,
  COALESCE(SUM(x.amount), 0)::INTEGER AS weekly_xp
FROM public.profiles p
LEFT JOIN public.xp_ledger x
  ON x.user_id = p.id
  AND x.created_at >= NOW() - INTERVAL '7 days'
GROUP BY p.id, p.display_name, p.handle;

-- 7. ROW LEVEL SECURITY (ALL PUBLIC TABLES ENABLED)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.instructor_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dive_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dive_shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.species_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_species_bingo ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dive_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dive_species_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stamp_designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stamp_qr_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stamps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stamp_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stamp_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dive_path_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_path_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;

-- Catalog tables: read-only for anon & authenticated
CREATE POLICY dive_sites_read ON public.dive_sites FOR SELECT TO anon, authenticated USING (status = 'verified');
CREATE POLICY dive_shops_read ON public.dive_shops FOR SELECT TO anon, authenticated USING (status = 'verified');
CREATE POLICY species_read ON public.species_catalog FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY bingo_read ON public.site_species_bingo FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY badges_read ON public.badges_catalog FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY path_nodes_read ON public.dive_path_nodes FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY quiz_read ON public.quiz_questions FOR SELECT TO authenticated USING (TRUE);

-- Profiles: own read/insert/update (with BOTH USING and WITH CHECK)
CREATE POLICY profiles_select_own ON public.profiles FOR SELECT TO authenticated USING ((select auth.uid()) = id);
CREATE POLICY profiles_insert_own ON public.profiles FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = id);
CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE TO authenticated
  USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);

-- Instructor verifications: own read/insert
CREATE POLICY inst_ver_select_own ON public.instructor_verifications FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY inst_ver_insert_own ON public.instructor_verifications FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);

-- Trips, dives, photos, observations: strictly owned by auth.uid()
CREATE POLICY trips_own ON public.trips FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY dives_own ON public.dives FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY dive_photos_own ON public.dive_photos FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY observations_own ON public.dive_species_observations FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);

-- Stamps: read-only for recipient or issuer; writes via Cloudflare Worker (service_role)
CREATE POLICY stamps_select_party ON public.stamps FOR SELECT TO authenticated
  USING ((select auth.uid()) = recipient_id OR (select auth.uid()) = issuer_id);
CREATE POLICY stamp_designs_own ON public.stamp_designs FOR ALL TO authenticated
  USING ((select auth.uid()) = instructor_id) WITH CHECK ((select auth.uid()) = instructor_id);
CREATE POLICY stamp_qr_own ON public.stamp_qr_sessions FOR ALL TO authenticated
  USING ((select auth.uid()) = instructor_id) WITH CHECK ((select auth.uid()) = instructor_id);
CREATE POLICY stamp_requests_party ON public.stamp_requests FOR SELECT TO authenticated
  USING ((select auth.uid()) = requester_id OR (select auth.uid()) = instructor_id);
CREATE POLICY stamp_requests_insert ON public.stamp_requests FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = requester_id);

-- Gamification: read own ledger/badges/progress; quiz attempts insert own
CREATE POLICY xp_ledger_select_own ON public.xp_ledger FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY user_badges_select_own ON public.user_badges FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY user_path_own ON public.user_path_progress FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY quiz_attempts_own ON public.quiz_attempts FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY friendships_party ON public.friendships FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_a OR (select auth.uid()) = user_b);

-- 8. SUPABASE STORAGE BUCKET (dive-photos: Private + Upsert-ready policies)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('dive-photos', 'dive-photos', FALSE, 2097152, ARRAY['image/webp','image/jpeg','image/png'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY dive_photos_storage_select ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'dive-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY dive_photos_storage_insert ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'dive-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY dive_photos_storage_update ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'dive-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text)
  WITH CHECK (bucket_id = 'dive-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY dive_photos_storage_delete ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'dive-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
