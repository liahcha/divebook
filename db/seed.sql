-- ============================================================================
-- Dive Journal (Bubu's Paper Dive) — Initial Seed Data
-- Matches prototype seed entities: Nusa Penida sites, species, badges, path, quiz
-- ============================================================================

INSERT INTO dive_sites (slug, name, region, country_code, location, accuracy_m, typical_depth_min_m, typical_depth_max_m, current_strength, site_type, peak_seasons)
VALUES
  ('manta-point-penida', 'Manta Point', 'Nusa Penida', 'ID', ST_SetSRID(ST_MakePoint(115.54431, -8.80216), 4326)::geography, 6, 8.0, 25.0, 'moderate', 'cleaning_station', ARRAY[1,2,3,4,5,6,7,8,9,10,11,12]),
  ('crystal-bay-penida', 'Crystal Bay', 'Nusa Penida', 'ID', ST_SetSRID(ST_MakePoint(115.45810, -8.71450), 4326)::geography, 8, 12.0, 32.0, 'strong', 'reef', ARRAY[7,8,9,10,11,12]),
  ('sd-point-penida',    'SD Point',    'Nusa Penida', 'ID', ST_SetSRID(ST_MakePoint(115.51240, -8.67120), 4326)::geography, 7, 10.0, 28.0, 'drift', 'drift', ARRAY[4,5,6,7,8,9,10]),
  ('munseom-jeju',       '문섬 한개창',   'Jeju',        'KR', ST_SetSRID(ST_MakePoint(126.56530, 33.22690), 4326)::geography, 5, 10.0, 24.0, 'moderate', 'wall', ARRAY[6,7,8,9,10]),
  ('kerama-zamami',      'Zamami Reef', 'Okinawa',     'JP', ST_SetSRID(ST_MakePoint(127.30250, 26.22890), 4326)::geography, 6, 8.0, 22.0, 'calm', 'reef', ARRAY[4,5,6,7,8,9,10,11]),
  ('blue-corner-palau',  'Blue Corner', 'Palau',       'PW', ST_SetSRID(ST_MakePoint(134.22110, 7.13620), 4326)::geography, 9, 14.0, 30.0, 'strong', 'wall', ARRAY[11,12,1,2,3,4])
ON CONFLICT (slug) DO NOTHING;

INSERT INTO species_catalog (scientific_name, common_name_en, common_name_ko, category, is_protected, is_hazardous)
VALUES
  ('Mobula alfredi',       'Reef manta ray',  '산호초 만타가오리', 'ray',        TRUE,  FALSE),
  ('Chelonia mydas',       'Green turtle',    '푸른바다거북',     'turtle',     TRUE,  FALSE),
  ('Labroides dimidiatus', 'Cleaner wrasse',  '청소놀래기',       'fish',       FALSE, FALSE),
  ('Mola alexandrini',     'Oceanic sunfish', '몰라몰라(개복치)', 'fish',       TRUE,  FALSE),
  ('Eucrossorhinus dasypogon', 'Wobbegong shark', '워베공 상어', 'shark',      FALSE, FALSE),
  ('Eretmochelys imbricata', 'Hawksbill turtle', '매부리바다거북', 'turtle',   TRUE,  FALSE),
  ('Rhincodon typus',      'Whale shark',     '고래상어',         'shark',      TRUE,  FALSE),
  ('Hapalochlaena lunulata','Blue-ringed octopus','파란고리문어', 'cephalopod', FALSE, TRUE)
ON CONFLICT (scientific_name) DO NOTHING;

INSERT INTO badges_catalog (code, category, icon, name_ko, name_en, rule_json, xp_reward)
VALUES
  ('first_dive',          'count',   '🌊', '첫 다이브',       'First Dive',       '{"all":[{"metric":"dive_count","op":">=","value":1}]}', 50),
  ('dives_100',           'count',   '💯', '100 다이브',      '100 Dives',        '{"all":[{"metric":"dive_count","op":">=","value":100}]}', 300),
  ('big5_manta',          'species', '🐠', '첫 만타',         'First Manta',      '{"all":[{"metric":"species_seen","op":"includes","value":"Reef manta ray"}]}', 120),
  ('stamp_first',         'stamp',   '🔖', '첫 도장',         'First Stamp',      '{"all":[{"metric":"stamp_count","op":">=","value":1}]}', 80),
  ('stamp_instructors_5', 'stamp',   '✍️', '강사 5명',        '5 Instructors',    '{"all":[{"metric":"distinct_stamp_issuers","op":">=","value":5}]}', 200),
  ('stamp_countries_3',   'stamp',   '🌏', '3개국 도장',      '3 Country Stamps', '{"all":[{"metric":"distinct_stamp_countries","op":">=","value":3}]}', 200),
  ('stamp_loyal_10',      'stamp',   '💙', 'My Instructor',  'My Instructor',    '{"all":[{"metric":"max_same_issuer_count","op":">=","value":10}]}', 250),
  ('first_video',         'media',   '🎬', '첫 영상',         'First Video',      '{"all":[{"metric":"video_count","op":">=","value":1}]}', 60),
  ('story_10',            'media',   '✍️', '3줄 일기 10회',   '10 Stories',       '{"all":[{"metric":"story_count","op":">=","value":10}]}', 100),
  ('streak_log_4w',       'media',   '🔥', '로그 4주 연속',   '4-Week Log Streak','{"all":[{"metric":"log_streak_weeks","op":">=","value":4}]}', 150),
  ('friends_10',          'social',  '👥', '친구 10명',       '10 Buddies',       '{"all":[{"metric":"friend_count","op":">=","value":10}]}', 150),
  ('cleanup_1',           'eco',     '🧹', '첫 클린업',       'First Cleanup',    '{"all":[{"metric":"cleanup_count","op":">=","value":1}]}', 150),
  ('liveaboard_first',    'travel',  '🚤', '첫 리브어보드',   'First Liveaboard', '{"all":[{"metric":"trip_count","op":">=","value":1}]}', 200),
  ('quiz_streak_7',       'quiz',    '🧠', '퀴즈 7일',        '7-Day Quiz',       '{"all":[{"metric":"quiz_streak","op":">=","value":7}]}', 120)
ON CONFLICT (code) DO NOTHING;

INSERT INTO dive_path_nodes (id, region, sort_order, icon, label_ko, label_en, xp_reward, is_seasonal, season_label)
VALUES
  ('n1', 'Nusa Penida', 1, '🐠', '만타 만나기',    'Meet a Manta',     120, FALSE, NULL),
  ('n2', 'Nusa Penida', 2, '🐢', '거북 3종',       '3 Turtle Species',  90, FALSE, NULL),
  ('n3', 'Nusa Penida', 3, '🐟', '몰라몰라 찾기',  'Spot a Mola Mola', 150, TRUE,  '12월 한정'),
  ('n4', 'Nusa Penida', 4, '🦈', '워베공 상어',    'Wobbegong Shark',  120, FALSE, NULL),
  ('n5', 'Nusa Penida', 5, '🏅', 'Penida 마스터', 'Penida Master',    300, FALSE, NULL)
ON CONFLICT (id) DO NOTHING;
