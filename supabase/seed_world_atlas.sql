-- ============================================================================
-- Dive Book — Global Dive Atlas DB Seed (12 Regions, Sites, Ecosystems, Resorts, Species)
-- Safe to re-run (idempotent ON CONFLICT DO NOTHING).
-- P6 Compliance: dive_shops stores ONLY google_place_id (never stores Google ratings/reviews).
-- ============================================================================

INSERT INTO public.dive_sites (slug, name, region, country_code, location, accuracy_m, typical_depth_min_m, typical_depth_max_m, current_strength, site_type, peak_seasons)
VALUES
  ('manta-point-penida', 'Manta Point', 'Nusa Penida', 'ID', ST_SetSRID(ST_MakePoint(115.54431, -8.80216), 4326)::geography, 6, 8, 25, 'moderate', 'cleaning_station', ARRAY[1,2,3,4,5,6,7,8,9,10,11,12]),
  ('usat-liberty-bali',  'USAT Liberty Wreck', 'Nusa Penida', 'ID', ST_SetSRID(ST_MakePoint(115.59310, -8.27420), 4326)::geography, 5, 5, 30, 'calm', 'wreck', ARRAY[4,5,6,7,8,9,10,11]),
  ('cape-kri-raja',      'Cape Kri', 'Raja Ampat', 'ID', ST_SetSRID(ST_MakePoint(130.69040, -0.55610), 4326)::geography, 8, 5, 35, 'strong', 'reef', ARRAY[10,11,12,1,2,3,4]),
  ('melissas-garden',    'Melissa''s Garden', 'Raja Ampat', 'ID', ST_SetSRID(ST_MakePoint(130.28740, -0.58770), 4326)::geography, 8, 5, 22, 'moderate', 'reef', ARRAY[10,11,12,1,2,3,4]),
  ('beomseom-jeju',      '범섬 본섬', 'Jeju', 'KR', ST_SetSRID(ST_MakePoint(126.51620, 33.21750), 4326)::geography, 5, 12, 28, 'moderate', 'wall', ARRAY[6,7,8,9,10,11]),
  ('manza-dream-hole',   'Manza Dream Hole', 'Okinawa', 'JP', ST_SetSRID(ST_MakePoint(127.85040, 26.50410), 4326)::geography, 6, 6, 28, 'calm', 'cavern', ARRAY[4,5,6,7,8,9,10,11]),
  ('german-channel-pw',  'German Channel', 'Palau', 'PW', ST_SetSRID(ST_MakePoint(134.25910, 7.11450), 4326)::geography, 8, 12, 26, 'moderate', 'cleaning_station', ARRAY[11,12,1,2,3,4,5]),
  ('pescador-cebu',      'Pescador Island', 'Moalboal', 'PH', ST_SetSRID(ST_MakePoint(123.34260, 9.92440), 4326)::geography, 6, 8, 30, 'moderate', 'wall', ARRAY[11,12,1,2,3,4,5]),
  ('balicasag-bohol',    'Balicasag Black Forest', 'Bohol', 'PH', ST_SetSRID(ST_MakePoint(123.68380, 9.51820), 4326)::geography, 6, 10, 28, 'moderate', 'wall', ARRAY[11,12,1,2,3,4,5]),
  ('barracuda-sipadan',  'Barracuda Point', 'Sipadan', 'MY', ST_SetSRID(ST_MakePoint(118.62880, 4.11490), 4326)::geography, 8, 12, 30, 'strong', 'drift', ARRAY[4,5,6,7,8,9,10,11,12]),
  ('maaya-thila-mv',     'Maaya Thila', 'Maldives', 'MV', ST_SetSRID(ST_MakePoint(72.87810, 4.07250), 4326)::geography, 8, 8, 28, 'moderate', 'reef', ARRAY[1,2,3,4,11,12]),
  ('thistlegorm-eg',     'SS Thistlegorm', 'Red Sea', 'EG', ST_SetSRID(ST_MakePoint(33.92030, 27.81420), 4326)::geography, 8, 16, 30, 'moderate', 'wreck', ARRAY[4,5,6,9,10,11]),
  ('dahab-bluehole-eg',  'Dahab Blue Hole', 'Red Sea', 'EG', ST_SetSRID(ST_MakePoint(34.53710, 28.57230), 4326)::geography, 5, 0, 30, 'calm', 'bluehole', ARRAY[3,4,5,6,9,10,11]),
  ('cod-hole-gbr',       'Cod Hole (Ribbon Reef #10)', 'Great Barrier Reef', 'AU', ST_SetSRID(ST_MakePoint(145.65000, -14.66670), 4326)::geography, 10, 8, 24, 'calm', 'reef', ARRAY[6,7,8,9,10,11]),
  ('dos-ojos-mx',        'Cenote Dos Ojos', 'Cozumel & Cenotes', 'MX', ST_SetSRID(ST_MakePoint(-87.39110, 20.32470), 4326)::geography, 5, 4, 10, 'calm', 'cavern', ARRAY[12,1,2,3,4,5,6]),
  ('darwin-arch-ec',     'Darwin Island', 'Galapagos', 'EC', ST_SetSRID(ST_MakePoint(-91.99250, 1.67860), 4326)::geography, 12, 12, 30, 'strong', 'wall', ARRAY[6,7,8,9,10,11])
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.dive_shops (name, kind, region, country_code, location, google_place_id, partner_price_from_usd, community_avg_price_usd, community_price_count)
VALUES
  ('Penida Blue Dive', 'shop', 'Nusa Penida', 'ID', ST_SetSRID(ST_MakePoint(115.515, -8.678), 4326)::geography, 'ChIJ-penida-blue', 85, 82, 37),
  ('Papua Explorers Dive Resort', 'shop', 'Raja Ampat', 'ID', ST_SetSRID(ST_MakePoint(130.579, -0.551), 4326)::geography, 'ChIJ-papua-exp', 240, 235, 41),
  ('서귀포 문섬 다이브센터', 'shop', 'Jeju', 'KR', ST_SetSRID(ST_MakePoint(126.564, 33.238), 4326)::geography, 'ChIJ-seogwipo-dive', 95, 92, 58),
  ('Kerama Blue Divers Naha', 'shop', 'Okinawa', 'JP', ST_SetSRID(ST_MakePoint(127.679, 26.212), 4326)::geography, 'ChIJ-kerama-blue', 115, 110, 46),
  ('Sam''s Tours Palau', 'shop', 'Palau', 'PW', ST_SetSRID(ST_MakePoint(134.455, 7.334), 4326)::geography, 'ChIJ-sams-palau', 165, 160, 63),
  ('Savedra Dive Center Moalboal', 'shop', 'Moalboal', 'PH', ST_SetSRID(ST_MakePoint(123.366, 9.949), 4326)::geography, 'ChIJ-savedra', 65, 62, 74),
  ('Scuba Junkie Mabul', 'shop', 'Sipadan', 'MY', ST_SetSRID(ST_MakePoint(118.630, 4.244), 4326)::geography, 'ChIJ-scuba-junkie', 135, 130, 88),
  ('Euro-Divers Maldives', 'shop', 'Maldives', 'MV', ST_SetSRID(ST_MakePoint(73.540, 4.210), 4326)::geography, 'ChIJ-eurodivers-mv', 145, 140, 52),
  ('Camel Dive Club Sharm El Sheikh', 'shop', 'Red Sea', 'EG', ST_SetSRID(ST_MakePoint(34.329, 27.915), 4326)::geography, 'ChIJ-camel-sharm', 78, 75, 94),
  ('Mike Ball Dive Expeditions', 'liveaboard', 'Great Barrier Reef', 'AU', ST_SetSRID(ST_MakePoint(145.778, -16.925), 4326)::geography, 'ChIJ-mike-ball', 260, 255, 68),
  ('Dressel Divers Cozumel', 'shop', 'Cozumel & Cenotes', 'MX', ST_SetSRID(ST_MakePoint(-86.992, 20.436), 4326)::geography, 'ChIJ-dressel-coz', 95, 92, 81),
  ('Galapagos Sky Liveaboard', 'liveaboard', 'Galapagos', 'EC', ST_SetSRID(ST_MakePoint(-89.610, -0.902), 4326)::geography, 'ChIJ-galapagos-sky', 680, 660, 45)
