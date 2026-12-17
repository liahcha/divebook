import type { SpeciesIconKey } from './world-dive-db';
import {
  EXTRA_GOBIES_BLENNIES,
  EXTRA_KOREA_EAST_ASIA_FISHES,
  EXTRA_PACIFIC_REEF_FISHES,
  EXTRA_SEAHORSE_FROGFISH,
  EXTRA_SHARKS_RAYS,
} from './marine-books-catalog';

export type MarineCategory =
  | 'nudibranch'
  | 'seahorse'
  | 'fish'
  | 'invertebrate'
  | 'coral'
  | 'shark'
  | 'ray'
  | 'turtle'
  | 'mammal';

export interface MarineBookSpecies {
  id: string;
  bookId: string;
  scientificName: string;
  commonEn: string;
  commonKo: string;
  family?: string;
  category: MarineCategory;
  iconKey: SpeciesIconKey;
  regions: string[];
  isProtected?: boolean;
  isHazardous?: boolean;
}

export type MarineBookAxis = 'taxonomy' | 'ocean' | 'country';

export interface MarineGuideBook {
  id: string;
  axis: MarineBookAxis;
  titleKo: string;
  titleEn: string;
  subtitleKo: string;
  regionTag: string;
  accent: string;
  coverGradient: string;
  coverIcon: SpeciesIconKey;
  openDbTaxonId: string;
  species: MarineBookSpecies[];
}

export const MARINE_REFERENCE_SOURCES = [
  { name: 'WoRMS', desc: 'World Register of Marine Species — 전세계 공식 해양 학명 표준' },
  { name: 'FishBase / SeaLifeBase', desc: '글로벌 어류·무척추동물 생태 및 서식지 오픈 DB' },
  { name: 'OBIS (UNESCO) & GBIF', desc: '전세계 해역·수심별 해양생물 분포 데이터' },
  { name: 'iNaturalist Public API', desc: '시민과학자 검증(Research Grade) CC 라이선스 실사 사진·다국어명' },
  { name: 'Sea Slug Forum', desc: '호주 박물관 누디브랜치(갯민숭달팽이) 과별 분류 기준' },
  { name: 'Reef Life Survey (RLS)', desc: '다이버 기반 전세계 산호초 생물 다양성 조사 프로젝트' },
] as const;

