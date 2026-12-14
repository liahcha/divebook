-- ============================================================================
-- Dive Journal (Bubu's Paper Dive) — Production PostgreSQL + PostGIS Schema
-- Target: Supabase (PostgreSQL 15+ / PostGIS 3+)
-- Principles enforced at DB layer:
--   P3 Safety-neutrality : xp_ledger strictly whitelists safe kinds (no depth/count/streak-days)
--   P4 Offline-first     : offline_client_id unique keys for idempotent sync
--   P5 Verified promotion: user observations & site submissions staged before official promotion
--   P6 Legal compliance  : Google Places stores ONLY google_place_id (never rating/reviews)
--   R1~R10 Stamp guards  : unique (dive_id, issuer_id), append-only audit log trigger, geospatial indexes
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. ENUM TYPES
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 2. PROFILES & INSTRUCTOR VERIFICATION
-- ----------------------------------------------------------------------------
CREATE TABLE profiles (
  id                    UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  handle                TEXT UNIQUE NOT NULL CHECK (handle ~ '^@[a-z0-9_]{2,24}$'),
  display_name          TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 40),
  role                  user_role_enum NOT NULL DEFAULT 'diver',
  preferred_mode        dive_mode_enum NOT NULL DEFAULT 'scuba',
  preferred_theme       theme_pref_enum NOT NULL DEFAULT 'pastel',
  locale                TEXT NOT NULL DEFAULT 'ko' CHECK (locale IN ('ko', 'en')),

  -- Certification metadata (self-reported unless verified)
  agency                TEXT,
  cert_level            TEXT,
  level_rank            SMALLINT NOT NULL DEFAULT 10,
  is_instructor         BOOLEAN NOT NULL DEFAULT FALSE,
  instructor_verified   BOOLEAN NOT NULL DEFAULT FALSE,
  instructor_verified_at TIMESTAMPTZ, -- Used for R5: first 7 days = 10/day rate limit

  -- Gamification summary (materialized from xp_ledger & dives)
  xp                    INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  level_num             SMALLINT NOT NULL DEFAULT 1 CHECK (level_num >= 1),
  pearls                INTEGER NOT NULL DEFAULT 0 CHECK (pearls >= 0),
  bubu_stage            SMALLINT NOT NULL DEFAULT 1 CHECK (bubu_stage BETWEEN 1 AND 5),
  cosmetics             JSONB NOT NULL DEFAULT '{"head":null,"face":null,"back":null,"trail":null,"bg":null}'::jsonb,

  -- Streaks & Tanks (Note: log_streak_weeks is weekly; NO daily dive streak!)
  quiz_streak_days      INTEGER NOT NULL DEFAULT 0 CHECK (quiz_streak_days >= 0),
  log_streak_weeks      INTEGER NOT NULL DEFAULT 0 CHECK (log_streak_weeks >= 0),
  streak_freezes        SMALLINT NOT NULL DEFAULT 2 CHECK (streak_freezes >= 0),
  tanks                 SMALLINT NOT NULL DEFAULT 5 CHECK (tanks BETWEEN 0 AND 5),
  tanks_refilled_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE instructor_verifications (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  agency                TEXT NOT NULL,
  instructor_number     TEXT NOT NULL,
  cert_level            TEXT NOT NULL,
  proof_storage_key     TEXT, -- Private R2 key
  status                verification_status_enum NOT NULL DEFAULT 'pending',
  reviewed_by           UUID REFERENCES profiles(id),
  reviewed_at           TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. DIVE SITES, SHOPS, LIVEABOARDS & SPECIES CATALOG (P5, P6)
-- ----------------------------------------------------------------------------
CREATE TABLE dive_sites (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                  TEXT UNIQUE NOT NULL,
  name                  TEXT NOT NULL,
  region                TEXT NOT NULL,
  country_code          CHAR(2) NOT NULL,
  location              GEOGRAPHY(POINT, 4326) NOT NULL,
  accuracy_m            INTEGER DEFAULT 10,
  typical_depth_min_m   NUMERIC(5,1),
  typical_depth_max_m   NUMERIC(5,1),
  current_strength      TEXT, -- calm | moderate | strong | drift
  site_type             TEXT, -- reef | wall | wreck | muck | bluehole | cleaning_station
  peak_seasons          SMALLINT[] DEFAULT '{}', -- months 1..12
  data_source           TEXT NOT NULL DEFAULT 'OpenStreetMap · OBIS/GBIF · Community',
  osm_id                TEXT,
  status                verification_status_enum NOT NULL DEFAULT 'verified',
  submitted_by          UUID REFERENCES profiles(id),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dive_sites_geo ON dive_sites USING GIST (location);
CREATE INDEX idx_dive_sites_region ON dive_sites (region, country_code);

-- P6: NEVER store Google ratings or review texts! Store ONLY google_place_id for runtime lookup.
CREATE TABLE dive_shops (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                  TEXT NOT NULL,
  kind                  TEXT NOT NULL CHECK (kind IN ('shop', 'liveaboard')),
  region                TEXT NOT NULL,
  country_code          CHAR(2) NOT NULL,
  location              GEOGRAPHY(POINT, 4326) NOT NULL,
  google_place_id       TEXT, -- Runtime lookup only (never cache Google rating/reviews in DB)
  partner_price_from_usd NUMERIC(8,2),
  community_avg_price_usd NUMERIC(8,2),
  community_price_count INTEGER NOT NULL DEFAULT 0,
  website_url           TEXT,
  status                verification_status_enum NOT NULL DEFAULT 'verified',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dive_shops_geo ON dive_shops USING GIST (location);

CREATE TABLE species_catalog (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scientific_name       TEXT UNIQUE NOT NULL,
  common_name_en        TEXT NOT NULL,
  common_name_ko        TEXT NOT NULL,
  category              TEXT NOT NULL, -- ray | turtle | shark | fish | cephalopod | nudibranch | mammal
  obis_taxon_id         TEXT,
  gbif_taxon_key        TEXT,
  is_protected          BOOLEAN NOT NULL DEFAULT FALSE,
  is_hazardous          BOOLEAN NOT NULL DEFAULT FALSE,
  region_season_map     JSONB NOT NULL DEFAULT '{}'::jsonb, -- {"Nusa Penida": [7,8,9,10,11,12]}
  license_attribution   TEXT NOT NULL DEFAULT 'OBIS/GBIF CC-BY 4.0',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Site-level 12-cell species bingo reference
CREATE TABLE site_species_bingo (
  site_id               UUID NOT NULL REFERENCES dive_sites(id) ON DELETE CASCADE,
  species_id            UUID NOT NULL REFERENCES species_catalog(id) ON DELETE CASCADE,
  slot_order            SMALLINT NOT NULL CHECK (slot_order BETWEEN 1 AND 12),
  rarity                TEXT NOT NULL DEFAULT 'common' CHECK (rarity IN ('common', 'uncommon', 'seasonal', 'rare')),
  PRIMARY KEY (site_id, species_id)
);

-- ----------------------------------------------------------------------------
-- 4. TRIPS, DIVES, PHOTOS & SPECIES OBSERVATIONS (P4 Offline Idempotent)
-- ----------------------------------------------------------------------------
CREATE TABLE trips (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title                 TEXT NOT NULL,
  region                TEXT NOT NULL,
  country_code          CHAR(2) NOT NULL,
  start_date            DATE NOT NULL,
  end_date              DATE NOT NULL,
  auto_clustered        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE dives (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  trip_id               UUID REFERENCES trips(id) ON DELETE SET NULL,
  site_id               UUID REFERENCES dive_sites(id) ON DELETE SET NULL,
  offline_client_id     UUID UNIQUE, -- P4: Prevents duplicate rows on flaky boat-to-shore retry

  dive_number           INTEGER,
  mode                  dive_mode_enum NOT NULL DEFAULT 'scuba',
  source                dive_source_enum NOT NULL DEFAULT 'manual',
  device_name           TEXT,

  -- Snapshot site & GPS at dive time
  site_name             TEXT NOT NULL,
  region                TEXT,
  location              GEOGRAPHY(POINT, 4326),
  accuracy_m            INTEGER,

  -- Telemetry (informational ONLY; never used in XP or rankings per P3)
  dive_started_at       TIMESTAMPTZ NOT NULL,
  depth_m               NUMERIC(5,1) CHECK (depth_m >= 0 AND depth_m <= 350),
  duration_min          SMALLINT CHECK (duration_min >= 0 AND duration_min <= 600),
  temp_c                NUMERIC(4,1),
  vis_m                 NUMERIC(4,1),
  depth_profile         JSONB, -- [{t:0,d:0}, {t:5,d:18.2}, ...]
  gear_details          JSONB DEFAULT '{}'::jsonb, -- suit, weight_kg, tank_l, gas_mix

  -- Paper logbook core (3-line story + up to 3 moods)
  story_lines           TEXT[] NOT NULL DEFAULT ARRAY['','','']
                        CHECK (array_length(story_lines, 1) IS NULL OR array_length(story_lines, 1) <= 3),
  moods                 TEXT[] NOT NULL DEFAULT '{}'
                        CHECK (array_length(moods, 1) IS NULL OR array_length(moods, 1) <= 3),

  -- Freediving safety guard
  freedive_discipline   freedive_discipline_enum,
  freedive_pb_value     NUMERIC(6,1),
  buddy_present         BOOLEAN NOT NULL DEFAULT TRUE,
  is_night_dive         BOOLEAN NOT NULL DEFAULT FALSE,
  is_cleanup_dive       BOOLEAN NOT NULL DEFAULT FALSE,

  -- UX timing instrumentation (45s rule)
  log_elapsed_ms        INTEGER,

  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dives_user_date ON dives (user_id, dive_started_at DESC);
CREATE INDEX idx_dives_geo ON dives USING GIST (location);

CREATE TABLE dive_photos (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dive_id               UUID NOT NULL REFERENCES dives(id) ON DELETE CASCADE,
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  r2_object_key         TEXT NOT NULL,
  media_type            TEXT NOT NULL DEFAULT 'photo' CHECK (media_type IN ('photo', 'video')),
  ai_candidates         JSONB, -- [{"species_id":...,"confidence":0.96}, ...]
  sort_order            SMALLINT NOT NULL DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- P5: Observations stay personal until verified/promoted to official OBIS/community stats
CREATE TABLE dive_species_observations (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dive_id               UUID NOT NULL REFERENCES dives(id) ON DELETE CASCADE,
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  species_id            UUID NOT NULL REFERENCES species_catalog(id) ON DELETE RESTRICT,
  ai_confidence         NUMERIC(4,3) CHECK (ai_confidence BETWEEN 0 AND 1),
  confirmed_by_user     BOOLEAN NOT NULL DEFAULT TRUE,
  promotion_status      verification_status_enum NOT NULL DEFAULT 'pending',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (dive_id, species_id)
);

-- ----------------------------------------------------------------------------
-- 5. INSTRUCTOR STAMP SYSTEM & ANTI-ABUSE (R1 ~ R10)
-- ----------------------------------------------------------------------------
CREATE TABLE stamp_designs (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id         UUID UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  shape                 TEXT NOT NULL DEFAULT 'circle'
                        CHECK (shape IN ('circle','square','hexagon','shield','shell','ribbon')),
  border_style          TEXT NOT NULL DEFAULT 'double'
                        CHECK (border_style IN ('solid','double','dashed','rope','bubble')),
  ink_code              TEXT NOT NULL DEFAULT 'coral'
                        CHECK (ink_code IN ('coral','navy','forest','sunset','aqua','ink','burgundy','violet')),
  emblem                TEXT NOT NULL DEFAULT 'manta',
  top_text              TEXT NOT NULL CHECK (char_length(top_text) <= 20),
  bottom_text           TEXT NOT NULL, -- Auto-generated from verified agency + level
  texture_level         SMALLINT NOT NULL DEFAULT 2 CHECK (texture_level BETWEEN 0 AND 3),
  signature_svg_path    TEXT,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE stamp_qr_sessions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  session_type          TEXT NOT NULL CHECK (session_type IN ('qr', 'group_code')),
  code                  TEXT UNIQUE NOT NULL,
  site_id               UUID REFERENCES dive_sites(id),
  issuer_location       GEOGRAPHY(POINT, 4326),
  expires_at            TIMESTAMPTZ NOT NULL,
  max_uses              INTEGER NOT NULL DEFAULT 1,
  uses_count            INTEGER NOT NULL DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE stamps (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stamp_type            stamp_type_enum NOT NULL DEFAULT 'instructor',
  issuer_id             UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  recipient_id          UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  dive_id               UUID NOT NULL REFERENCES dives(id) ON DELETE CASCADE,
  site_id               UUID REFERENCES dive_sites(id),
  country_code          CHAR(2),

  -- Immutable snapshot of stamp visuals & issuer credentials at issue time
  issuer_name_snapshot  TEXT NOT NULL,
  agency_snapshot       TEXT,
  level_snapshot        TEXT,
  site_name_snapshot    TEXT NOT NULL,
  design_snapshot       JSONB NOT NULL,
  message               TEXT CHECK (char_length(message) <= 120),

  issue_method          stamp_issue_method_enum NOT NULL,
  fraud_score           SMALLINT NOT NULL DEFAULT 0 CHECK (fraud_score BETWEEN 0 AND 100),
  state                 stamp_state_enum NOT NULL DEFAULT 'issued',
  issued_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at            TIMESTAMPTZ,
  revoke_reason         TEXT,

  -- R3: One instructor can only stamp a given dive once
  UNIQUE (dive_id, issuer_id),
  CHECK (issuer_id <> recipient_id)
);

CREATE INDEX idx_stamps_recipient ON stamps (recipient_id, issued_at DESC);
-- Supports R4/R5 rate-limit & R6 mutual-loop checks efficiently
CREATE INDEX idx_stamps_issuer_recent ON stamps (issuer_id, issued_at DESC);
CREATE INDEX idx_stamps_pair_recent ON stamps (issuer_id, recipient_id, issued_at DESC);

CREATE TABLE stamp_requests (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id          UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  instructor_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  dive_id               UUID NOT NULL REFERENCES dives(id) ON DELETE CASCADE,
  site_name             TEXT NOT NULL,
  state                 stamp_request_state_enum NOT NULL DEFAULT 'pending',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at           TIMESTAMPTZ
);

-- R10: Append-only audit log for ALL stamp issues, revocations, and rejections
CREATE TABLE stamp_audit_logs (
  id                    BIGSERIAL PRIMARY KEY,
  action                TEXT NOT NULL CHECK (action IN ('issue_ok','issue_denied','issue_held','revoked','reported')),
  error_code            TEXT, -- e.g. DJ-STAMP-409, DJ-STAMP-410, DJ-STAMP-403, DJ-STAMP-429, DJ-STAMP-412, DJ-STAMP-451
  issuer_id             UUID REFERENCES profiles(id),
  recipient_id          UUID REFERENCES profiles(id),
  dive_id               UUID REFERENCES dives(id),
  stamp_id              UUID REFERENCES stamps(id),
  fraud_score           SMALLINT,
  metadata              JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION prevent_audit_mutation() RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'stamp_audit_logs is append-only (R10 violation)';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_stamp_audit_immutable
  BEFORE UPDATE OR DELETE ON stamp_audit_logs
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_mutation();

-- ----------------------------------------------------------------------------
-- 6. SAFETY-NEUTRAL GAMIFICATION (P3 Enforced at DB Layer!)
-- ----------------------------------------------------------------------------
CREATE TABLE xp_ledger (
  id                    BIGSERIAL PRIMARY KEY,
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  -- Strict whitelist per §12.4. Depth, dive count, bottom time, consecutive dive days CANNOT exist here.
  kind                  TEXT NOT NULL CHECK (kind IN (
                          'log_save', 'story_3lines', 'photo_attach', 'species_confirm',
                          'species_first_new', 'community_verify', 'quiz_correct',
                          'quiz_complete', 'path_node', 'cleanup', 'stamp_instructor',
                          'stamp_buddy', 'invite_bonus', 'stamp_revoked_clawback'
                        )),
  amount                INTEGER NOT NULL,
  ref_id                UUID,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_xp_ledger_user_week ON xp_ledger (user_id, created_at DESC);

CREATE TABLE badges_catalog (
  code                  TEXT PRIMARY KEY,
  category              TEXT NOT NULL CHECK (category IN ('count','species','media','social','stamp','eco','travel','quiz')),
  icon                  TEXT NOT NULL,
  name_ko               TEXT NOT NULL,
  name_en               TEXT NOT NULL,
  rule_json             JSONB NOT NULL, -- DSL evaluated using whitelisted metrics ONLY
  xp_reward             INTEGER NOT NULL DEFAULT 50 CHECK (xp_reward >= 0)
);

CREATE TABLE user_badges (
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  badge_code            TEXT NOT NULL REFERENCES badges_catalog(code) ON DELETE RESTRICT,
  earned_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, badge_code)
);

CREATE TABLE dive_path_nodes (
  id                    TEXT PRIMARY KEY,
  region                TEXT NOT NULL,
  sort_order            SMALLINT NOT NULL,
  icon                  TEXT NOT NULL,
  label_ko              TEXT NOT NULL,
  label_en              TEXT NOT NULL,
  xp_reward             INTEGER NOT NULL,
  is_seasonal           BOOLEAN NOT NULL DEFAULT FALSE,
  season_label          TEXT,
  condition_json        JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE user_path_progress (
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  node_id               TEXT NOT NULL REFERENCES dive_path_nodes(id) ON DELETE CASCADE,
  state                 path_node_state_enum NOT NULL DEFAULT 'locked',
  progress_ratio        NUMERIC(3,2) NOT NULL DEFAULT 0.00 CHECK (progress_ratio BETWEEN 0 AND 1),
  completed_at          TIMESTAMPTZ,
  PRIMARY KEY (user_id, node_id)
);

CREATE TABLE quiz_questions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category              TEXT NOT NULL, -- species | eco | safety | buoyancy
  is_safety             BOOLEAN NOT NULL DEFAULT FALSE, -- If TRUE: wrong answer NEVER deducts tank!
  prompt_ko             TEXT NOT NULL,
  prompt_en             TEXT NOT NULL,
  options_ko            TEXT[] NOT NULL,
  options_en            TEXT[] NOT NULL,
  correct_idx           SMALLINT NOT NULL,
  explanation_ko        TEXT NOT NULL,
  explanation_en        TEXT NOT NULL,
  silhouette_key        TEXT
);

CREATE TABLE quiz_attempts (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  question_id           UUID NOT NULL REFERENCES quiz_questions(id),
  selected_idx          SMALLINT NOT NULL,
  is_correct            BOOLEAN NOT NULL,
  tank_deducted         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE friendships (
  user_a                UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_b                UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status                TEXT NOT NULL CHECK (status IN ('pending', 'accepted')),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_a, user_b),
  CHECK (user_a < user_b)
);

-- ----------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS) BASELINE
-- ----------------------------------------------------------------------------
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE dives ENABLE ROW LEVEL SECURITY;
ALTER TABLE dive_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE stamps ENABLE ROW LEVEL SECURITY;
ALTER TABLE stamp_designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE stamp_audit_logs ENABLE ROW LEVEL SECURITY;

-- Users read/update own profile; public fields readable by authenticated users
CREATE POLICY profiles_select_auth ON profiles FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY profiles_update_own  ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Dives belong to owner
CREATE POLICY dives_all_own ON dives FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY dive_photos_all_own ON dive_photos FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Stamps readable by recipient or issuer; inserts/updates ONLY via Edge Function (service_role)
CREATE POLICY stamps_select_party ON stamps FOR SELECT TO authenticated
  USING (auth.uid() = recipient_id OR auth.uid() = issuer_id);

-- Instructor owns their stamp design
CREATE POLICY stamp_designs_own ON stamp_designs FOR ALL TO authenticated
  USING (auth.uid() = instructor_id) WITH CHECK (auth.uid() = instructor_id);

-- XP ledger readable by owner; writes ONLY via server/RPC
CREATE POLICY xp_ledger_select_own ON xp_ledger FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Audit logs readable by service_role/admin only
CREATE POLICY stamp_audit_admin_only ON stamp_audit_logs FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