ON CONFLICT DO NOTHING;

INSERT INTO public.species_catalog (scientific_name, common_name_en, common_name_ko, category, is_protected, is_hazardous)
VALUES
  ('Mobula birostris', 'Oceanic manta ray', '대왕 만타가오리', 'ray', TRUE, FALSE),
  ('Hemiscyllium freycineti', 'Raja Ampat walking shark', '워킹 샤크(견장상어)', 'shark', TRUE, FALSE),
  ('Alopias pelagicus', 'Pelagic thresher shark', '환도상어(트레셔 샤크)', 'shark', TRUE, FALSE),
  ('Sphyrna lewini', 'Scalloped hammerhead', '홍살귀상어(해머헤드)', 'shark', TRUE, FALSE),
  ('Carcharhinus amblyrhynchos', 'Grey reef shark', '그레이 리프 샤크', 'shark', TRUE, FALSE),
  ('Cheilinus undulatus', 'Napoleon wrasse', '나폴레옹 피쉬', 'fish', TRUE, FALSE),
  ('Sphyraena qenie', 'Chevron barracuda', '바라쿠다 토네이도', 'fish', FALSE, FALSE),
  ('Balaenoptera acutorostrata', 'Dwarf minke whale', '드워프 밍크고래', 'mammal', TRUE, FALSE),
  ('Dendronephthya gigantea', 'Jeju soft coral', '큰수지맨드라미(연산호)', 'macro', TRUE, FALSE),
  ('Hippocampus bargibanti', 'Pygmy seahorse', '피그미 해마', 'macro', TRUE, FALSE)
ON CONFLICT (scientific_name) DO NOTHING;
