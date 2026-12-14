-- ============================================================================
-- Dive Book — Development Accounts & 150 Dive Logs Seed (Supabase SQL Editor)
-- Creates 2 ready-to-login dev accounts:
--   1) Diver (Scuba 100 + Freedive 50 = 150 logs):
--        Email: dev.diver@divebook.app   / Password: DiveBookDev2026!
--   2) Verified Instructor (SSI Instructor):
--        Email: dev.instructor@divebook.app / Password: DiveBookDev2026!
-- Safe to re-run (idempotent ON CONFLICT guards).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  v_diver_id      UUID := '11111111-1111-4111-8111-111111111111';
  v_inst_id       UUID := '22222222-2222-4222-8222-222222222222';
  v_pw_hash       TEXT := crypt('DiveBookDev2026!', gen_salt('bf'));
  v_i             INT;
  v_mode          dive_mode_enum;
  v_disc          freedive_discipline_enum;
  v_site_names    TEXT[] := ARRAY['Manta Point','Crystal Bay','SD Point','문섬 한개창','범섬 본섬','Zamami Reef','Blue Corner','Pescador Island','Barracuda Point'];
  v_regions       TEXT[] := ARRAY['Nusa Penida','Nusa Penida','Nusa Penida','Jeju','Jeju','Okinawa','Palau','Moalboal','Sipadan'];
  v_countries     TEXT[] := ARRAY['ID','ID','ID','KR','KR','JP','PW','PH','MY'];
  v_lats          DOUBLE PRECISION[] := ARRAY[-8.80216,-8.71450,-8.67120,33.22690,33.21750,26.22890,7.13620,9.92440,4.11490];
  v_lngs          DOUBLE PRECISION[] := ARRAY[115.54431,115.45810,115.51240,126.56530,126.51620,127.30250,134.22110,123.34260,118.62880];
  v_idx           INT;
  v_dive_id       UUID;
  v_first_dive_id UUID;