export const MARINE_GUIDE_BOOKS: MarineGuideBook[] = [
  {
    id: 'book-nudibranch',
    axis: 'taxonomy',
    titleKo: '누디브랜치 · 바다민달팽이 도감',
    titleEn: 'Indo-Pacific Nudibranchs & Sea Slugs',
    subtitleKo: '종류별 갯민숭달팽이(도리드·크로모도리스·에올리드·양누디)',
    regionTag: '인도·태평양 전역',
    accent: '#C94F3D',
    coverGradient: 'linear-gradient(135deg, #7A2E3C 0%, #C94F3D 55%, #FFB02E 100%)',
    coverIcon: 'nudibranch',
    openDbTaxonId: '47113',
    species: [
      { id: 'nudi-anna', bookId: 'book-nudibranch', scientificName: 'Chromodoris annae', commonEn: "Anna's Chromodoris", commonKo: '안나스 크로모도리스', family: 'Chromodorididae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['필리핀 아닐라오', '인도네시아 렘베', '보홀'] },
      { id: 'nudi-pikachu', bookId: 'book-nudibranch', scientificName: 'Thecacera pacifica', commonEn: 'Pikachu Nudibranch', commonKo: '피카츄 누디브랜치', family: 'Polyceridae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['인도네시아 렘베', '필리핀 아닐라오', '발리'] },
      { id: 'nudi-sheep', bookId: 'book-nudibranch', scientificName: 'Costasiella kuroshimae', commonEn: 'Leaf Sheep (Shaun the Sheep)', commonKo: '양 누디 (션더쉽)', family: 'Costasiellidae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['필리핀 아닐라오', '오키나와', '렘베'] },
      { id: 'nudi-spanish', bookId: 'book-nudibranch', scientificName: 'Hexabranchus sanguineus', commonEn: 'Spanish Dancer', commonKo: '스패니시 댄서', family: 'Hexabranchidae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['홍해', '인도네시아', '필리핀'] },
      { id: 'nudi-bullocki', bookId: 'book-nudibranch', scientificName: 'Hypselodoris bullockii', commonEn: "Bullock's Hypselodoris", commonKo: '불로치 힙셀로도리스', family: 'Chromodorididae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['필리핀 보홀', '코모도', '시파단'] },
      { id: 'nudi-lochi', bookId: 'book-nudibranch', scientificName: 'Chromodoris lochi', commonEn: "Loch's Chromodoris", commonKo: '로크스 크로모도리스', family: 'Chromodorididae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['누사 페니다', '필리핀', '라자 암팟'] },
      { id: 'nudi-neon', bookId: 'book-nudibranch', scientificName: 'Nembrotha kubaryana', commonEn: 'Variable Neon Slug', commonKo: '네온 넴브로타 누디', family: 'Polyceridae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['아닐라오', '렘베', '코모도'] },
      { id: 'nudi-bluedragon', bookId: 'book-nudibranch', scientificName: 'Glaucus atlanticus', commonEn: 'Blue Dragon Sea Slug', commonKo: '블루 드래곤 갯민숭', family: 'Glaucidae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['태평양 외해', '호주', '남아공'], isHazardous: true },
      { id: 'nudi-varicosa', bookId: 'book-nudibranch', scientificName: 'Phyllidia varicosa', commonEn: 'Varicose Phyllidia', commonKo: '혹 필리디아 누디', family: 'Phyllidiidae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['제주도', '필리핀', '태국 시밀란'] },
      { id: 'nudi-pustulosa', bookId: 'book-nudibranch', scientificName: 'Phyllidiella pustulosa', commonEn: 'Pustulose Wart Slug', commonKo: '분홍혹 필리디엘라', family: 'Phyllidiidae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['인도·태평양 전역', '발리', '보홀'] },
      { id: 'nudi-friedegg', bookId: 'book-nudibranch', scientificName: 'Phyllidia ocellata', commonEn: 'Fried Egg Nudibranch', commonKo: '계란후라이 누디', family: 'Phyllidiidae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['필리핀', '인도네시아', '호주 GBR'] },
      { id: 'nudi-panda', bookId: 'book-nudibranch', scientificName: 'Jorunna funebris', commonEn: 'Dotted Jorunna (Panda Nudi)', commonKo: '판다 조루나 누디', family: 'Discodorididae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['아닐라오', '모알보알', '발리'] },
      { id: 'nudi-bunny', bookId: 'book-nudibranch', scientificName: 'Jorunna parva', commonEn: 'Sea Bunny', commonKo: '바다토끼 (시버니)', family: 'Discodorididae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['일본', '필리핀 아닐라오', '제주도'] },
      { id: 'nudi-exoptata', bookId: 'book-nudibranch', scientificName: 'Coryphellina exoptata', commonEn: 'Purple Flabellina', commonKo: '퍼플 플라벨리나', family: 'Flabellinidae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['아닐라오', '렘베', '보홀'] },
      { id: 'nudi-kuniei', bookId: 'book-nudibranch', scientificName: 'Goniobranchus kuniei', commonEn: "Kunie's Chromodoris", commonKo: '쿠니에 고니오브랜쿠스', family: 'Chromodorididae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['라자 암팟', '필리핀', '팔라우'] },
      { id: 'nudi-coi', bookId: 'book-nudibranch', scientificName: 'Goniobranchus coi', commonEn: "Coi's Nudibranch", commonKo: '코이 누디브랜치', family: 'Chromodorididae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['아닐라오', '렘베', '보홀'] },
      { id: 'nudi-tryoni', bookId: 'book-nudibranch', scientificName: 'Hypselodoris tryoni', commonEn: "Tryon's Risbecia", commonKo: '트라이오니 누디', family: 'Chromodorididae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['인도네시아', '필리핀', '시파단'] },
      { id: 'nudi-apolegma', bookId: 'book-nudibranch', scientificName: 'Hypselodoris apolegma', commonEn: 'Purple-margined Hypselodoris', commonKo: '자주테두리 누디', family: 'Chromodorididae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['코모도', '누사 페니다', '보홀'] },
      { id: 'nudi-batangas', bookId: 'book-nudibranch', scientificName: 'Halgerda batangas', commonEn: 'Batangas Halgerda', commonKo: '바탕가스 할게르다', family: 'Discodorididae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['필리핀 아닐라오', '코론', '렘베'] },
      { id: 'nudi-donut', bookId: 'book-nudibranch', scientificName: 'Doto greenamyeri', commonEn: 'Donut Nudibranch', commonKo: '도넛 누디브랜치', family: 'Dotidae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['아닐라오', '렘베'] },
      { id: 'nudi-cristata', bookId: 'book-nudibranch', scientificName: 'Nembrotha cristata', commonEn: 'Crested Nembrotha', commonKo: '초록점 넴브로타', family: 'Polyceridae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['코모도', '누사 페니다', '필리핀'] },
      { id: 'nudi-willani', bookId: 'book-nudibranch', scientificName: 'Chromodoris willani', commonEn: "Willan's Chromodoris", commonKo: '윌란스 크로모도리스', family: 'Chromodorididae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['인도네시아', '필리핀', '팔라우'] },
      { id: 'nudi-trilobatum', bookId: 'book-nudibranch', scientificName: 'Ceratosoma trilobatum', commonEn: 'Three-lobed Ceratosoma', commonKo: '세잎 케라토소마', family: 'Chromodorididae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['홍해', '인도양', '필리핀'] },
      { id: 'nudi-bilas', bookId: 'book-nudibranch', scientificName: 'Samla bilas', commonEn: 'Bilas Flabellina', commonKo: '빌라스 플라벨리나', family: 'Samlanidae', category: 'nudibranch', iconKey: 'nudibranch', regions: ['라자 암팟', '렘베', '아닐라오'] },
    ],
  },
  {
    id: 'book-seahorse-pipefish',
    axis: 'taxonomy',
    titleKo: '해마 · 실고기 · 프로그피쉬 도감',
    titleEn: 'Seahorses, Pipefishes & Frogfishes',
    subtitleKo: '피그미 해마, 유령실고기, 시드래곤, 위장 어류 전문 도감',
    regionTag: '코랄 트라이앵글 · 호주',
    accent: '#D98E1B',
    coverGradient: 'linear-gradient(135deg, #9B6207 0%, #D98E1B 55%, #FFB02E 100%)',
    coverIcon: 'seahorse',
    openDbTaxonId: '47178',
    species: [
      { id: 'sh-bargibanti', bookId: 'book-seahorse-pipefish', scientificName: 'Hippocampus bargibanti', commonEn: "Bargibant's Pygmy Seahorse", commonKo: '바기반트 피그미 해마', family: 'Syngnathidae', category: 'seahorse', iconKey: 'seahorse', regions: ['라자 암팟', '보홀', '렘베'], isProtected: true },
      { id: 'sh-denise', bookId: 'book-seahorse-pipefish', scientificName: 'Hippocampus denise', commonEn: "Denise's Pygmy Seahorse", commonKo: '데니스 피그미 해마', family: 'Syngnathidae', category: 'seahorse', iconKey: 'seahorse', regions: ['라자 암팟', '렘베', '아닐라오'], isProtected: true },
      { id: 'sh-pontohi', bookId: 'book-seahorse-pipefish', scientificName: 'Hippocampus pontohi', commonEn: "Pontoh's Pygmy Seahorse", commonKo: '폰토 피그미 해마', family: 'Syngnathidae', category: 'seahorse', iconKey: 'seahorse', regions: ['렘베', '라자 암팟', '코모도'], isProtected: true },
      { id: 'sh-kuda', bookId: 'book-seahorse-pipefish', scientificName: 'Hippocampus kuda', commonEn: 'Spotted Seahorse', commonKo: '복해마', family: 'Syngnathidae', category: 'seahorse', iconKey: 'seahorse', regions: ['필리핀', '인도네시아', '일본'], isProtected: true },
      { id: 'sh-ornate-gp', bookId: 'book-seahorse-pipefish', scientificName: 'Solenostomus paradoxus', commonEn: 'Ornate Ghost Pipefish', commonKo: '화려한 유령실고기', family: 'Solenostomidae', category: 'seahorse', iconKey: 'seahorse', regions: ['아닐라오', '렘베', '보홀', '제주'] },
      { id: 'sh-robust-gp', bookId: 'book-seahorse-pipefish', scientificName: 'Solenostomus cyanopterus', commonEn: 'Robust Ghost Pipefish', commonKo: '로버스트 유령실고기', family: 'Solenostomidae', category: 'seahorse', iconKey: 'seahorse', regions: ['시밀란', '렘베', '필리핀'] },
      { id: 'sh-halimeda-gp', bookId: 'book-seahorse-pipefish', scientificName: 'Solenostomus halimeda', commonEn: 'Halimeda Ghost Pipefish', commonKo: '할리메다 유령실고기', family: 'Solenostomidae', category: 'seahorse', iconKey: 'seahorse', regions: ['코모도', '라자 암팟', '아닐라오'] },
      { id: 'sh-banded-pipe', bookId: 'book-seahorse-pipefish', scientificName: 'Dunckerocampus dactyliophorus', commonEn: 'Banded Pipefish', commonKo: '줄무늬 실고기', family: 'Syngnathidae', category: 'seahorse', iconKey: 'seahorse', regions: ['필리핀', '팔라우', '홍해'] },
      { id: 'sh-leafy', bookId: 'book-seahorse-pipefish', scientificName: 'Phycodurus eques', commonEn: 'Leafy Seadragon', commonKo: '리피 시드래곤', family: 'Syngnathidae', category: 'seahorse', iconKey: 'seahorse', regions: ['남호주'], isProtected: true },
      { id: 'sh-weedy', bookId: 'book-seahorse-pipefish', scientificName: 'Phyllopteryx taeniolatus', commonEn: 'Weedy Seadragon', commonKo: '위디 시드래곤', family: 'Syngnathidae', category: 'seahorse', iconKey: 'seahorse', regions: ['호주'], isProtected: true },
      { id: 'fg-hairy', bookId: 'book-seahorse-pipefish', scientificName: 'Antennarius striatus', commonEn: 'Hairy Frogfish', commonKo: '털 프로그피쉬 (씬벵이)', family: 'Antennariidae', category: 'seahorse', iconKey: 'frogfish', regions: ['렘베', '아닐라오', '제주도'] },
      { id: 'fg-commerson', bookId: 'book-seahorse-pipefish', scientificName: 'Antennarius commerson', commonEn: "Commerson's Giant Frogfish", commonKo: '커머슨즈 자이언트 프로그피쉬', family: 'Antennariidae', category: 'seahorse', iconKey: 'frogfish', regions: ['보홀', '모알보알', '코모도'] },
      { id: 'fg-painted', bookId: 'book-seahorse-pipefish', scientificName: 'Antennarius pictus', commonEn: 'Painted Frogfish', commonKo: '페인티드 프로그피쉬', family: 'Antennariidae', category: 'seahorse', iconKey: 'frogfish', regions: ['아닐라오', '발리', '필리핀'] },
      { id: 'fg-clown', bookId: 'book-seahorse-pipefish', scientificName: 'Antennarius maculatus', commonEn: 'Warty Clown Frogfish', commonKo: '광대 프로그피쉬', family: 'Antennariidae', category: 'seahorse', iconKey: 'frogfish', regions: ['렘베', '보홀', '라자 암팟'] },
      { id: 'sh-dragon', bookId: 'book-seahorse-pipefish', scientificName: 'Eurypegasus draconis', commonEn: 'Short Dragonfish (Seamoth)', commonKo: '쇼트 드래곤피쉬 (바다나방)', family: 'Pegasidae', category: 'seahorse', iconKey: 'seahorse', regions: ['렘베', '아닐라오', '홍해'] },
      { id: 'sh-ambon', bookId: 'book-seahorse-pipefish', scientificName: 'Pteroidichthys ambonensis', commonEn: 'Ambon Scorpionfish', commonKo: '암본 스콜피온피쉬', family: 'Scorpaenidae', category: 'seahorse', iconKey: 'frogfish', regions: ['렘베', '아닐라오'], isHazardous: true },
      ...EXTRA_SEAHORSE_FROGFISH,
    ],
  },
  {
    id: 'book-cetaceans',
    axis: 'taxonomy',
    titleKo: '고래 · 돌고래 · 해양포유류 도감',
    titleEn: 'Whales, Dolphins & Marine Mammals',
    subtitleKo: '혹등고래·향유고래·범고래·남방큰돌고래·스피너돌고래·듀공 전세계 고래류 도감',
    regionTag: '전세계 대양 · 모레아 · 제주 · 도미니카',
    accent: '#1B4D7E',
    coverGradient: 'linear-gradient(135deg, #08203E 0%, #1B4D7E 55%, #5FB6D9 100%)',
    coverIcon: 'whale',
    openDbTaxonId: '152870',
    species: [
      { id: 'cet-humpback', bookId: 'book-cetaceans', scientificName: 'Megaptera novaeangliae', commonEn: 'Humpback Whale', commonKo: '혹등고래', family: 'Balaenopteridae', category: 'mammal', iconKey: 'whale', regions: ['모레아', '통가', '오키나와', '소코로'], isProtected: true },
      { id: 'cet-sperm', bookId: 'book-cetaceans', scientificName: 'Physeter macrocephalus', commonEn: 'Sperm Whale', commonKo: '향유고래 (향고래)', family: 'Physeteridae', category: 'mammal', iconKey: 'whale', regions: ['도미니카', '모리셔스', '아조레스', '스리랑카'], isProtected: true },
      { id: 'cet-orca', bookId: 'book-cetaceans', scientificName: 'Orcinus orca', commonEn: 'Orca (Killer Whale)', commonKo: '범고래', family: 'Delphinidae', category: 'mammal', iconKey: 'whale', regions: ['노르웨이 트롬쇠', '바하 칼리포르니아', '뉴질랜드'], isProtected: true },
      { id: 'cet-blue', bookId: 'book-cetaceans', scientificName: 'Balaenoptera musculus', commonEn: 'Blue Whale', commonKo: '대왕고래 (흰긴수염고래)', family: 'Balaenopteridae', category: 'mammal', iconKey: 'whale', regions: ['스리랑카', '멕시코 로레토', '캘리포니아'], isProtected: true },
      { id: 'cet-minke', bookId: 'book-cetaceans', scientificName: 'Balaenoptera acutorostrata', commonEn: 'Dwarf Minke Whale', commonKo: '드워프 밍크고래', family: 'Balaenopteridae', category: 'mammal', iconKey: 'whale', regions: ['호주 그레이트 배리어 리프', '동해'], isProtected: true },
      { id: 'cet-pilot', bookId: 'book-cetaceans', scientificName: 'Globicephala macrorhynchus', commonEn: 'Short-finned Pilot Whale', commonKo: '들쇠고래 (파일럿 웨일)', family: 'Delphinidae', category: 'mammal', iconKey: 'whale', regions: ['테네리페', '하와이 코나', '아조레스'], isProtected: true },
      { id: 'cet-beluga', bookId: 'book-cetaceans', scientificName: 'Delphinapterus leucas', commonEn: 'Beluga Whale', commonKo: '벨루가 (흰고래)', family: 'Monodontidae', category: 'mammal', iconKey: 'whale', regions: ['북극해', '캐나다 허드슨만'], isProtected: true },
      { id: 'cet-bryde', bookId: 'book-cetaceans', scientificName: 'Balaenoptera edeni', commonEn: "Bryde's Whale", commonKo: '브라이드고래', family: 'Balaenopteridae', category: 'mammal', iconKey: 'whale', regions: ['태국만', '남아공 사딘런', '바하 칼리포르니아'], isProtected: true },
      { id: 'cet-fin', bookId: 'book-cetaceans', scientificName: 'Balaenoptera physalus', commonEn: 'Fin Whale', commonKo: '참고래 (긴수염고래)', family: 'Balaenopteridae', category: 'mammal', iconKey: 'whale', regions: ['지중해', '북대서양', '바하 칼리포르니아'], isProtected: true },
      { id: 'cet-gray', bookId: 'book-cetaceans', scientificName: 'Eschrichtius robustus', commonEn: 'Gray Whale', commonKo: '귀신고래', family: 'Eschrichtiidae', category: 'mammal', iconKey: 'whale', regions: ['멕시코 바하 라군', '북태평양'], isProtected: true },
      { id: 'cet-indopacific-dolphin', bookId: 'book-cetaceans', scientificName: 'Tursiops aduncus', commonEn: 'Indo-Pacific Bottlenose Dolphin', commonKo: '제주 남방큰돌고래', family: 'Delphinidae', category: 'mammal', iconKey: 'whale', regions: ['제주 대정', '일본 미쿠라지마', '이집트 홍해'], isProtected: true },
      { id: 'cet-bottlenose', bookId: 'book-cetaceans', scientificName: 'Tursiops truncatus', commonEn: 'Common Bottlenose Dolphin', commonKo: '큰돌고래', family: 'Delphinidae', category: 'mammal', iconKey: 'whale', regions: ['랑기로아', '바하마', '하와이', '홍해'], isProtected: true },
      { id: 'cet-spinner', bookId: 'book-cetaceans', scientificName: 'Stenella longirostris', commonEn: 'Spinner Dolphin', commonKo: '스피너 돌고래 (긴부리돌고래)', family: 'Delphinidae', category: 'mammal', iconKey: 'whale', regions: ['이집트 사타야', '하와이', '몰디브', '발리 로비나'], isProtected: true },
      { id: 'cet-spotted', bookId: 'book-cetaceans', scientificName: 'Stenella frontalis', commonEn: 'Atlantic Spotted Dolphin', commonKo: '대서양 점박이돌고래', family: 'Delphinidae', category: 'mammal', iconKey: 'whale', regions: ['바하마 비미니', '아조레스'], isProtected: true },
      { id: 'cet-dugong', bookId: 'book-cetaceans', scientificName: 'Dugong dugon', commonEn: 'Dugong', commonKo: '듀공 (인어의 모델)', family: 'Dugongidae', category: 'mammal', iconKey: 'whale', regions: ['홍해 마르사 알람', '필리핀 부수앙가', '팔라우'], isProtected: true },
      { id: 'cet-manatee', bookId: 'book-cetaceans', scientificName: 'Trichechus manatus', commonEn: 'West Indian Manatee', commonKo: '매너티 (서인도바다소)', family: 'Trichechidae', category: 'mammal', iconKey: 'whale', regions: ['미국 플로리다 크리스탈리버', '벨리즈'], isProtected: true },
    ],
  },
  {
    id: 'book-gobies-blennies',
    axis: 'taxonomy',
    titleKo: '고비 · 베도라치 · 마크로 어류 도감',
    titleEn: 'Gobies, Blennies & Micro Reef Fishes',
    subtitleKo: '공생 새우고비·파이어고비·블레니·샌드다이버 등 모래밭·산호 틈새 어류',
    regionTag: '아닐라오 · 렘베 · 오키나와 · 제주',
    accent: '#0D9E88',
    coverGradient: 'linear-gradient(135deg, #0D6E7A 0%, #0D9E88 58%, #FFB02E 100%)',
    coverIcon: 'clownfish',
    openDbTaxonId: '47178',
    species: [...EXTRA_GOBIES_BLENNIES],
  },
  {
    id: 'book-pacific-fish',
    axis: 'ocean',
    titleKo: '태평양 열대 리프 어류 도감',
    titleEn: 'Tropical Pacific Reef Fishes',
    subtitleKo: '엔젤·나비고기·흰동가리·놀래기·곰치·바라쿠다 핵심 어류',
    regionTag: '열대 태평양 · 미크로네시아',
    accent: '#14C7AB',
    coverGradient: 'linear-gradient(135deg, #0D6E7A 0%, #14C7AB 60%, #7FE8D5 100%)',
    coverIcon: 'clownfish',
    openDbTaxonId: '47178',
    species: [
      { id: 'pf-clown', bookId: 'book-pacific-fish', scientificName: 'Amphiprion ocellaris', commonEn: 'Clown Anemonefish', commonKo: '흰동가리 (니모)', family: 'Pomacentridae', category: 'fish', iconKey: 'clownfish', regions: ['오키나와', '필리핀', '인도네시아'] },
      { id: 'pf-regaltang', bookId: 'book-pacific-fish', scientificName: 'Paracanthurus hepatus', commonEn: 'Regal Blue Tang', commonKo: '블루 탱 (도리)', family: 'Acanthuridae', category: 'fish', iconKey: 'clownfish', regions: ['팔라우', '몰디브', '호주 GBR'] },
      { id: 'pf-moorish', bookId: 'book-pacific-fish', scientificName: 'Zanclus cornutus', commonEn: 'Moorish Idol', commonKo: '깃대돔 (무어리쉬 아이돌)', family: 'Zanclidae', category: 'fish', iconKey: 'clownfish', regions: ['태평양 전역', '하와이', '발리'] },
      { id: 'pf-royalangel', bookId: 'book-pacific-fish', scientificName: 'Pygoplites diacanthus', commonEn: 'Royal Angelfish', commonKo: '로열 엔젤피쉬', family: 'Pomacanthidae', category: 'fish', iconKey: 'clownfish', regions: ['팔라우', '코모도', '홍해'] },
      { id: 'pf-emperor', bookId: 'book-pacific-fish', scientificName: 'Pomacanthus imperator', commonEn: 'Emperor Angelfish', commonKo: '황제 엔젤피쉬', family: 'Pomacanthidae', category: 'fish', iconKey: 'clownfish', regions: ['인도·태평양 전역', '몰디브'] },
      { id: 'pf-napoleon', bookId: 'book-pacific-fish', scientificName: 'Cheilinus undulatus', commonEn: 'Napoleon Wrasse', commonKo: '나폴레옹 피쉬', family: 'Labridae', category: 'fish', iconKey: 'clownfish', regions: ['팔라우', '시파단', '호주 GBR'], isProtected: true },
      { id: 'pf-bumphead', bookId: 'book-pacific-fish', scientificName: 'Bolbometopon muricatum', commonEn: 'Bumphead Parrotfish', commonKo: '범프헤드 패롯피쉬', family: 'Scaridae', category: 'fish', iconKey: 'barracuda', regions: ['시파단', '발리 툴람벤', '팔라우'], isProtected: true },
      { id: 'pf-bicolour', bookId: 'book-pacific-fish', scientificName: 'Cetoscarus bicolor', commonEn: 'Bicolour Parrotfish', commonKo: '바이컬러 패롯피쉬', family: 'Scaridae', category: 'fish', iconKey: 'clownfish', regions: ['필리핀', '인도네시아', '홍해'] },
      { id: 'pf-banner', bookId: 'book-pacific-fish', scientificName: 'Heniochus singularius', commonEn: 'Singular Bannerfish', commonKo: '싱귤러 배너피쉬', family: 'Chaetodontidae', category: 'fish', iconKey: 'clownfish', regions: ['오키나와', '필리핀', '몰디브'] },
      { id: 'pf-butterfly', bookId: 'book-pacific-fish', scientificName: 'Chaetodon melannotus', commonEn: 'Blackback Butterflyfish', commonKo: '블랙백 버터플라이피쉬', family: 'Chaetodontidae', category: 'fish', iconKey: 'clownfish', regions: ['태평양 산호초', '제주 남부'] },
      { id: 'pf-barracuda', bookId: 'book-pacific-fish', scientificName: 'Sphyraena qenie', commonEn: 'Chevron Barracuda', commonKo: '쉐브론 바라쿠다 떼', family: 'Sphyraenidae', category: 'fish', iconKey: 'barracuda', regions: ['시파단', '팔라우', '피지'] },
      { id: 'pf-jackfish', bookId: 'book-pacific-fish', scientificName: 'Caranx sexfasciatus', commonEn: 'Bigeye Trevally (Jackfish)', commonKo: '잭피쉬 (빅아이 트레발리)', family: 'Carangidae', category: 'fish', iconKey: 'barracuda', regions: ['보홀 발리카삭', '시파단', '팔라우'] },
      { id: 'pf-mandarin', bookId: 'book-pacific-fish', scientificName: 'Synchiropus splendidus', commonEn: 'Mandarinfish', commonKo: '만다린피쉬', family: 'Callionymidae', category: 'fish', iconKey: 'clownfish', regions: ['렘베', '팔라우', '아닐라오'] },
      { id: 'pf-ribboneel', bookId: 'book-pacific-fish', scientificName: 'Rhinomuraena quaesita', commonEn: 'Ribbon Eel', commonKo: '리본 모레이 (리본장어)', family: 'Muraenidae', category: 'fish', iconKey: 'moray', regions: ['발리', '보홀', '라자 암팟'] },
      { id: 'pf-giantmoray', bookId: 'book-pacific-fish', scientificName: 'Gymnothorax javanicus', commonEn: 'Giant Moray', commonKo: '자이언트 모레이 (대왕곰치)', family: 'Muraenidae', category: 'fish', iconKey: 'moray', regions: ['홍해', '몰디브', '태평양 전역'] },
      { id: 'pf-gardeneel', bookId: 'book-pacific-fish', scientificName: 'Heteroconger hassi', commonEn: 'Spotted Garden Eel', commonKo: '스파티드 가든 일', family: 'Congridae', category: 'fish', iconKey: 'moray', regions: ['오키나와', '필리핀', '발리'] },
      { id: 'pf-titan', bookId: 'book-pacific-fish', scientificName: 'Balistoides viridescens', commonEn: 'Titan Triggerfish', commonKo: '타이탄 트리거피쉬', family: 'Balistidae', category: 'fish', iconKey: 'clownfish', regions: ['필리핀', '태국', '몰디브'], isHazardous: true },
      { id: 'pf-clowntrig', bookId: 'book-pacific-fish', scientificName: 'Balistoides conspicillum', commonEn: 'Clown Triggerfish', commonKo: '광대 트리거피쉬', family: 'Balistidae', category: 'fish', iconKey: 'clownfish', regions: ['팔라우', '인도네시아', '몰디브'] },
      { id: 'pf-cleaner', bookId: 'book-pacific-fish', scientificName: 'Labroides dimidiatus', commonEn: 'Bluestreak Cleaner Wrasse', commonKo: '청소놀래기', family: 'Labridae', category: 'fish', iconKey: 'clownfish', regions: ['전세계 열대 산호초'] },
      { id: 'pf-lionfish', bookId: 'book-pacific-fish', scientificName: 'Pterois volitans', commonEn: 'Red Lionfish', commonKo: '쏠배감펭 (라이언피쉬)', family: 'Scorpaenidae', category: 'fish', iconKey: 'frogfish', regions: ['인도·태평양', '홍해'], isHazardous: true },
      ...EXTRA_PACIFIC_REEF_FISHES,
    ],
  },
  {
    id: 'book-reef-creatures',
    axis: 'taxonomy',
    titleKo: '리프 크리처 · 무척추동물 도감',
    titleEn: 'Reef Creatures & Invertebrates',
    subtitleKo: '문어·갑오징어·새우·게·편형동물·극피동물 수중 마크로',
    regionTag: '인도·태평양 마크로 성지',
    accent: '#7B4FD6',
    coverGradient: 'linear-gradient(135deg, #432889 0%, #7B4FD6 58%, #C4A5FF 100%)',
    coverIcon: 'octopus',
    openDbTaxonId: '47459',
    species: [
      { id: 'rc-bluering', bookId: 'book-reef-creatures', scientificName: 'Hapalochlaena lunulata', commonEn: 'Greater Blue-ringed Octopus', commonKo: '파란고리문어', family: 'Octopodidae', category: 'invertebrate', iconKey: 'octopus', regions: ['렘베', '아닐라오', '제주도'], isHazardous: true },
      { id: 'rc-mimic', bookId: 'book-reef-creatures', scientificName: 'Thaumoctopus mimicus', commonEn: 'Mimic Octopus', commonKo: '미믹 문어 (흉내문어)', family: 'Octopodidae', category: 'invertebrate', iconKey: 'octopus', regions: ['인도네시아 렘베', '아닐라오'] },
      { id: 'rc-wunderpus', bookId: 'book-reef-creatures', scientificName: 'Wunderpus photogenicus', commonEn: 'Wunderpus Octopus', commonKo: '원더푸스 문어', family: 'Octopodidae', category: 'invertebrate', iconKey: 'octopus', regions: ['렘베', '아닐라오', '발리'] },
      { id: 'rc-coconut', bookId: 'book-reef-creatures', scientificName: 'Amphioctopus marginatus', commonEn: 'Coconut Octopus', commonKo: '코코넛 문어', family: 'Octopodidae', category: 'invertebrate', iconKey: 'octopus', regions: ['렘베', '아닐라오', '다우인'] },
      { id: 'rc-cuttle', bookId: 'book-reef-creatures', scientificName: 'Sepia latimanus', commonEn: 'Broadclub Cuttlefish', commonKo: '넓적갑오징어', family: 'Sepiidae', category: 'invertebrate', iconKey: 'octopus', regions: ['코모도', '필리핀', '팔라우'] },
      { id: 'rc-flamboyant', bookId: 'book-reef-creatures', scientificName: 'Ascarosepion pfefferi', commonEn: 'Flamboyant Cuttlefish', commonKo: '화려한 갑오징어', family: 'Sepiidae', category: 'invertebrate', iconKey: 'octopus', regions: ['렘베', '아닐라오', '다우인'], isHazardous: true },
      { id: 'rc-harlequin', bookId: 'book-reef-creatures', scientificName: 'Hymenocera picta', commonEn: 'Harlequin Shrimp', commonKo: '할리퀸 쉬림프', family: 'Hymenoceridae', category: 'invertebrate', iconKey: 'nudibranch', regions: ['렘베', '아닐라오', '발리', '하와이'] },
      { id: 'rc-mantis', bookId: 'book-reef-creatures', scientificName: 'Odontodactylus scyllarus', commonEn: 'Peacock Mantis Shrimp', commonKo: '공작 갯가재 (맨티스 쉬림프)', family: 'Odontodactylidae', category: 'invertebrate', iconKey: 'nudibranch', regions: ['인도네시아', '필리핀', '태국'], isHazardous: true },
      { id: 'rc-cleaner', bookId: 'book-reef-creatures', scientificName: 'Lysmata amboinensis', commonEn: 'Pacific Cleaner Shrimp', commonKo: '클리너 쉬림프', family: 'Lysmatidae', category: 'invertebrate', iconKey: 'nudibranch', regions: ['전세계 열대 산호초'] },
      { id: 'rc-orangutan', bookId: 'book-reef-creatures', scientificName: 'Achaeus japonicus', commonEn: 'Orangutan Crab', commonKo: '오랑우탄 크랩', family: 'Inachidae', category: 'invertebrate', iconKey: 'nudibranch', regions: ['아닐라오', '렘베', '보홀'] },
      { id: 'rc-porcelain', bookId: 'book-reef-creatures', scientificName: 'Neopetrolisthes maculatus', commonEn: 'Spotted Porcelain Crab', commonKo: '포슬린 말미잘 게', family: 'Porcellanidae', category: 'invertebrate', iconKey: 'nudibranch', regions: ['필리핀', '인도네시아', '호주'] },
      { id: 'rc-xmasworm', bookId: 'book-reef-creatures', scientificName: 'Spirobranchus giganteus', commonEn: 'Christmas Tree Worm', commonKo: '크리스마스 트리 웜', family: 'Serpulidae', category: 'invertebrate', iconKey: 'coral', regions: ['전세계 산호초'] },
      { id: 'rc-flatworm', bookId: 'book-reef-creatures', scientificName: 'Pseudobiceros bedfordi', commonEn: 'Persian Carpet Flatworm', commonKo: '페르시안 카펫 편형동물', family: 'Pseudocerotidae', category: 'invertebrate', iconKey: 'nudibranch', regions: ['아닐라오', '렘베', '보홀'] },
      { id: 'rc-cowrie', bookId: 'book-reef-creatures', scientificName: 'Cypraea tigris', commonEn: 'Tiger Cowrie', commonKo: '호랑이 개오지', family: 'Cypraeidae', category: 'invertebrate', iconKey: 'nudibranch', regions: ['인도·태평양'] },
    ],
  },
  {
    id: 'book-coral-triangle',
    axis: 'ocean',
    titleKo: '인도·태평양 코랄 트라이앵글 도감',
    titleEn: 'Coral Triangle & Philippines Reefs',
    subtitleKo: '연산호·부채산호·바다거북·정어리 떼·몰라몰라 생태계',
    regionTag: '필리핀 · 인도네시아 · 말레이시아',
    accent: '#2F6B4A',
    coverGradient: 'linear-gradient(135deg, #1E5741 0%, #3FAE7E 58%, #9FE3C3 100%)',
    coverIcon: 'coral',
    openDbTaxonId: '47534',
    species: [
      { id: 'ct-green-turtle', bookId: 'book-coral-triangle', scientificName: 'Chelonia mydas', commonEn: 'Green Sea Turtle', commonKo: '푸른바다거북', family: 'Cheloniidae', category: 'turtle', iconKey: 'turtle', regions: ['시파단', '보홀', '모알보알', '오키나와'], isProtected: true },
      { id: 'ct-hawksbill', bookId: 'book-coral-triangle', scientificName: 'Eretmochelys imbricata', commonEn: 'Hawksbill Sea Turtle', commonKo: '매부리바다거북', family: 'Cheloniidae', category: 'turtle', iconKey: 'turtle', regions: ['보홀', '코모도', '몰디브'], isProtected: true },
      { id: 'ct-mola', bookId: 'book-coral-triangle', scientificName: 'Mola alexandrini', commonEn: 'Oceanic Sunfish (Mola Mola)', commonKo: '몰라몰라 (개복치)', family: 'Molidae', category: 'fish', iconKey: 'mola', regions: ['누사 페니다 크리스탈 베이'], isProtected: true },
      { id: 'ct-sardine', bookId: 'book-coral-triangle', scientificName: 'Sardinella longiceps', commonEn: 'Moalboal Sardine Baitball', commonKo: '모알보알 정어리 떼', family: 'Clupeidae', category: 'fish', iconKey: 'barracuda', regions: ['필리핀 모알보알'] },
      { id: 'ct-thresher', bookId: 'book-coral-triangle', scientificName: 'Alopias pelagicus', commonEn: 'Pelagic Thresher Shark', commonKo: '환도상어 (트레셔 샤크)', family: 'Alopiidae', category: 'shark', iconKey: 'shark', regions: ['필리핀 말라파스쿠아'], isProtected: true },
      { id: 'ct-softcoral', bookId: 'book-coral-triangle', scientificName: 'Dendronephthya hemprichi', commonEn: 'Carnation Soft Coral', commonKo: '레인보우 연산호', family: 'Nephtheidae', category: 'coral', iconKey: 'coral', regions: ['피지', '라자 암팟', '제주도'] },
      { id: 'ct-seafan', bookId: 'book-coral-triangle', scientificName: 'Annella mollis', commonEn: 'Giant Sea Fan Gorgonian', commonKo: '대형 부채산호', family: 'Subergorgiidae', category: 'coral', iconKey: 'coral', regions: ['라자 암팟', '코모도', '팔라우'] },
      { id: 'ct-giantclam', bookId: 'book-coral-triangle', scientificName: 'Tridacna gigas', commonEn: 'Giant Clam', commonKo: '대왕조개', family: 'Cardiidae', category: 'coral', iconKey: 'coral', regions: ['보홀', '팔라우', '호주 GBR'], isProtected: true },
      { id: 'ct-seakrait', bookId: 'book-coral-triangle', scientificName: 'Laticauda colubrina', commonEn: 'Banded Sea Krait', commonKo: '줄무늬 바다뱀', family: 'Elapidae', category: 'fish', iconKey: 'moray', regions: ['누사 페니다', '필리핀', '오키나와'], isHazardous: true },
      { id: 'ct-wobbegong', bookId: 'book-coral-triangle', scientificName: 'Eucrossorhinus dasypogon', commonEn: 'Tasselled Wobbegong', commonKo: '워베공 카펫 상어', family: 'Orectolobidae', category: 'shark', iconKey: 'shark', regions: ['라자 암팟'] },
      { id: 'ct-walking', bookId: 'book-coral-triangle', scientificName: 'Hemiscyllium freycineti', commonEn: 'Raja Ampat Epaulette Shark', commonKo: '걷는 상어 (에폴렛)', family: 'Hemiscylliidae', category: 'shark', iconKey: 'shark', regions: ['라자 암팟'] },
      { id: 'ct-bluespot', bookId: 'book-coral-triangle', scientificName: 'Taeniura lymma', commonEn: 'Bluespotted Ribbontail Ray', commonKo: '블루스파티드 레이', family: 'Dasyatidae', category: 'ray', iconKey: 'ray', regions: ['홍해', '필리핀', '인도네시아'] },
    ],
  },
  {
    id: 'book-korea-east-asia',
    axis: 'country',
    titleKo: '대한민국 · 제주 & 동아시아 도감',
    titleEn: 'Korea, Jeju & East Asia Marine Life',
    subtitleKo: '제주 문섬·범섬 연산호와 한반도·일본 근해 다이버 어류',
    regionTag: '대한민국 · 일본 · 대만',
    accent: '#2A4A72',
    coverGradient: 'linear-gradient(135deg, #17323D 0%, #2A4A72 58%, #5FB6D9 100%)',
    coverIcon: 'coral',
    openDbTaxonId: '47178',
    species: [
      { id: 'kr-softcoral', bookId: 'book-korea-east-asia', scientificName: 'Dendronephthya gigantea', commonEn: 'Jeju Pink Soft Coral', commonKo: '제주 큰수지맨드라미 (분홍 연산호)', family: 'Nephtheidae', category: 'coral', iconKey: 'coral', regions: ['제주 서귀포 문섬·범섬'], isProtected: true },
      { id: 'kr-damselfish', bookId: 'book-korea-east-asia', scientificName: 'Chromis notata', commonEn: 'Pearl-spot Chromis (Jaridom)', commonKo: '자리돔 떼', family: 'Pomacentridae', category: 'fish', iconKey: 'clownfish', regions: ['제주도', '울릉도'] },
      { id: 'kr-tuskfin', bookId: 'book-korea-east-asia', scientificName: 'Choerodon azurio', commonEn: 'Scarbreast Tuskfin', commonKo: '호박돔', family: 'Labridae', category: 'fish', iconKey: 'clownfish', regions: ['제주도', '남해'] },
      { id: 'kr-beakfish', bookId: 'book-korea-east-asia', scientificName: 'Oplegnathus fasciatus', commonEn: 'Striped Beakfish', commonKo: '돌돔', family: 'Oplegnathidae', category: 'fish', iconKey: 'clownfish', regions: ['제주도', '울릉도', '동해'] },
      { id: 'kr-rockfish', bookId: 'book-korea-east-asia', scientificName: 'Sebastes thompsoni', commonEn: 'Goldeye Rockfish', commonKo: '불볼락 (열기)', family: 'Sebastidae', category: 'fish', iconKey: 'clownfish', regions: ['울릉도', '동해'] },
      { id: 'kr-lumpsucker', bookId: 'book-korea-east-asia', scientificName: 'Aptocyclus ventricosus', commonEn: 'Smooth Lumpsucker', commonKo: '뚝지 (도치)', family: 'Cyclopteridae', category: 'fish', iconKey: 'frogfish', regions: ['동해 겨울 시즌'] },
      { id: 'kr-goatfish', bookId: 'book-korea-east-asia', scientificName: 'Upeneus japonicus', commonEn: 'Bensasi Goatfish', commonKo: '노랑촉수', family: 'Mullidae', category: 'fish', iconKey: 'clownfish', regions: ['제주도', '오키나와'] },
      { id: 'kr-swellshark', bookId: 'book-korea-east-asia', scientificName: 'Cephaloscyllium umbratile', commonEn: 'Blotchy Swell Shark', commonKo: '복상어', family: 'Scyliorhinidae', category: 'shark', iconKey: 'shark', regions: ['제주도', '일본 이즈'] },
      { id: 'kr-electricray', bookId: 'book-korea-east-asia', scientificName: 'Narke japonica', commonEn: 'Japanese Sleeper Ray', commonKo: '전기가오리', family: 'Narkidae', category: 'ray', iconKey: 'ray', regions: ['제주도', '일본'], isHazardous: true },
      { id: 'kr-blenny', bookId: 'book-korea-east-asia', scientificName: 'Petroscirtes breviceps', commonEn: 'Black-banded Blenny', commonKo: '두줄베도라치', family: 'Blenniidae', category: 'fish', iconKey: 'clownfish', regions: ['제주도', '남해'] },
      { id: 'kr-hammerhead', bookId: 'book-korea-east-asia', scientificName: 'Sphyrna lewini', commonEn: 'Scalloped Hammerhead', commonKo: '귀상어 (해머헤드)', family: 'Sphyrnidae', category: 'shark', iconKey: 'hammerhead', regions: ['일본 미코모토', '대만 그린아일랜드', '갈라파고스'], isProtected: true },
      { id: 'kr-seahorse', bookId: 'book-korea-east-asia', scientificName: 'Hippocampus coronatus', commonEn: 'Crowned Seahorse', commonKo: '왕관해마', family: 'Syngnathidae', category: 'seahorse', iconKey: 'seahorse', regions: ['제주도', '남해'], isProtected: true },
      ...EXTRA_KOREA_EAST_ASIA_FISHES,
    ],
  },
  {
    id: 'book-pelagic-giants',
    axis: 'taxonomy',
    titleKo: '대물 상어 · 가오리 · 고래 도감',
    titleEn: 'Pelagic Giants: Sharks, Rays & Whales',
    subtitleKo: '전세계 다이버 버킷리스트 대물 (만타·고래상어·상어·혹등고래)',
    regionTag: '전세계 외해 · 몰디브 · 갈라파고스',
    accent: '#4A6FA5',
    coverGradient: 'linear-gradient(135deg, #0D2C4D 0%, #2B5C8F 55%, #5FB6D9 100%)',
    coverIcon: 'manta',
    openDbTaxonId: '47273',
    species: [
      { id: 'pg-manta', bookId: 'book-pelagic-giants', scientificName: 'Mobula alfredi', commonEn: 'Reef Manta Ray', commonKo: '산호초 만타가오리', family: 'Mobulidae', category: 'ray', iconKey: 'manta', regions: ['누사 페니다', '몰디브', '코모도', '하와이'], isProtected: true },
      { id: 'pg-giantmanta', bookId: 'book-pelagic-giants', scientificName: 'Mobula birostris', commonEn: 'Giant Oceanic Manta Ray', commonKo: '대왕 만타가오리', family: 'Mobulidae', category: 'ray', iconKey: 'manta', regions: ['소코로', '갈라파고스', '라자 암팟'], isProtected: true },
      { id: 'pg-whaleshark', bookId: 'book-pelagic-giants', scientificName: 'Rhincodon typus', commonEn: 'Whale Shark', commonKo: '고래상어 (부부의 모델)', family: 'Rhincodontidae', category: 'shark', iconKey: 'whale_shark', regions: ['몰디브', '갈라파고스', '시밀란', '오만'], isProtected: true },
      { id: 'pg-eagleray', bookId: 'book-pelagic-giants', scientificName: 'Aetobatus ocellatus', commonEn: 'Spotted Eagle Ray', commonKo: '점박이 이글레이', family: 'Aetobatidae', category: 'ray', iconKey: 'ray', regions: ['팔라우', '코수멜', '사이판', '몰디브'], isProtected: true },
      { id: 'pg-greyreef', bookId: 'book-pelagic-giants', scientificName: 'Carcharhinus amblyrhynchos', commonEn: 'Grey Reef Shark', commonKo: '그레이 리프 샤크', family: 'Carcharhinidae', category: 'shark', iconKey: 'shark', regions: ['팔라우', '파카라바', '시파단'], isProtected: true },
      { id: 'pg-whitetip', bookId: 'book-pelagic-giants', scientificName: 'Triaenodon obesus', commonEn: 'Whitetip Reef Shark', commonKo: '화이트팁 리프 샤크', family: 'Carcharhinidae', category: 'shark', iconKey: 'shark', regions: ['팔라우', '사이판', '코모도'] },
      { id: 'pg-zebra', bookId: 'book-pelagic-giants', scientificName: 'Stegostoma tigrinum', commonEn: 'Zebra / Leopard Shark', commonKo: '제브라 샤크 (표범상어)', family: 'Stegostomatidae', category: 'shark', iconKey: 'shark', regions: ['오만', '태국 시밀란', '호주'], isProtected: true },
      { id: 'pg-longimanus', bookId: 'book-pelagic-giants', scientificName: 'Carcharhinus longimanus', commonEn: 'Oceanic Whitetip Shark', commonKo: '홍해 롱기마누스 상어', family: 'Carcharhinidae', category: 'shark', iconKey: 'shark', regions: ['이집트 홍해 브라더스'], isProtected: true },
      { id: 'pg-bull', bookId: 'book-pelagic-giants', scientificName: 'Carcharhinus leucas', commonEn: 'Bull Shark', commonKo: '불샤크 (황소상어)', family: 'Carcharhinidae', category: 'shark', iconKey: 'shark', regions: ['피지 베카 라군', '멕시코 플라야'], isProtected: true },
      { id: 'pg-raggie', bookId: 'book-pelagic-giants', scientificName: 'Carcharias taurus', commonEn: 'Ragged-tooth / Sand Tiger Shark', commonKo: '래기투스 상어', family: 'Odontaspididae', category: 'shark', iconKey: 'shark', regions: ['남아공 알리왈 숄'], isProtected: true },
      { id: 'pg-humpback', bookId: 'book-pelagic-giants', scientificName: 'Megaptera novaeangliae', commonEn: 'Humpback Whale', commonKo: '혹등고래', family: 'Balaenopteridae', category: 'mammal', iconKey: 'whale', regions: ['모레아', '오키나와', '소코로', '남아공'], isProtected: true },
      { id: 'pg-minke', bookId: 'book-pelagic-giants', scientificName: 'Balaenoptera acutorostrata', commonEn: 'Dwarf Minke Whale', commonKo: '드워프 밍크고래', family: 'Balaenopteridae', category: 'mammal', iconKey: 'whale', regions: ['호주 그레이트 배리어 리프'], isProtected: true },
      { id: 'pg-dolphin', bookId: 'book-pelagic-giants', scientificName: 'Tursiops truncatus', commonEn: 'Bottlenose Dolphin', commonKo: '큰돌고래', family: 'Delphinidae', category: 'mammal', iconKey: 'whale', regions: ['랑기로아', '홍해', '하와이'], isProtected: true },
      ...EXTRA_SHARKS_RAYS,
    ],
  },
  {
    id: 'book-redsea-caribbean',
    axis: 'ocean',
    titleKo: '홍해 · 인도양 & 카리브 특산 도감',
    titleEn: 'Red Sea, Indian Ocean & Caribbean',
    subtitleKo: '이집트 홍해 고유종, 카리브해·지중해·갈라파고스 특산 생물',
    regionTag: '홍해 · 카리브 · 지중해',
    accent: '#1E8A94',
    coverGradient: 'linear-gradient(135deg, #125661 0%, #1E8A94 55%, #69C9CF 100%)',
    coverIcon: 'turtle',
    openDbTaxonId: '47178',
    species: [
      { id: 'rs-maskedbf', bookId: 'book-redsea-caribbean', scientificName: 'Chaetodon semilarvatus', commonEn: 'Red Sea Masked Butterflyfish', commonKo: '홍해 마스크드 나비고기', family: 'Chaetodontidae', category: 'fish', iconKey: 'clownfish', regions: ['이집트 홍해'] },
      { id: 'rs-anthias', bookId: 'book-redsea-caribbean', scientificName: 'Pseudanthias squamipinnis', commonEn: 'Lyretail Anthias', commonKo: '홍해 리어테일 안티아스', family: 'Serranidae', category: 'fish', iconKey: 'clownfish', regions: ['이집트 홍해', '몰디브'] },
      { id: 'rs-dugong', bookId: 'book-redsea-caribbean', scientificName: 'Dugong dugon', commonEn: 'Dugong', commonKo: '듀공 (바다소)', family: 'Dugongidae', category: 'mammal', iconKey: 'whale', regions: ['홍해 마르사 알람', '코론'], isProtected: true },
      { id: 'cb-toadfish', bookId: 'book-redsea-caribbean', scientificName: 'Sanopus splendidus', commonEn: 'Splendid Toadfish', commonKo: '코수멜 스플렌디드 토드피쉬', family: 'Batrachoididae', category: 'fish', iconKey: 'frogfish', regions: ['멕시코 코수멜'], isProtected: true },
      { id: 'cb-reefshark', bookId: 'book-redsea-caribbean', scientificName: 'Carcharhinus perezi', commonEn: 'Caribbean Reef Shark', commonKo: '카리브 리프 샤크', family: 'Carcharhinidae', category: 'shark', iconKey: 'shark', regions: ['벨리즈', '바하마', '코수멜'] },
      { id: 'cb-tarpon', bookId: 'book-redsea-caribbean', scientificName: 'Megalops atlanticus', commonEn: 'Atlantic Tarpon', commonKo: '대서양 타폰', family: 'Megalopidae', category: 'fish', iconKey: 'barracuda', regions: ['보네르', '벨리즈', '코수멜'] },
      { id: 'cb-queenangel', bookId: 'book-redsea-caribbean', scientificName: 'Holacanthus ciliaris', commonEn: 'Queen Angelfish', commonKo: '카리브 퀸 엔젤피쉬', family: 'Pomacanthidae', category: 'fish', iconKey: 'clownfish', regions: ['코수멜', '보네르', '벨리즈'] },
      { id: 'au-potatocod', bookId: 'book-redsea-caribbean', scientificName: 'Epinephelus tukula', commonEn: 'Giant Potato Cod', commonKo: '호주 포테이토 코드', family: 'Serranidae', category: 'fish', iconKey: 'clownfish', regions: ['호주 그레이트 배리어 리프'], isProtected: true },
      { id: 'mt-octopus', bookId: 'book-redsea-caribbean', scientificName: 'Octopus vulgaris', commonEn: 'Mediterranean Common Octopus', commonKo: '지중해 참문어', family: 'Octopodidae', category: 'invertebrate', iconKey: 'octopus', regions: ['몰타 & 고조'] },
      { id: 'mt-moray', bookId: 'book-redsea-caribbean', scientificName: 'Muraena helena', commonEn: 'Mediterranean Moray', commonKo: '지중해 곰치', family: 'Muraenidae', category: 'fish', iconKey: 'moray', regions: ['몰타 & 고조'] },
      { id: 'ec-sealion', bookId: 'book-redsea-caribbean', scientificName: 'Zalophus wollebaeki', commonEn: 'Galápagos Sea Lion', commonKo: '갈라파고스 바다사자', family: 'Otariidae', category: 'mammal', iconKey: 'whale', regions: ['에콰도르 갈라파고스'], isProtected: true },
    ],
  },
];

export function getAllBookSpecies(): MarineBookSpecies[] {
  const seen = new Set<string>();
  const out: MarineBookSpecies[] = [];
  for (const b of MARINE_GUIDE_BOOKS) {
    for (const sp of b.species) {
      const k = sp.scientificName.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(sp);
    }
  }
  return out;
}

/**
 * Generates additional Ocean & Country-specific themed Field Guide Books
 * so divers can collect by Taxonomy/Nudibranch, by Ocean/Sea, OR by Country!
 */
export function getAllThemedMarineBooks(): MarineGuideBook[] {
  const all = getAllBookSpecies();
  const pick = (keywords: string[]) =>
    all.filter((sp) =>
      keywords.some(
        (kw) =>
          sp.regions.some((r) => r.toLowerCase().includes(kw.toLowerCase())) ||
          sp.commonKo.toLowerCase().includes(kw.toLowerCase()),
      ),
    );

  const extraBooks: MarineGuideBook[] = [
    {
      id: 'book-ocean-indian',
      axis: 'ocean',
      titleKo: '인도양 · 몰디브 · 시밀란 도감',
      titleEn: 'Indian Ocean & Maldives Guide',
      subtitleKo: '몰디브 만타·고래상어, 시밀란·오만·남아공 인도양 해양생물',
      regionTag: '인도양 전역',
      accent: '#1E8A94',
      coverGradient: 'linear-gradient(135deg, #0D4B6E 0%, #1E8A94 58%, #7ED4E6 100%)',
      coverIcon: 'whale_shark',
      openDbTaxonId: '47273',
      species: pick(['몰디브', '시밀란', '오만', '남아공', '인도양']),
    },
    {
      id: 'book-country-indonesia',
      axis: 'country',
      titleKo: '인도네시아 (발리·코모도·라자암팟) 도감',
      titleEn: 'Indonesia Diving Field Guide',
      subtitleKo: '누사 페니다 몰라몰라·만타, 렘베 마크로, 라자암팟 워베공',
      regionTag: '인도네시아 (ID)',
      accent: '#C2621F',
      coverGradient: 'linear-gradient(135deg, #7A2E3C 0%, #C2621F 60%, #FFB02E 100%)',
      coverIcon: 'mola',
      openDbTaxonId: '47113',
      species: pick(['페니다', '코모도', '라자 암팟', '렘베', '발리', '인도네시아']),
    },
    {
      id: 'book-country-philippines',
      axis: 'country',
      titleKo: '필리핀 (보홀·모알보알·아닐라오) 도감',
      titleEn: 'Philippines Diving Field Guide',
      subtitleKo: '아닐라오 누디, 모알보알 정어리 떼, 말라파스쿠아 환도상어',
      regionTag: '필리핀 (PH)',
      accent: '#14C7AB',
      coverGradient: 'linear-gradient(135deg, #0D7A6E 0%, #14C7AB 60%, #9CEAE1 100%)',
      coverIcon: 'turtle',
      openDbTaxonId: '47178',
      species: pick(['필리핀', '아닐라오', '보홀', '모알보알', '말라파스쿠아', '코론']),
    },
    {
      id: 'book-country-japan-palau',
      axis: 'country',
      titleKo: '일본 (오키나와·이즈) & 팔라우 도감',
      titleEn: 'Japan & Palau Pacific Guide',
      subtitleKo: '미코모토 귀상어, 오키나와 혹등고래, 팔라우 블루코너 상어',
      regionTag: '일본 (JP) · 팔라우 (PW)',
      accent: '#2A4A72',
      coverGradient: 'linear-gradient(135deg, #162B47 0%, #2A4A72 58%, #6FA8DC 100%)',
      coverIcon: 'hammerhead',
      openDbTaxonId: '47273',
      species: pick(['오키나와', '일본', '미코모토', '팔라우']),
    },
    {
      id: 'book-country-egypt-redsea',
      axis: 'country',
      titleKo: '이집트 홍해 특산 도감',
      titleEn: 'Egypt Red Sea Endemic Guide',
      subtitleKo: '홍해 고유 나비고기·롱기마누스·듀공·블루스파티드 레이',
      regionTag: '이집트 홍해 (EG)',
      accent: '#C94F3D',
      coverGradient: 'linear-gradient(135deg, #6E1E2B 0%, #C94F3D 58%, #F4AE52 100%)',
      coverIcon: 'shark',
      openDbTaxonId: '47178',
      species: pick(['홍해']),
    },
    {
      id: 'book-country-mexico-americas',
      axis: 'country',
      titleKo: '멕시코 · 갈라파고스 · 카리브 도감',
      titleEn: 'Mexico, Galápagos & Caribbean Guide',
      subtitleKo: '소코로 대왕만타, 코수멜 토드피쉬, 갈라파고스 바다사자·해머헤드',
      regionTag: '멕시코 · 에콰도르 · 카리브',
      accent: '#5B4A8F',
      coverGradient: 'linear-gradient(135deg, #2C1661 0%, #5B4A8F 58%, #A684F0 100%)',
      coverIcon: 'manta',
      openDbTaxonId: '47273',
      species: pick(['멕시코', '코수멜', '소코로', '갈라파고스', '벨리즈', '보네르', '카리브']),
    },
  ];

  return [...MARINE_GUIDE_BOOKS, ...extraBooks.filter((b) => b.species.length >= 3)];
}

export function isBookSpeciesEncountered(sp: Pick<MarineBookSpecies, 'scientificName' | 'commonEn' | 'commonKo'>, loggedSpeciesLower: string[]): boolean {
  const en = sp.commonEn.toLowerCase();
  const ko = sp.commonKo.toLowerCase();
  const sci = sp.scientificName.toLowerCase();
  return loggedSpeciesLower.some((raw) => {
    if (!raw) return false;
    if (raw === en || raw === ko || raw === sci) return true;
    if (raw.includes(en) || en.includes(raw)) return true;
    if (ko.length >= 2 && (raw.includes(ko) || ko.includes(raw))) return true;
    // Match short canonical tokens like "manta", "green turtle", "sunfish", "pygmy seahorse", "nudibranch"
    if (sci === 'mobula alfredi' && raw.includes('manta')) return true;
    if (sci === 'chelonia mydas' && (raw.includes('green turtle') || raw.includes('푸른바다거북'))) return true;
    if (sci === 'mola alexandrini' && (raw.includes('sunfish') || raw.includes('mola') || raw.includes('몰라'))) return true;
    if (sci === 'hippocampus bargibanti' && (raw.includes('pygmy seahorse') || raw.includes('피그미'))) return true;
    if (sci === 'labroides dimidiatus' && (raw.includes('cleaner wrasse') || raw.includes('청소놀래기'))) return true;
    if (sci === 'sardinella longiceps' && (raw.includes('sardine') || raw.includes('정어리'))) return true;
    if (sci === 'dendronephthya gigantea' && (raw.includes('soft coral') || raw.includes('연산호'))) return true;
    return false;
  });
}
