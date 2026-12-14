-- =============================================================================
-- Dive Book — Multi-Book Marine Encyclopedia Schema & Factual Taxonomy Seed
-- Note: Contains factual scientific nomenclature & book taxonomy only.
-- All species photographs are loaded at runtime via iNaturalist / Wikimedia CC APIs.
-- Zero proprietary PDFs or copyrighted text are stored in this repository.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.marine_guide_books (
  id TEXT PRIMARY KEY,
  title_ko TEXT NOT NULL,
  title_en TEXT NOT NULL,
  subtitle_ko TEXT NOT NULL,
  region_tag TEXT NOT NULL,
  accent TEXT NOT NULL,
  cover_icon TEXT NOT NULL,
  open_db_taxon_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.marine_book_species (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL REFERENCES public.marine_guide_books(id) ON DELETE CASCADE,
  scientific_name TEXT NOT NULL,
  common_en TEXT NOT NULL,
  common_ko TEXT NOT NULL,
  family_name TEXT,
  category TEXT NOT NULL,
  icon_key TEXT NOT NULL,
  regions TEXT[] NOT NULL DEFAULT '{}',
  is_protected BOOLEAN NOT NULL DEFAULT false,
  is_hazardous BOOLEAN NOT NULL DEFAULT false,
  license_source TEXT NOT NULL DEFAULT 'iNaturalist / OBIS / GBIF (CC)'
);

ALTER TABLE public.marine_guide_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marine_book_species ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read marine_guide_books" ON public.marine_guide_books;
CREATE POLICY "Public read marine_guide_books" ON public.marine_guide_books FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read marine_book_species" ON public.marine_book_species;
CREATE POLICY "Public read marine_book_species" ON public.marine_book_species FOR SELECT USING (true);

INSERT INTO public.marine_guide_books (id, title_ko, title_en, subtitle_ko, region_tag, accent, cover_icon, open_db_taxon_id)
VALUES
  ('book-nudibranch', '누디브랜치 · 바다민달팽이 도감', 'Indo-Pacific Nudibranchs & Sea Slugs', '종류별 갯민숭달팽이(도리드·크로모도리스·에올리드·양누디)', '인도·태평양 전역', '#C94F3D', 'nudibranch', '47113'),
  ('book-seahorse-pipefish', '해마 · 실고기 · 프로그피쉬 도감', 'Seahorses, Pipefishes & Frogfishes', '피그미 해마, 유령실고기, 시드래곤, 위장 어류 전문 도감', '코랄 트라이앵글 · 호주', '#D98E1B', 'seahorse', '47178'),
  ('book-pacific-fish', '태평양 열대 리프 어류 도감', 'Tropical Pacific Reef Fishes', '엔젤·나비고기·흰동가리·놀래기·곰치·바라쿠다 핵심 어류', '열대 태평양 · 미크로네시아', '#14C7AB', 'clownfish', '47178'),
  ('book-reef-creatures', '리프 크리처 · 무척추동물 도감', 'Reef Creatures & Invertebrates', '문어·갑오징어·새우·게·편형동물·극피동물 수중 마크로', '인도·태평양 마크로 성지', '#7B4FD6', 'octopus', '47459'),
  ('book-coral-triangle', '필리핀 · 코랄 트라이앵글 연산호 도감', 'Coral Triangle & Philippines Reefs', '연산호·부채산호·바다거북·정어리 떼·몰라몰라 생태계', '필리핀 · 인도네시아 · 말레이시아', '#2F6B4A', 'coral', '47534'),
  ('book-korea-east-asia', '한국 · 제주 & 동아시아 어류 도감', 'Korea, Jeju & East Asia Marine Life', '제주 문섬·범섬 연산호와 한반도·일본 근해 다이버 어류', '대한민국 · 일본 · 대만', '#2A4A72', 'coral', '47178'),
  ('book-pelagic-giants', '대물 상어 · 가오리 · 고래 도감', 'Pelagic Giants: Sharks, Rays & Whales', '전세계 다이버 버킷리스트 대물 (만타·고래상어·상어·혹등고래)', '전세계 외해 · 몰디브 · 갈라파고스', '#4A6FA5', 'manta', '47273'),
  ('book-redsea-caribbean', '홍해 · 인도양 & 카리브 특산 도감', 'Red Sea, Indian Ocean & Caribbean', '이집트 홍해 고유종, 카리브해·지중해·갈라파고스 특산 생물', '홍해 · 카리브 · 지중해', '#1E8A94', 'turtle', '47178')
ON CONFLICT (id) DO UPDATE SET
  title_ko = EXCLUDED.title_ko,
  title_en = EXCLUDED.title_en,
  subtitle_ko = EXCLUDED.subtitle_ko;