BEGIN
  -- 1. Auth Users (Supabase Auth compatible)
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  VALUES
    (v_diver_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
     'dev.diver@divebook.app', v_pw_hash, NOW(),
     '{"provider":"email","providers":["email"],"app_role":"diver"}'::jsonb,
     '{"display_name":"지원 (Dev 다이버)"}'::jsonb, NOW(), NOW()),
    (v_inst_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
     'dev.instructor@divebook.app', v_pw_hash, NOW(),
     '{"provider":"email","providers":["email"],"app_role":"instructor"}'::jsonb,
     '{"display_name":"Daniel K. (Dev 강사)"}'::jsonb, NOW(), NOW())
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at)
  VALUES
    (gen_random_uuid(), v_diver_id, 'dev.diver@divebook.app',
     jsonb_build_object('sub', v_diver_id::text, 'email', 'dev.diver@divebook.app'), 'email', NOW(), NOW()),
    (gen_random_uuid(), v_inst_id, 'dev.instructor@divebook.app',
     jsonb_build_object('sub', v_inst_id::text, 'email', 'dev.instructor@divebook.app'), 'email', NOW(), NOW())
  ON CONFLICT DO NOTHING;

  -- 2. Profiles
  INSERT INTO public.profiles (
    id, handle, display_name, role, preferred_mode, agency, cert_level, level_rank,
    is_instructor, instructor_verified, instructor_verified_at,
    xp, level_num, pearls, bubu_stage, quiz_streak_days, log_streak_weeks, tanks
  )
  VALUES
    (v_diver_id, '@jiwon_dev', '지원 (Dev 다이버)', 'diver', 'scuba', 'PADI', 'Rescue Diver / AIDA 3', 30,
     FALSE, FALSE, NULL, 4820, 33, 420, 4, 14, 8, 5),
    (v_inst_id, '@daniel_inst', 'Daniel K. (Dev 강사)', 'instructor', 'scuba', 'SSI', 'Instructor', 60,
     TRUE, TRUE, NOW() - INTERVAL '45 days', 6450, 44, 680, 5, 21, 12, 5)
  ON CONFLICT (id) DO NOTHING;

  -- 3. Instructor Stamp Design
  INSERT INTO public.stamp_designs (
    instructor_id, shape, border_style, ink_code, emblem, top_text, bottom_text, texture_level, signature_svg_path
  )
  VALUES (
    v_inst_id, 'circle', 'double', 'coral', 'manta', 'DANIEL K.', 'SSI INSTRUCTOR', 2,
    'M 32 76 Q 48 64 56 75 T 84 71'
  )
  ON CONFLICT (instructor_id) DO NOTHING;

  -- 4. 150 Realistic Dive Logs for Dev Diver (100 Scuba + 50 Freedive)
  FOR v_i IN 1..150 LOOP
    v_idx := ((v_i - 1) % 9) + 1;
    IF (v_i % 3 = 0) THEN
      v_mode := 'freedive';
      v_disc := (ARRAY['CWT','FIM','STA','DYN'])[((v_i / 3 - 1) % 4) + 1]::freedive_discipline_enum;
    ELSE
      v_mode := 'scuba';
      v_disc := NULL;
    END IF;

    INSERT INTO public.dives (
      user_id, offline_client_id, dive_number, mode, source, device_name,
      site_name, region, country_code, location, accuracy_m,
      dive_started_at, depth_m, duration_min, temp_c, vis_m,
      story_lines, moods, freedive_discipline, freedive_pb_value, buddy_present
    )
    VALUES (
      v_diver_id,
      ('11111111-1111-4111-8111-' || lpad(v_i::text, 12, '0'))::uuid,
      v_i,
      v_mode,
      CASE WHEN v_i % 4 = 0 THEN 'manual'::dive_source_enum ELSE 'computer'::dive_source_enum END,
      CASE WHEN v_i % 4 = 0 THEN NULL ELSE 'Garmin Descent Mk3' END,
      CASE WHEN v_mode = 'freedive' THEN v_site_names[v_idx] || ' Buoy' ELSE v_site_names[v_idx] END,
      v_regions[v_idx],
      v_countries[v_idx],
      ST_SetSRID(ST_MakePoint(v_lngs[v_idx], v_lats[v_idx]), 4326)::geography,
      6,
      NOW() - ((151 - v_i) * INTERVAL '36 hours'),
      CASE WHEN v_mode = 'freedive' AND v_disc IN ('STA','DYN') THEN 2.0 ELSE 14.0 + ((v_i * 7) % 18) END,
      42 + (v_i % 15),
      25.5,
      20.0,
      ARRAY['물속이 조용해지는 순간', '시야가 트이며 푸른 바다가 열렸다', '오래 기억하고 싶은 다이빙 #' || v_i],
      ARRAY['감동', '평온'],
      v_disc,
      CASE
        WHEN v_disc = 'CWT' THEN -(18 + (v_i % 20))
        WHEN v_disc = 'FIM' THEN -(15 + (v_i % 16))
        WHEN v_disc = 'STA' THEN 180 + (v_i % 75)
        WHEN v_disc = 'DYN' THEN 55 + (v_i % 35)
        ELSE NULL
      END,
      NOT (v_mode = 'freedive' AND v_i IN (141, 123))
    )
    ON CONFLICT (offline_client_id) DO NOTHING
    RETURNING id INTO v_dive_id;

    IF v_i = 150 AND v_dive_id IS NOT NULL THEN
      v_first_dive_id := v_dive_id;
    END IF;
  END LOOP;

  -- 5. Sample Issued Stamp + Pending Request + Safety-Neutral XP Ledger
  IF v_first_dive_id IS NOT NULL THEN
    INSERT INTO public.stamps (
      stamp_type, issuer_id, recipient_id, dive_id, country_code,
      issuer_name_snapshot, agency_snapshot, level_snapshot, site_name_snapshot,
      design_snapshot, message, issue_method, state
    )
    VALUES (
      'instructor', v_inst_id, v_diver_id, v_first_dive_id, 'ID',
      'Daniel K.', 'SSI', 'Instructor', 'Manta Point Buoy',
      '{"shape":"circle","border":"double","ink":"coral","emblem":"manta"}'::jsonb,
      '150번째 다이빙 축하해요!', 'qr', 'issued'
    )
    ON CONFLICT (dive_id, issuer_id) DO NOTHING;

    INSERT INTO public.stamp_requests (requester_id, instructor_id, dive_id, site_name, state)
    VALUES (v_diver_id, v_inst_id, v_first_dive_id, 'Manta Point Buoy', 'pending')
    ON CONFLICT DO NOTHING;
  END IF;

  INSERT INTO public.xp_ledger (user_id, kind, amount)
  VALUES
    (v_diver_id, 'log_save', 1500),
    (v_diver_id, 'story', 750),
    (v_diver_id, 'species_confirm', 1200),
    (v_diver_id, 'instructor_stamp', 400),
    (v_inst_id, 'log_save', 2000),
    (v_inst_id, 'community_verify', 900);
END $$;
