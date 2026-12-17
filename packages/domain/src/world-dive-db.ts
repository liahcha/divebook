import { EXTRA_WORLD_DIVE_REGIONS } from './world-dive-db-extra';

export interface DiveResortInfo {
  id: string;
  name: string;
  agencyBadge: string;
  googlePlaceId: string;
  mapsQuery: string;
  lat: number;
  lng: number;
  priceFromUsd: number;
  communityAvgUsd: number;
  communityReviews: number;
  specialties: string[];
}

export interface GlobalDiveSite {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  depthRange: string;
  current: 'calm' | 'moderate' | 'strong' | 'drift';
  siteType: string;
  highlights: string[];
}

export type SpeciesIconKey =
  | 'manta'
  | 'whale_shark'
  | 'hammerhead'
  | 'shark'
  | 'turtle'
  | 'mola'
  | 'octopus'
  | 'seahorse'
  | 'nudibranch'
  | 'barracuda'
  | 'clownfish'
  | 'ray'
  | 'moray'
  | 'whale'
  | 'coral'
  | 'frogfish';

export interface RegionalSpeciesInfo {
  scientificName: string;
  commonEn: string;
  commonKo: string;
  category: 'ray' | 'turtle' | 'shark' | 'fish' | 'cephalopod' | 'macro' | 'mammal';
  iconKey: SpeciesIconKey;
  isProtected?: boolean;
  isHazardous?: boolean;
  seasonNote?: string;
}

export interface WorldDiveRegion {
  id: string;
  nameKo: string;
  nameEn: string;
  countryCode: string;
  countryKo: string;
  countryEn: string;
  continent: 'Asia' | 'Oceania' | 'MiddleEast' | 'Africa' | 'Americas' | 'Europe';
  lat: number;
  lng: number;
  defaultZoom: number;
  tempRangeC: string;
  bestMonths: string;
  ecosystemKo: string;
  ecosystemEn: string;
  ecosystemTags: string[];
  sites: GlobalDiveSite[];
  species: RegionalSpeciesInfo[];
  resorts: DiveResortInfo[];
}

/**
 * 30 Iconic Global Dive Regions across 22 Countries & 6 Continents
 * (Reference: OpenStreetMap · OBIS/GBIF · Global Reef Atlas · Community)
 */
export const WORLD_DIVE_REGIONS: WorldDiveRegion[] = [
  // ---- KOREA & EAST ASIA ----
  {
    id: 'jeju',
    nameKo: '제주도 서귀포',
    nameEn: 'Jeju Island',
    countryCode: 'KR',
    countryKo: '대한민국',
    countryEn: 'South Korea',
    continent: 'Asia',
    lat: 33.2269,
    lng: 126.5653,
    defaultZoom: 11,
    tempRangeC: '15~26°C',
    bestMonths: '6~11월',
    ecosystemKo: '쿠로시오 난류 화산 암반 + 세계적 분홍 연산호(맨드라미) 군락',
    ecosystemEn: 'Volcanic basalt walls draped in vibrant Dendronephthya soft coral forests',
    ecosystemTags: ['연산호 군락', '화산 암반', '자리돔 떼', '월 다이빙'],
    sites: [
      { slug: 'munseom', name: '문섬 한개창', lat: 33.2269, lng: 126.5653, depthRange: '10~25m', current: 'moderate', siteType: 'Soft Coral Wall', highlights: ['분홍 연산호', '자리돔 떼'] },
      { slug: 'beomseom', name: '범섬 본섬', lat: 33.2175, lng: 126.5162, depthRange: '12~28m', current: 'moderate', siteType: 'Volcanic Reef', highlights: ['주상절리', '해송 군락'] },
      { slug: 'seopseom', name: '섶섬 작은한개창', lat: 33.2298, lng: 126.6012, depthRange: '8~24m', current: 'calm', siteType: 'Coral Slope', highlights: ['갯민숭달팽이', '초중급 적합'] },
    ],
    species: [
      { scientificName: 'Dendronephthya gigantea', commonEn: 'Jeju soft coral', commonKo: '큰수지맨드라미(연산호)', category: 'macro', iconKey: 'coral', isProtected: true },
      { scientificName: 'Chromis notata', commonEn: 'Pearl-spot chromis', commonKo: '제주 자리돔 떼', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Chromodoris orientalis', commonEn: 'Nudibranch', commonKo: '갯민숭달팽이', category: 'macro', iconKey: 'nudibranch' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Hapalochlaena lunulata', commonEn: 'Blue-ringed octopus', commonKo: '파란고리문어', category: 'cephalopod', iconKey: 'octopus', isHazardous: true },
    ],
    resorts: [
      { id: 'res-seogwipo', name: '서귀포 문섬 다이브센터', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-seogwipo', mapsQuery: '서귀포 문섬 스쿠버다이빙', lat: 33.238, lng: 126.564, priceFromUsd: 95, communityAvgUsd: 92, communityReviews: 58, specialties: ['보트 2탱크', '5mm 대여'] },
      { id: 'res-beomseom', name: '법환 범섬 스쿠바 리조트', agencyBadge: 'SSI Center', googlePlaceId: 'ChIJ-beomseom', mapsQuery: '법환포구 스쿠버다이빙 서귀포', lat: 33.236, lng: 126.515, priceFromUsd: 90, communityAvgUsd: 88, communityReviews: 34, specialties: ['프리다이빙 부이', '온수 샤워'] },
    ],
  },
  {
    id: 'east-sea-kr',
    nameKo: '동해 양양 · 울릉도',
    nameEn: 'Ulleungdo & East Sea',
    countryCode: 'KR',
    countryKo: '대한민국',
    countryEn: 'South Korea',
    continent: 'Asia',
    lat: 37.506,
    lng: 130.857,
    defaultZoom: 8,
    tempRangeC: '10~23°C',
    bestMonths: '6~10월',
    ecosystemKo: '차가운 한류와 화산섬 직벽 + 대왕문어·우럭·방어 회유 지형',
    ecosystemEn: 'Cool temperate volcanic walls, kelp beds & giant Pacific octopus habitat',
    ecosystemTags: ['울릉도 공암', '동해 시야', '드라이슈트', '대왕문어'],
    sites: [
      { slug: 'gongam', name: '울릉도 공암(코끼리바위)', lat: 37.5425, lng: 130.8558, depthRange: '10~30m', current: 'moderate', siteType: 'Volcanic Arch', highlights: ['초고시야 25m', '부시리 떼'] },
      { slug: 'yangyang-reef', name: '양양 동산항 어초', lat: 37.9732, lng: 128.7651, depthRange: '12~24m', current: 'calm', siteType: 'Artificial Reef', highlights: ['섬유세닐말미잘', '대왕문어'] },
    ],
    species: [
      { scientificName: 'Enteroctopus dofleini', commonEn: 'Giant Pacific octopus', commonKo: '동해 대왕문어', category: 'cephalopod', iconKey: 'octopus' },
      { scientificName: 'Seriola quinqueradiata', commonEn: 'Yellowtail amberjack', commonKo: '방어·부시리 떼', category: 'fish', iconKey: 'barracuda' },
      { scientificName: 'Metridium senile', commonEn: 'Plumose anemone', commonKo: '섬유세닐말미잘', category: 'macro', iconKey: 'coral' },
    ],
    resorts: [
      { id: 'res-ulleung', name: '울릉도 스쿠버 리조트', agencyBadge: 'PADI / CMAS', googlePlaceId: 'ChIJ-ulleung', mapsQuery: '울릉도 스쿠버다이빙 리조트', lat: 37.504, lng: 130.905, priceFromUsd: 110, communityAvgUsd: 105, communityReviews: 29, specialties: ['공암 보트', '드라이슈트'] },
    ],
  },
  {
    id: 'okinawa',
    nameKo: '오키나와 & 케라마',
    nameEn: 'Okinawa & Kerama',
    countryCode: 'JP',
    countryKo: '일본',
    countryEn: 'Japan',
    continent: 'Asia',
    lat: 26.2289,
    lng: 127.3025,
    defaultZoom: 9,
    tempRangeC: '21~29°C',
    bestMonths: '4~11월 (케라마) · 1~3월 (요나구니)',
    ecosystemKo: '케라마 블루 투명 산호초 + 석회암 동굴·아치 지형 생태계',
    ecosystemEn: 'Kerama Blue barrier reefs and sunlit limestone swim-through caverns',
    ecosystemTags: ['케라마 블루', '석회암 지형', '바다거북', '요나구니 해머헤드'],
    sites: [
      { slug: 'zamami-reef', name: 'Zamami Reef', lat: 26.2289, lng: 127.3025, depthRange: '8~22m', current: 'calm', siteType: 'Coral Garden', highlights: ['Hawksbill Turtle', 'White Sand'] },
      { slug: 'manza-dream-hole', name: 'Manza Dream Hole', lat: 26.5041, lng: 127.8504, depthRange: '6~28m', current: 'calm', siteType: 'Cavern Swim-through', highlights: ['Light Beams', 'Cave Exit'] },
      { slug: 'yonaguni', name: 'Yonaguni Monument', lat: 24.4357, lng: 123.0124, depthRange: '12~26m', current: 'strong', siteType: 'Submerged Terraces', highlights: ['Hammerhead Season'] },
    ],
    species: [
      { scientificName: 'Eretmochelys imbricata', commonEn: 'Hawksbill turtle', commonKo: '매부리바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Sphyrna lewini', commonEn: 'Scalloped hammerhead', commonKo: '홍살귀상어(해머헤드)', category: 'shark', iconKey: 'hammerhead', isProtected: true, seasonNote: '1~3월' },
      { scientificName: 'Amphiprion ocellaris', commonEn: 'Clown anemonefish', commonKo: '흰동가리', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Heteroconger hassi', commonEn: 'Spotted garden eel', commonKo: '가든일', category: 'fish', iconKey: 'moray' },
    ],
    resorts: [
      { id: 'res-kerama', name: 'Kerama Blue Divers Naha', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-kerama', mapsQuery: 'Kerama Diving Center Naha Okinawa', lat: 26.212, lng: 127.679, priceFromUsd: 115, communityAvgUsd: 110, communityReviews: 46, specialties: ['Day Boat', 'Korean Guide'] },
    ],
  },
  {
    id: 'izu-mikomoto',
    nameKo: '일본 이즈 · 미코모토',
    nameEn: 'Izu & Mikomoto',
    countryCode: 'JP',
    countryKo: '일본',
    countryEn: 'Japan',
    continent: 'Asia',
    lat: 34.5753,
    lng: 138.9422,
    defaultZoom: 10,
    tempRangeC: '17~26°C',
    bestMonths: '7~10월 (해머헤드 리버)',
    ecosystemKo: '쿠로시오 외해 해류 직격 바위섬 — 여름철 수백 마리 귀상어 무리',
    ecosystemEn: 'Kuroshio-swept offshore islet famous for massive summer hammerhead schools',
    ecosystemTags: ['해머헤드 리버', '상급 드리프트', '도쿄 근교'],
    sites: [
      { slug: 'mikomoto', name: 'Mikomoto Island', lat: 34.5753, lng: 138.9422, depthRange: '12~28m', current: 'strong', siteType: 'Pelagic Drift', highlights: ['Hammerhead River'] },
      { slug: 'iop-izu', name: 'Izu Oceanic Park', lat: 34.8833, lng: 139.1333, depthRange: '5~25m', current: 'calm', siteType: 'Volcanic Shore', highlights: ['Macro & Postbox'] },
    ],
    species: [
      { scientificName: 'Sphyrna lewini', commonEn: 'Scalloped hammerhead', commonKo: '해머헤드 무리', category: 'shark', iconKey: 'hammerhead', isProtected: true, seasonNote: '7~10월' },
      { scientificName: 'Aetobatus narinari', commonEn: 'Eagle ray', commonKo: '이글레이', category: 'ray', iconKey: 'ray' },
      { scientificName: 'Antennarius striatus', commonEn: 'Striated frogfish', commonKo: '프로그피쉬', category: 'macro', iconKey: 'frogfish' },
    ],
    resorts: [
      { id: 'res-mikomoto', name: 'Mikomoto Hammers', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-mikomoto', mapsQuery: 'Mikomoto Hammers Shimoda Shizuoka', lat: 34.636, lng: 138.887, priceFromUsd: 130, communityAvgUsd: 128, communityReviews: 71, specialties: ['Hammerhead Drift'] },
    ],
  },
  {
    id: 'green-island-tw',
    nameKo: '대만 녹도 · 소류구',
    nameEn: 'Green Island & Xiaoliuqiu',
    countryCode: 'TW',
    countryKo: '대만',
    countryEn: 'Taiwan',
    continent: 'Asia',
    lat: 22.662,
    lng: 121.488,
    defaultZoom: 9,
    tempRangeC: '23~29°C',
    bestMonths: '4~10월',
    ecosystemKo: '투명한 태평양 화산섬 산호초 + 세계 최대 규모 푸른바다거북 서식지',
    ecosystemEn: 'Pacific volcanic coral reefs & high-density green sea turtle sanctuary',
    ecosystemTags: ['바다거북 밀집', '수중 우체통', '화산 온천섬'],
    sites: [
      { slug: 'steel-reef-tw', name: 'Steel Reef (강철초)', lat: 22.6712, lng: 121.4668, depthRange: '12~26m', current: 'moderate', siteType: 'Artificial Reef', highlights: ['Batfish Schools'] },
      { slug: 'vase-rock-tw', name: 'Vase Rock (화병암)', lat: 22.3562, lng: 120.3808, depthRange: '4~16m', current: 'calm', siteType: 'Turtle Reef', highlights: ['Green Turtles Everywhere'] },
    ],
    species: [
      { scientificName: 'Chelonia mydas', commonEn: 'Green turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Platax teira', commonEn: 'Longfin batfish', commonKo: '배트피쉬 무리', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Hippocampus bargibanti', commonEn: 'Pygmy seahorse', commonKo: '피그미 해마', category: 'macro', iconKey: 'seahorse' },
    ],
    resorts: [
      { id: 'res-greenisland', name: 'Green Island Adventures Dive', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-greenisland', mapsQuery: 'Green Island Diving Center Taiwan', lat: 22.672, lng: 121.471, priceFromUsd: 78, communityAvgUsd: 75, communityReviews: 44, specialties: ['Shore & Boat'] },
    ],
  },

  // ---- SOUTHEAST ASIA (CORAL TRIANGLE) ----
  {
    id: 'nusa-penida',
    nameKo: '누사 페니다 & 발리',
    nameEn: 'Nusa Penida & Bali',
    countryCode: 'ID',
    countryKo: '인도네시아',
    countryEn: 'Indonesia',
    continent: 'Asia',
    lat: -8.7467,
    lng: 115.5245,
    defaultZoom: 10,
    tempRangeC: '20~28°C',
    bestMonths: '7~11월 (몰라몰라) · 연중 (만타)',
    ecosystemKo: '인도양 심해 냉수대 용승 + 화산 산호초 드리프트 & 클리닝 스테이션',
    ecosystemEn: 'Indian Ocean deep upwelling & volcanic drift reef cleaning stations',
    ecosystemTags: ['용승 냉수대', '클리닝 스테이션', '드리프트 리프', '난파선'],
    sites: [
      { slug: 'manta-point', name: 'Manta Point', lat: -8.80216, lng: 115.54431, depthRange: '8~25m', current: 'moderate', siteType: 'Cleaning Station', highlights: ['Reef Manta', 'Limestone Cliff'] },
      { slug: 'crystal-bay', name: 'Crystal Bay', lat: -8.7145, lng: 115.4581, depthRange: '12~32m', current: 'strong', siteType: 'Upwelling Slope', highlights: ['Mola Mola', 'Crystal Vis'] },
      { slug: 'sd-point', name: 'SD Point', lat: -8.6712, lng: 115.5124, depthRange: '10~28m', current: 'drift', siteType: 'Coral Drift', highlights: ['Healthy Hard Coral'] },
      { slug: 'usat-liberty', name: 'USAT Liberty Wreck', lat: -8.2742, lng: 115.5931, depthRange: '5~30m', current: 'calm', siteType: 'WWII Wreck', highlights: ['Shore Entry Wreck'] },
    ],
    species: [
      { scientificName: 'Mobula alfredi', commonEn: 'Reef manta ray', commonKo: '산호초 만타가오리', category: 'ray', iconKey: 'manta', isProtected: true },
      { scientificName: 'Mola alexandrini', commonEn: 'Oceanic sunfish', commonKo: '몰라몰라(개복치)', category: 'fish', iconKey: 'mola', isProtected: true, seasonNote: '7~10월' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Labroides dimidiatus', commonEn: 'Cleaner wrasse', commonKo: '청소놀래기', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Hippocampus bargibanti', commonEn: 'Pygmy seahorse', commonKo: '피그미 해마', category: 'macro', iconKey: 'seahorse', isProtected: true },
      { scientificName: 'Eucrossorhinus dasypogon', commonEn: 'Wobbegong shark', commonKo: '워베공 상어', category: 'shark', iconKey: 'shark' },
    ],
    resorts: [
      { id: 'res-penida-blue', name: 'Penida Blue Dive', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-penida-blue', mapsQuery: 'Penida Blue Dive Nusa Penida Bali', lat: -8.678, lng: 115.515, priceFromUsd: 85, communityAvgUsd: 82, communityReviews: 37, specialties: ['EAN32', 'Manta Boat'] },
      { id: 'res-manta-friends', name: 'Manta Friends Dive Center', agencyBadge: 'SSI Diamond', googlePlaceId: 'ChIJ-manta-friends', mapsQuery: 'Nusa Penida Dive Center Toyapakeh', lat: -8.682, lng: 115.49, priceFromUsd: 90, communityAvgUsd: 88, communityReviews: 24, specialties: ['Small Group', 'Photo Guide'] },
    ],
  },
  {
    id: 'komodo',
    nameKo: '코모도 국립공원',
    nameEn: 'Komodo National Park',
    countryCode: 'ID',
    countryKo: '인도네시아',
    countryEn: 'Indonesia',
    continent: 'Asia',
    lat: -8.526,
    lng: 119.555,
    defaultZoom: 10,
    tempRangeC: '22~29°C',
    bestMonths: '4~11월',
    ecosystemKo: '태평양·인도양 해류 충돌 수중봉(Pinnacle) + 폭발적 산호·대물 군락',
    ecosystemEn: 'Nutrient-charged pinnacles where Pacific and Indian currents collide',
    ecosystemTags: ['바투볼롱', '캐슬락', '만타 앨리', '강조류 대물'],
    sites: [
      { slug: 'batu-bolong', name: 'Batu Bolong', lat: -8.5453, lng: 119.6132, depthRange: '5~30m', current: 'strong', siteType: 'Pinnacle Reef', highlights: ['Fish Soup', 'Sharks & Turtles'] },
      { slug: 'castle-rock', name: 'Castle Rock', lat: -8.4368, lng: 119.5665, depthRange: '8~28m', current: 'strong', siteType: 'Submerged Seamount', highlights: ['Giant Trevally', 'Grey Reef Sharks'] },
      { slug: 'manta-alley', name: 'Manta Alley', lat: -8.7955, lng: 119.4766, depthRange: '8~20m', current: 'moderate', siteType: 'Manta Channel', highlights: ['Dozens of Mantas'] },
    ],
    species: [
      { scientificName: 'Mobula alfredi', commonEn: 'Reef manta ray', commonKo: '만타가오리', category: 'ray', iconKey: 'manta', isProtected: true },
      { scientificName: 'Carcharhinus amblyrhynchos', commonEn: 'Grey reef shark', commonKo: '그레이 리프 샤크', category: 'shark', iconKey: 'shark' },
      { scientificName: 'Caranx ignobilis', commonEn: 'Giant trevally', commonKo: '자이언트 트레발리(GT)', category: 'fish', iconKey: 'barracuda' },
    ],
    resorts: [
      { id: 'res-komodo-lbj', name: 'Blue Marlin Dive Komodo', agencyBadge: 'PADI 5★ IDC', googlePlaceId: 'ChIJ-komodo-bm', mapsQuery: 'Blue Marlin Dive Komodo Labuan Bajo', lat: -8.493, lng: 119.878, priceFromUsd: 115, communityAvgUsd: 112, communityReviews: 82, specialties: ['Speedboat Day Trip', 'Nitrox'] },
    ],
  },
  {
    id: 'raja-ampat',
    nameKo: '라자 암팟',
    nameEn: 'Raja Ampat',
    countryCode: 'ID',
    countryKo: '인도네시아',
    countryEn: 'Indonesia',
    continent: 'Asia',
    lat: -0.5561,
    lng: 130.6542,
    defaultZoom: 9,
    tempRangeC: '27~30°C',
    bestMonths: '10~4월',
    ecosystemKo: '지구 최고 해양 생물 다양성 중심지 — 코랄 트라이앵글 산호정원',
    ecosystemEn: 'Coral Triangle epicenter with the highest recorded reef biodiversity on Earth',
    ecosystemTags: ['코랄 트라이앵글', '리브어보드', '피그미 해마', '워킹 샤크'],
    sites: [
      { slug: 'cape-kri', name: 'Cape Kri', lat: -0.5561, lng: 130.6904, depthRange: '5~35m', current: 'strong', siteType: 'Biodiversity Point', highlights: ['374 Species Record'] },
      { slug: 'melissas-garden', name: "Melissa's Garden", lat: -0.5877, lng: 130.2874, depthRange: '5~22m', current: 'moderate', siteType: 'Hard Coral Garden', highlights: ['Staghorn Plateau'] },
      { slug: 'blue-magic', name: 'Blue Magic', lat: -0.5621, lng: 130.6651, depthRange: '8~30m', current: 'strong', siteType: 'Submerged Pinnacle', highlights: ['Oceanic Manta'] },
    ],
    species: [
      { scientificName: 'Mobula birostris', commonEn: 'Oceanic manta ray', commonKo: '대왕 만타가오리', category: 'ray', iconKey: 'manta', isProtected: true },
      { scientificName: 'Hemiscyllium freycineti', commonEn: 'Walking shark', commonKo: '워킹 샤크(견장상어)', category: 'shark', iconKey: 'shark', isProtected: true },
      { scientificName: 'Hippocampus denise', commonEn: 'Denise pygmy seahorse', commonKo: '피그미 해마', category: 'macro', iconKey: 'seahorse' },
    ],
    resorts: [
      { id: 'res-papua-exp', name: 'Papua Explorers Dive Resort', agencyBadge: 'PADI Eco', googlePlaceId: 'ChIJ-papua-exp', mapsQuery: 'Papua Explorers Dive Resort Raja Ampat', lat: -0.551, lng: 130.579, priceFromUsd: 240, communityAvgUsd: 235, communityReviews: 41, specialties: ['House Reef', 'EAN32'] },
    ],
  },
  {
    id: 'lembeh-bunaken',
    nameKo: '부나켄 & 렘베 해협',
    nameEn: 'Bunaken & Lembeh Strait',
    countryCode: 'ID',
    countryKo: '인도네시아',
    countryEn: 'Indonesia',
    continent: 'Asia',
    lat: 1.482,
    lng: 125.225,
    defaultZoom: 10,
    tempRangeC: '26~29°C',
    bestMonths: '연중 (4~11월 최적)',
    ecosystemKo: '세계 최고 머크(검은 모래) 매크로 생태계 + 부나켄 수직 산호벽',
    ecosystemEn: 'World capital of black-sand muck macro diving & sheer Bunaken coral walls',
    ecosystemTags: ['머크 다이빙 성지', '미믹 문어', '헤어리 프로그피쉬', '수중 사진'],
    sites: [
      { slug: 'nudi-falls', name: 'Nudi Falls (Lembeh)', lat: 1.4712, lng: 125.2381, depthRange: '5~22m', current: 'calm', siteType: 'Black Sand Muck', highlights: ['Pygmy Seahorse', 'Mimic Octopus'] },
      { slug: 'lekuan-bunaken', name: 'Lekuan Wall (Bunaken)', lat: 1.6085, lng: 124.7568, depthRange: '5~30m', current: 'moderate', siteType: 'Sheer Wall', highlights: ['Giant Green Turtles'] },
    ],
    species: [
      { scientificName: 'Thaumoctopus mimicus', commonEn: 'Mimic octopus', commonKo: '미믹 문어(의태문어)', category: 'cephalopod', iconKey: 'octopus' },
      { scientificName: 'Antennarius striatus', commonEn: 'Hairy frogfish', commonKo: '헤어리 프로그피쉬', category: 'macro', iconKey: 'frogfish' },
      { scientificName: 'Costasiella kuroshimae', commonEn: 'Leaf sheep nudibranch', commonKo: '양 갯민숭달팽이(리프쉽)', category: 'macro', iconKey: 'nudibranch' },
    ],
    resorts: [
      { id: 'res-lembeh', name: 'Lembeh Resort', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-lembeh-res', mapsQuery: 'Lembeh Resort Bitung North Sulawesi', lat: 1.466, lng: 125.229, priceFromUsd: 210, communityAvgUsd: 205, communityReviews: 67, specialties: ['Camera Room', 'Critter Guides'] },
    ],
  },
  {
    id: 'cebu-bohol',
    nameKo: '세부 · 모알보알 · 보홀',
    nameEn: 'Cebu · Moalboal · Bohol',
    countryCode: 'PH',
    countryKo: '필리핀',
    countryEn: 'Philippines',
    continent: 'Asia',
    lat: 9.75,
    lng: 123.55,
    defaultZoom: 9,
    tempRangeC: '27~30°C',
    bestMonths: '11~5월 (연중 가능)',
    ecosystemKo: '수백만 정어리 떼 + 발리카삭 수직 산호벽 + 말라파스쿠아 환도상어',
    ecosystemEn: 'Sardine baitball shoals, Balicasag coral walls & Malapascua thresher sharks',
    ecosystemTags: ['정어리 떼', '환도상어', '발리카삭 월', '잭피쉬'],
    sites: [
      { slug: 'pescador', name: 'Pescador Island', lat: 9.9244, lng: 123.3426, depthRange: '8~30m', current: 'moderate', siteType: 'Cathedral Wall', highlights: ['Sardine Run', 'Frogfish'] },
      { slug: 'balicasag', name: 'Balicasag Black Forest', lat: 9.5182, lng: 123.6838, depthRange: '10~28m', current: 'moderate', siteType: 'Marine Sanctuary', highlights: ['Jackfish Tornado', 'Turtles'] },
      { slug: 'kimud-shoal', name: 'Kimud Shoal (Malapascua)', lat: 11.318, lng: 124.212, depthRange: '12~22m', current: 'moderate', siteType: 'Shark Shoal', highlights: ['Thresher Shark'] },
    ],
    species: [
      { scientificName: 'Sardinella longiceps', commonEn: 'Sardine baitball', commonKo: '정어리 떼(사딘런)', category: 'fish', iconKey: 'barracuda' },
      { scientificName: 'Alopias pelagicus', commonEn: 'Pelagic thresher shark', commonKo: '환도상어(트레셔 샤크)', category: 'shark', iconKey: 'shark', isProtected: true },
      { scientificName: 'Caranx sexfasciatus', commonEn: 'Bigeye trevally', commonKo: '잭피쉬 토네이도', category: 'fish', iconKey: 'barracuda' },
      { scientificName: 'Antennarius maculatus', commonEn: 'Warty frogfish', commonKo: '프로그피쉬', category: 'macro', iconKey: 'frogfish' },
    ],
    resorts: [
      { id: 'res-savedra', name: 'Savedra Dive Center Moalboal', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-savedra', mapsQuery: 'Savedra Dive Center Moalboal Cebu', lat: 9.949, lng: 123.366, priceFromUsd: 65, communityAvgUsd: 62, communityReviews: 74, specialties: ['House Sardine Reef'] },
      { id: 'res-bohol-divers', name: 'Bohol Divers Club Panglao', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-bohol', mapsQuery: 'Bohol Divers Club Alona Beach Panglao', lat: 9.548, lng: 123.773, priceFromUsd: 75, communityAvgUsd: 72, communityReviews: 48, specialties: ['Balicasag Permit'] },
    ],
  },
  {
    id: 'coron-tubbataha',
    nameKo: '팔라완 코론 · 투바타하',
    nameEn: 'Coron & Tubbataha Reef',
    countryCode: 'PH',
    countryKo: '필리핀',
    countryEn: 'Philippines',
    continent: 'Asia',
    lat: 11.998,
    lng: 120.204,
    defaultZoom: 8,
    tempRangeC: '27~30°C',
    bestMonths: '3~6월 (투바타하) · 10~5월 (코론)',
    ecosystemKo: '유네스코 술루해 원시 환초(투바타하) + 세계 최고 2차대전 난파선 군락(코론)',
    ecosystemEn: 'UNESCO Sulu Sea pristine atolls & WWII Japanese shipwreck graveyard',
    ecosystemTags: ['유네스코 투바타하', '코론 난파선', '바라쿠다 호수', '고래상어'],
    sites: [
      { slug: 'irako-wreck', name: 'Irako Maru Wreck', lat: 11.964, lng: 120.068, depthRange: '28~42m', current: 'calm', siteType: 'WWII Wreck', highlights: ['Intact Shipwreck'] },
      { slug: 'barracuda-lake', name: 'Barracuda Lake', lat: 11.936, lng: 120.219, depthRange: '0~35m', current: 'calm', siteType: 'Thermocline Lake', highlights: ['38°C Thermocline'] },
      { slug: 'tubbataha-north', name: 'Tubbataha Shark Airport', lat: 8.918, lng: 119.914, depthRange: '10~30m', current: 'moderate', siteType: 'UNESCO Atoll', highlights: ['Whitetip Sharks', 'Manta'] },
    ],
    species: [
      { scientificName: 'Rhincodon typus', commonEn: 'Whale shark', commonKo: '고래상어', category: 'shark', iconKey: 'whale_shark', isProtected: true },
      { scientificName: 'Triaenodon obesus', commonEn: 'Whitetip reef shark', commonKo: '화이트팁 리프 샤크', category: 'shark', iconKey: 'shark' },
      { scientificName: 'Sphyraena barracuda', commonEn: 'Great barracuda', commonKo: '바라쿠다', category: 'fish', iconKey: 'barracuda' },
    ],
    resorts: [
      { id: 'res-coron-reg', name: 'Reggae Dive Center Coron', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-coron', mapsQuery: 'Reggae Dive Center Coron Palawan', lat: 11.999, lng: 120.205, priceFromUsd: 80, communityAvgUsd: 78, communityReviews: 53, specialties: ['Wreck Specialty', 'Nitrox'] },
    ],
  },
  {
    id: 'anilao',
    nameKo: '필리핀 아닐라오',
    nameEn: 'Anilao (Batangas)',
    countryCode: 'PH',
    countryKo: '필리핀',
    countryEn: 'Philippines',
    continent: 'Asia',
    lat: 13.758,
    lng: 120.925,
    defaultZoom: 11,
    tempRangeC: '26~29°C',
    bestMonths: '11~5월',
    ecosystemKo: '마닐라 근교 세계적 매크로 & 블랙워터 다이빙 성지',
    ecosystemEn: 'World-renowned macro critter reefs & pelagic blackwater night dives',
    ecosystemTags: ['블랙워터 다이빙', '매크로 천국', '갯민숭달팽이 600종'],
    sites: [
      { slug: 'secret-bay-anilao', name: 'Secret Bay (Mainit Muck)', lat: 13.688, lng: 120.896, depthRange: '5~22m', current: 'calm', siteType: 'Muck Reef', highlights: ['Wunderpus', 'Bobbit Worm'] },
      { slug: 'cathedral-anilao', name: 'Cathedral Rock', lat: 13.694, lng: 120.885, depthRange: '8~25m', current: 'calm', siteType: 'Marine Sanctuary', highlights: ['Tame Reef Fish'] },
    ],
    species: [
      { scientificName: 'Chromodoris annae', commonEn: 'Nudibranch (600+ spp.)', commonKo: '갯민숭달팽이', category: 'macro', iconKey: 'nudibranch' },
      { scientificName: 'Wunderpus photogenicus', commonEn: 'Wunderpus octopus', commonKo: '원더퍼스 문어', category: 'cephalopod', iconKey: 'octopus' },
      { scientificName: 'Rhinopias frondosa', commonEn: 'Weedy scorpionfish', commonKo: '리노피아스', category: 'macro', iconKey: 'frogfish' },
    ],
    resorts: [
      { id: 'res-anilao-photo', name: 'Aiyanar Beach & Dive Resort', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-aiyanar', mapsQuery: 'Aiyanar Beach and Dive Resort Anilao', lat: 13.729, lng: 120.883, priceFromUsd: 110, communityAvgUsd: 105, communityReviews: 61, specialties: ['Blackwater Dive', 'Camera Room'] },
    ],
  },
  {
    id: 'sipadan',
    nameKo: '시파단 & 마불',
    nameEn: 'Sipadan & Mabul',
    countryCode: 'MY',
    countryKo: '말레이시아',
    countryEn: 'Malaysia',
    continent: 'Asia',
    lat: 4.1149,
    lng: 118.6288,
    defaultZoom: 11,
    tempRangeC: '28~30°C',
    bestMonths: '4~12월',
    ecosystemKo: '수심 600m 외해 화산 해산 — 바라쿠다 토네이도·거북 보호구역',
    ecosystemEn: 'Oceanic volcanic seamount rising 600m from the Celebes Sea floor',
    ecosystemTags: ['바라쿠다 토네이도', '거북 천국', '머크(마불)', '퍼밋 보호구역'],
    sites: [
      { slug: 'barracuda-point', name: 'Barracuda Point', lat: 4.1149, lng: 118.6288, depthRange: '12~30m', current: 'strong', siteType: 'Pelagic Drift', highlights: ['Barracuda Wall'] },
      { slug: 'south-point', name: 'South Point', lat: 4.1088, lng: 118.6261, depthRange: '14~30m', current: 'moderate', siteType: 'Drop-off Wall', highlights: ['Hammerhead Deep'] },
    ],
    species: [
      { scientificName: 'Sphyraena qenie', commonEn: 'Chevron barracuda', commonKo: '바라쿠다 토네이도', category: 'fish', iconKey: 'barracuda' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Triaenodon obesus', commonEn: 'Whitetip reef shark', commonKo: '화이트팁 리프 샤크', category: 'shark', iconKey: 'shark' },
    ],
    resorts: [
      { id: 'res-scuba-junkie', name: 'Scuba Junkie Mabul', agencyBadge: 'PADI 5★ Eco', googlePlaceId: 'ChIJ-scuba-junkie', mapsQuery: 'Scuba Junkie Mabul Sipadan', lat: 4.244, lng: 118.63, priceFromUsd: 135, communityAvgUsd: 130, communityReviews: 88, specialties: ['Sipadan Permit'] },
    ],
  },
  {
    id: 'similan-kohtao',
    nameKo: '태국 시밀란 · 꼬따오',
    nameEn: 'Similan Islands & Koh Tao',
    countryCode: 'TH',
    countryKo: '태국',
    countryEn: 'Thailand',
    continent: 'Asia',
    lat: 8.65,
    lng: 97.64,
    defaultZoom: 7,
    tempRangeC: '27~30°C',
    bestMonths: '11~4월 (시밀란) · 연중 (꼬따오)',
    ecosystemKo: '안다만해 거대 화강암 바위 지형(리슐리외 락) + 타이만 산호 리프',
    ecosystemEn: 'Andaman granite boulder canyons (Richelieu Rock) & Gulf of Thailand reefs',
    ecosystemTags: ['리슐리외 락', '고래상어', '안다만 리브어보드', '꼬따오 교육'],
    sites: [
      { slug: 'richelieu-rock', name: 'Richelieu Rock', lat: 9.3627, lng: 98.0218, depthRange: '5~30m', current: 'moderate', siteType: 'Horseshoe Pinnacle', highlights: ['Purple Soft Corals', 'Whale Shark'] },
      { slug: 'sail-rock-th', name: 'Sail Rock (Koh Tao)', lat: 9.9467, lng: 99.9912, depthRange: '6~28m', current: 'calm', siteType: 'Chimney Pinnacle', highlights: ['Vertical Swim-through'] },
    ],
    species: [
      { scientificName: 'Rhincodon typus', commonEn: 'Whale shark', commonKo: '고래상어', category: 'shark', iconKey: 'whale_shark', isProtected: true },
      { scientificName: 'Mobula birostris', commonEn: 'Oceanic manta ray', commonKo: '만타가오리', category: 'ray', iconKey: 'manta', isProtected: true },
      { scientificName: 'Solenostomus paradoxus', commonEn: 'Ornate ghost pipefish', commonKo: '고스트 파이프피쉬', category: 'macro', iconKey: 'seahorse' },
    ],
    resorts: [
      { id: 'res-similan-kao', name: 'Khao Lak Scuba Adventures', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-khaolak', mapsQuery: 'Khao Lak Scuba Adventures Thailand', lat: 8.659, lng: 98.251, priceFromUsd: 130, communityAvgUsd: 125, communityReviews: 79, specialties: ['Similan Liveaboard'] },
    ],
  },

  // ---- INDIAN OCEAN, MIDDLE EAST & AFRICA ----
  {
    id: 'maldives',
    nameKo: '몰디브 아톨 (아리·푸바물라)',
    nameEn: 'Maldives Atolls',
    countryCode: 'MV',
    countryKo: '몰디브',
    countryEn: 'Maldives',
    continent: 'Asia',
    lat: 4.1755,
    lng: 73.5093,
    defaultZoom: 7,
    tempRangeC: '27~30°C',
    bestMonths: '1~4월 (아리) · 6~11월 (하니파루)',
    ecosystemKo: '산호 환초 틸라·칸두 채널 + 타이거샤크(푸바물라)·고래상어·만타 피딩',
    ecosystemEn: 'Coral atoll thilas, kandu channels, whale sharks & Fuvahmulah tiger sharks',
    ecosystemTags: ['고래상어', '타이거 샤크', '만타 피딩', '리브어보드'],
    sites: [
      { slug: 'maaya-thila', name: 'Maaya Thila', lat: 4.0725, lng: 72.8781, depthRange: '8~28m', current: 'moderate', siteType: 'Pinnacle (Thila)', highlights: ['Night Whitetips'] },
      { slug: 'hanifaru-bay', name: 'Hanifaru Bay', lat: 5.1722, lng: 73.1449, depthRange: '0~15m', current: 'calm', siteType: 'UNESCO Biosphere', highlights: ['Cyclone Mantas'] },
      { slug: 'tiger-zoo-mv', name: 'Fuvahmulah Tiger Harbour', lat: -0.305, lng: 73.434, depthRange: '8~25m', current: 'moderate', siteType: 'Shark Sanctuary', highlights: ['Tiger Sharks Year-Round'] },
    ],
    species: [
      { scientificName: 'Rhincodon typus', commonEn: 'Whale shark', commonKo: '고래상어', category: 'shark', iconKey: 'whale_shark', isProtected: true },
      { scientificName: 'Galeocerdo cuvier', commonEn: 'Tiger shark', commonKo: '타이거 샤크', category: 'shark', iconKey: 'shark', isProtected: true },
      { scientificName: 'Mobula alfredi', commonEn: 'Reef manta ray', commonKo: '산호초 만타가오리', category: 'ray', iconKey: 'manta', isProtected: true },
    ],
    resorts: [
      { id: 'res-eurodivers-mv', name: 'Euro-Divers Maldives', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-eurodivers', mapsQuery: 'Euro-Divers Maldives', lat: 4.21, lng: 73.54, priceFromUsd: 145, communityAvgUsd: 140, communityReviews: 52, specialties: ['Free Nitrox'] },
    ],
  },
  {
    id: 'red-sea',
    nameKo: '이집트 홍해 (다합·샤름)',
    nameEn: 'Red Sea (Dahab & Sharm)',
    countryCode: 'EG',
    countryKo: '이집트',
    countryEn: 'Egypt',
    continent: 'MiddleEast',
    lat: 28.15,
    lng: 34.4,
    defaultZoom: 8,
    tempRangeC: '22~29°C',
    bestMonths: '4~6월 · 9~11월',
    ecosystemKo: '고염도 사막 해안 산호정원 + 시야 30m+ 2차대전 난파선 & 블루홀',
    ecosystemEn: 'High-salinity desert coral gardens, iconic WWII wrecks & crystal visibility',
    ecosystemTags: ['다합 블루홀', 'SS 시슬곰', '초고시야 30m+', '프리다이빙 성지'],
    sites: [
      { slug: 'ras-mohammed', name: 'Shark & Yolanda Reef', lat: 27.7219, lng: 34.2602, depthRange: '10~30m', current: 'drift', siteType: 'Drop-off Reef', highlights: ['Anthias Clouds'] },
      { slug: 'thistlegorm', name: 'SS Thistlegorm', lat: 27.8142, lng: 33.9203, depthRange: '16~30m', current: 'moderate', siteType: 'WWII Wreck', highlights: ['Motorcycles & Trucks'] },
      { slug: 'dahab-bluehole', name: 'Dahab Blue Hole', lat: 28.5723, lng: 34.5371, depthRange: '0~30m', current: 'calm', siteType: 'Sinkhole Reef', highlights: ['Freedive Mecca'] },
    ],
    species: [
      { scientificName: 'Carcharhinus longimanus', commonEn: 'Oceanic whitetip shark', commonKo: '장완흉상어(롱기마누스)', category: 'shark', iconKey: 'shark', isProtected: true, isHazardous: true },
      { scientificName: 'Taeniura lymma', commonEn: 'Blue-spotted ray', commonKo: '블루스팟 가오리', category: 'ray', iconKey: 'ray' },
      { scientificName: 'Gymnothorax javanicus', commonEn: 'Giant moray', commonKo: '자이언트 곰치', category: 'fish', iconKey: 'moray' },
    ],
    resorts: [
      { id: 'res-camel-sharm', name: 'Camel Dive Club Sharm El Sheikh', agencyBadge: 'PADI 5★ CDC', googlePlaceId: 'ChIJ-camel', mapsQuery: 'Camel Dive Club Sharm El Sheikh', lat: 27.915, lng: 34.329, priceFromUsd: 78, communityAvgUsd: 75, communityReviews: 94, specialties: ['Thistlegorm', 'Nitrox'] },
    ],
  },
  {
    id: 'oman',
    nameKo: '오만 다마니얏 제도',
    nameEn: 'Daymaniyat Islands',
    countryCode: 'OM',
    countryKo: '오만',
    countryEn: 'Oman',
    continent: 'MiddleEast',
    lat: 23.858,
    lng: 58.084,
    defaultZoom: 10,
    tempRangeC: '22~30°C',
    bestMonths: '4~11월 (고래상어 8~10월)',
    ecosystemKo: '아라비아해 원시 산호 보호구역 + 제브라 샤크·바다거북 천국',
    ecosystemEn: 'Pristine Arabian Sea marine reserve packed with turtles and zebra sharks',
    ecosystemTags: ['제브라 샤크', '거북 보호구역', '아라비아해'],
    sites: [
      { slug: 'aquarium-oman', name: 'The Aquarium', lat: 23.861, lng: 58.105, depthRange: '6~20m', current: 'calm', siteType: 'Coral Garden', highlights: ['Leopard/Zebra Sharks'] },
      { slug: 'three-sisters-om', name: 'Three Sisters', lat: 23.854, lng: 58.071, depthRange: '8~24m', current: 'moderate', siteType: 'Reef Wall', highlights: ['Whale Shark Season'] },
    ],
    species: [
      { scientificName: 'Stegostoma tigrinum', commonEn: 'Zebra shark', commonKo: '제브라 샤크(표범상어)', category: 'shark', iconKey: 'shark', isProtected: true },
      { scientificName: 'Rhincodon typus', commonEn: 'Whale shark', commonKo: '고래상어', category: 'shark', iconKey: 'whale_shark', isProtected: true },
      { scientificName: 'Eretmochelys imbricata', commonEn: 'Hawksbill turtle', commonKo: '매부리바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
    ],
    resorts: [
      { id: 'res-mola-oman', name: 'MolaMola Diving Center Muscat', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-molamola-om', mapsQuery: 'MolaMola Diving Center Muscat Oman', lat: 23.628, lng: 58.273, priceFromUsd: 115, communityAvgUsd: 110, communityReviews: 47, specialties: ['Daymaniyat Permit'] },
    ],
  },
  {
    id: 'south-africa',
    nameKo: '남아공 알리왈 숄 · 사딘런',
    nameEn: 'Aliwal Shoal & Sardine Run',
    countryCode: 'ZA',
    countryKo: '남아프리카공화국',
    countryEn: 'South Africa',
    continent: 'Africa',
    lat: -30.264,
    lng: 30.825,
    defaultZoom: 8,
    tempRangeC: '19~24°C',
    bestMonths: '6~7월 (사딘런) · 8~11월 (래기투스)',
    ecosystemKo: '인도양 대서사시 정어리 대이동 + 래기투스·블랙팁 상어 생태계',
    ecosystemEn: 'Wild Indian Ocean shark reefs & the legendary winter Sardine Run',
    ecosystemTags: ['사딘런', '래기투스 샤크', '혹등고래', '어드벤처'],
    sites: [
      { slug: 'aliwal-shoal', name: 'Aliwal Shoal (Raggie Cave)', lat: -30.264, lng: 30.825, depthRange: '12~26m', current: 'strong', siteType: 'Fossilized Dune Reef', highlights: ['Ragged-Tooth Sharks'] },
      { slug: 'protea-banks', name: 'Protea Banks', lat: -30.833, lng: 30.483, depthRange: '24~36m', current: 'strong', siteType: 'Deep Shark Reef', highlights: ['Bull & Tiger Sharks'] },
    ],
    species: [
      { scientificName: 'Carcharias taurus', commonEn: 'Ragged-tooth shark', commonKo: '샌드타이거(래기투스) 상어', category: 'shark', iconKey: 'shark', isProtected: true },
      { scientificName: 'Megaptera novaeangliae', commonEn: 'Humpback whale', commonKo: '혹등고래', category: 'mammal', iconKey: 'whale', isProtected: true },
      { scientificName: 'Sardinops sagax', commonEn: 'Sardine baitball', commonKo: '남아공 정어리 떼', category: 'fish', iconKey: 'barracuda', seasonNote: '6~7월' },
    ],
    resorts: [
      { id: 'res-aliwal', name: 'Aliwal Dive Centre Umkomaas', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-aliwal', mapsQuery: 'Aliwal Dive Centre Umkomaas South Africa', lat: -30.205, lng: 30.799, priceFromUsd: 95, communityAvgUsd: 90, communityReviews: 51, specialties: ['Shark Reefs', 'Sardine Run'] },
    ],
  },

  // ---- OCEANIA & PACIFIC ----
  {
    id: 'palau',
    nameKo: '팔라우',
    nameEn: 'Palau',
    countryCode: 'PW',
    countryKo: '팔라우',
    countryEn: 'Palau',
    continent: 'Oceania',
    lat: 7.1362,
    lng: 134.2211,
    defaultZoom: 10,
    tempRangeC: '28~30°C',
    bestMonths: '11~5월',
    ecosystemKo: '태평양 수직 드롭오프 월 + 세계 최초 상어 보호구역 리프 훅 채널',
    ecosystemEn: 'Pelagic Pacific drop-offs and reef-hook shark & barracuda channels',
    ecosystemTags: ['리프 훅', '상어 보호구역', '수직 월', '만타 채널'],
    sites: [
      { slug: 'blue-corner', name: 'Blue Corner', lat: 7.1362, lng: 134.2211, depthRange: '14~30m', current: 'strong', siteType: 'Pelagic Wall', highlights: ['Reef Hook', 'Grey Reef Sharks'] },
      { slug: 'german-channel', name: 'German Channel', lat: 7.1145, lng: 134.2591, depthRange: '12~26m', current: 'moderate', siteType: 'Manta Channel', highlights: ['Manta Cleaning'] },
      { slug: 'ulong-channel', name: 'Ulong Channel', lat: 7.2899, lng: 134.2504, depthRange: '10~22m', current: 'drift', siteType: 'Drift Channel', highlights: ['Lettuce Coral'] },
    ],
    species: [
      { scientificName: 'Carcharhinus amblyrhynchos', commonEn: 'Grey reef shark', commonKo: '그레이 리프 샤크', category: 'shark', iconKey: 'shark', isProtected: true },
      { scientificName: 'Cheilinus undulatus', commonEn: 'Napoleon wrasse', commonKo: '나폴레옹 피쉬', category: 'fish', iconKey: 'clownfish', isProtected: true },
      { scientificName: 'Mobula alfredi', commonEn: 'Reef manta ray', commonKo: '만타가오리', category: 'ray', iconKey: 'manta', isProtected: true },
      { scientificName: 'Aetobatus ocellatus', commonEn: 'Spotted eagle ray', commonKo: '점박이 이글레이', category: 'ray', iconKey: 'ray', isProtected: true },
    ],
    resorts: [
      { id: 'res-sams-palau', name: "Sam's Tours Palau", agencyBadge: 'PADI 5★ IDC', googlePlaceId: 'ChIJ-sams', mapsQuery: "Sam's Tours Palau Koror", lat: 7.334, lng: 134.455, priceFromUsd: 165, communityAvgUsd: 160, communityReviews: 63, specialties: ['Free Nitrox'] },
    ],
  },
  {
    id: 'saipan-guam',
    nameKo: '사이판 그로토 & 괌',
    nameEn: 'Saipan & Guam',
    countryCode: 'MP',
    countryKo: '북마리아나 · 괌',
    countryEn: 'Saipan & Guam',
    continent: 'Oceania',
    lat: 15.2554,
    lng: 145.8195,
    defaultZoom: 8,
    tempRangeC: '27~29°C',
    bestMonths: '연중 (12~6월 최적)',
    ecosystemKo: '세계 3대 동굴 포인트 그로토 빛내림 + 마리아나 초고시야 40m+',
    ecosystemEn: 'Iconic Grotto limestone sea cavern & Mariana 40m+ crystal blue water',
    ecosystemTags: ['그로토 빛내림', '초고시야 40m+', '비치 다이빙', '초중급 인기'],
    sites: [
      { slug: 'saipan-grotto', name: 'The Grotto (Saipan)', lat: 15.2554, lng: 145.8195, depthRange: '10~22m', current: 'calm', siteType: 'Limestone Cavern', highlights: ['Electric Blue Light'] },
      { slug: 'guam-bluehole', name: 'Guam Blue Hole', lat: 13.4342, lng: 144.6295, depthRange: '18~36m', current: 'calm', siteType: 'Heart-Shaped Shaft', highlights: ['Heart Window'] },
    ],
    species: [
      { scientificName: 'Chelonia mydas', commonEn: 'Green turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Aetobatus ocellatus', commonEn: 'Spotted eagle ray', commonKo: '이글레이', category: 'ray', iconKey: 'ray' },
      { scientificName: 'Triaenodon obesus', commonEn: 'Whitetip reef shark', commonKo: '화이트팁 상어', category: 'shark', iconKey: 'shark' },
    ],
    resorts: [
      { id: 'res-saipan-axe', name: 'Axe Murderer Tours Saipan', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-saipan', mapsQuery: 'Saipan Scuba Diving Grotto Garapan', lat: 15.206, lng: 145.719, priceFromUsd: 95, communityAvgUsd: 92, communityReviews: 64, specialties: ['Grotto Specialist'] },
    ],
  },
  {
    id: 'gbr',
    nameKo: '호주 그레이트 배리어 리프',
    nameEn: 'Great Barrier Reef',
    countryCode: 'AU',
    countryKo: '호주',
    countryEn: 'Australia',
    continent: 'Oceania',
    lat: -16.9203,
    lng: 145.771,
    defaultZoom: 6,
    tempRangeC: '23~29°C',
    bestMonths: '6~11월 (밍크고래 6~7월)',
    ecosystemKo: '세계 최대 산호초 지대 — 리본 리프·SS 용갈라·드워프 밍크고래',
    ecosystemEn: "World's largest coral reef system with Ribbon Reefs & Dwarf Minke Whales",
    ecosystemTags: ['세계 최대 산호초', '밍크고래', '포테이토 코드', 'SS 용갈라'],
    sites: [
      { slug: 'cod-hole', name: 'Cod Hole (Ribbon Reef #10)', lat: -14.6667, lng: 145.65, depthRange: '8~24m', current: 'calm', siteType: 'Outer Reef', highlights: ['Giant Potato Cod'] },
      { slug: 'ss-yongala', name: 'SS Yongala Wreck', lat: -19.3072, lng: 147.6228, depthRange: '14~28m', current: 'strong', siteType: 'Historic Wreck', highlights: ['Sea Snakes', 'Bull Sharks'] },
    ],
    species: [
      { scientificName: 'Epinephelus tukula', commonEn: 'Potato cod', commonKo: '포테이토 코드', category: 'fish', iconKey: 'clownfish', isProtected: true },
      { scientificName: 'Balaenoptera acutorostrata', commonEn: 'Dwarf minke whale', commonKo: '드워프 밍크고래', category: 'mammal', iconKey: 'whale', isProtected: true, seasonNote: '6~7월' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
    ],
    resorts: [
      { id: 'res-mike-ball', name: 'Mike Ball Dive Expeditions', agencyBadge: 'Liveaboard', googlePlaceId: 'ChIJ-mikeball', mapsQuery: 'Mike Ball Dive Expeditions Cairns', lat: -16.925, lng: 145.778, priceFromUsd: 260, communityAvgUsd: 255, communityReviews: 68, specialties: ['Cod Hole', 'Osprey Reef'] },
    ],
  },
  {
    id: 'fiji',
    nameKo: '피지 타베우니 · 베카 라군',
    nameEn: 'Fiji (Rainbow Reef & Beqa)',
    countryCode: 'FJ',
    countryKo: '피지',
    countryEn: 'Fiji',
    continent: 'Oceania',
    lat: -16.82,
    lng: 179.96,
    defaultZoom: 7,
    tempRangeC: '24~29°C',
    bestMonths: '4~10월',
    ecosystemKo: '세계의 소프트코랄 수도 — 그레이트 화이트 월 & 불샤크 다이빙',
    ecosystemEn: 'Soft Coral Capital of the World — Great White Wall & Beqa bull sharks',
    ecosystemTags: ['소프트코랄 수도', '그레이트 화이트 월', '불샤크'],
    sites: [
      { slug: 'great-white-wall', name: 'Great White Wall', lat: -16.779, lng: 179.903, depthRange: '15~30m', current: 'strong', siteType: 'Soft Coral Wall', highlights: ['Luminous White Soft Coral'] },
      { slug: 'beqa-lagoon', name: 'Beqa Lagoon Shark Reef', lat: -18.375, lng: 178.105, depthRange: '15~30m', current: 'calm', siteType: 'Marine Reserve', highlights: ['Bull & Tiger Sharks'] },
    ],
    species: [
      { scientificName: 'Carcharhinus leucas', commonEn: 'Bull shark', commonKo: '불샤크(황소상어)', category: 'shark', iconKey: 'shark', isProtected: true },
      { scientificName: 'Dendronephthya sp.', commonEn: 'Rainbow soft coral', commonKo: '피지 레인보우 연산호', category: 'macro', iconKey: 'coral' },
      { scientificName: 'Sphyraena qenie', commonEn: 'Blackfin barracuda', commonKo: '피지 바라쿠다', category: 'fish', iconKey: 'barracuda' },
    ],
    resorts: [
      { id: 'res-beqa-adv', name: 'Beqa Adventure Divers', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-beqa', mapsQuery: 'Beqa Adventure Divers Pacific Harbour Fiji', lat: -18.254, lng: 178.067, priceFromUsd: 160, communityAvgUsd: 155, communityReviews: 62, specialties: ['Shark Reef Conservation'] },
    ],
  },
  {
    id: 'french-polynesia',
    nameKo: '프랑스령 폴리네시아 (파카라바)',
    nameEn: 'French Polynesia (Fakarava)',
    countryCode: 'PF',
    countryKo: '프랑스령 폴리네시아',
    countryEn: 'French Polynesia',
    continent: 'Oceania',
    lat: -16.301,
    lng: -145.612,
    defaultZoom: 7,
    tempRangeC: '26~29°C',
    bestMonths: '5~10월 (혹등고래 8~10월)',
    ecosystemKo: '투아모투 환초 패스 — 수백 마리 그레이 리프 샤크의 벽(Wall of Sharks)',
    ecosystemEn: 'Tuamotu atoll passes famous for the legendary Wall of Sharks',
    ecosystemTags: ['상어의 벽', '랑기로아 돌고래', '모레아 혹등고래'],
    sites: [
      { slug: 'fakarava-south', name: 'Fakarava South Pass (Tumakohua)', lat: -16.512, lng: -145.46, depthRange: '10~30m', current: 'strong', siteType: 'Atoll Pass', highlights: ['500+ Grey Reef Sharks'] },
      { slug: 'tiputa-pass', name: 'Tiputa Pass (Rangiroa)', lat: -14.971, lng: -147.628, depthRange: '12~30m', current: 'strong', siteType: 'Drift Pass', highlights: ['Bottlenose Dolphins'] },
    ],
    species: [
      { scientificName: 'Carcharhinus amblyrhynchos', commonEn: 'Wall of grey reef sharks', commonKo: '그레이 리프 샤크 벽', category: 'shark', iconKey: 'shark', isProtected: true },
      { scientificName: 'Megaptera novaeangliae', commonEn: 'Humpback whale', commonKo: '혹등고래', category: 'mammal', iconKey: 'whale', isProtected: true, seasonNote: '8~10월' },
      { scientificName: 'Tursiops truncatus', commonEn: 'Bottlenose dolphin', commonKo: '랑기로아 돌고래', category: 'mammal', iconKey: 'whale', isProtected: true },
    ],
    resorts: [
      { id: 'res-topdive-pf', name: 'Topdive Fakarava & Rangiroa', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-topdive', mapsQuery: 'Topdive Fakarava French Polynesia', lat: -16.058, lng: -145.614, priceFromUsd: 120, communityAvgUsd: 118, communityReviews: 55, specialties: ['Pass Drift', 'Nitrox'] },
    ],
  },
  {
    id: 'hawaii',
    nameKo: '하와이 코나 · 마우이',
    nameEn: 'Hawaii (Kona & Maui)',
    countryCode: 'US',
    countryKo: '미국',
    countryEn: 'United States',
    continent: 'Oceania',
    lat: 19.64,
    lng: -155.996,
    defaultZoom: 7,
    tempRangeC: '24~27°C',
    bestMonths: '연중 (혹등고래 1~3월)',
    ecosystemKo: '화산 용암 튜브 지형 + 세계 최고 코나 나이트 만타 & 블랙워터 다이브',
    ecosystemEn: 'Volcanic lava tubes, world-famous Kona Manta Night Dive & Pelagic Magic',
    ecosystemTags: ['코나 나이트 만타', '용암 튜브', '블랙워터', '몰로키니'],
    sites: [
      { slug: 'kona-manta', name: 'Garden Eel Cove (Manta Heaven)', lat: 19.729, lng: -156.058, depthRange: '8~15m', current: 'calm', siteType: 'Night Manta Site', highlights: ['Feeding Mantas at Night'] },
      { slug: 'molokini-crater', name: 'Molokini Back Wall', lat: 20.631, lng: -156.495, depthRange: '10~30m', current: 'moderate', siteType: 'Volcanic Crater', highlights: ['45m Visibility'] },
    ],
    species: [
      { scientificName: 'Mobula alfredi', commonEn: 'Kona reef manta', commonKo: '코나 만타가오리', category: 'ray', iconKey: 'manta', isProtected: true },
      { scientificName: 'Chelonia mydas', commonEn: 'Hawaiian Honu turtle', commonKo: '하와이 호누 거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Gymnothorax flavimarginatus', commonEn: 'Yellowmargin moray', commonKo: '하와이 용암 곰치', category: 'fish', iconKey: 'moray' },
    ],
    resorts: [
      { id: 'res-kona-diving', name: 'Kona Diving Company', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-konadive', mapsQuery: 'Kona Diving Company Kailua Kona Hawaii', lat: 19.671, lng: -156.023, priceFromUsd: 195, communityAvgUsd: 190, communityReviews: 91, specialties: ['Manta Night Dive', 'Blackwater'] },
    ],
  },

  // ---- AMERICAS & CARIBBEAN ----
  {
    id: 'cozumel-cenotes',
    nameKo: '멕시코 코수멜 & 세노테',
    nameEn: 'Cozumel & Cenotes',
    countryCode: 'MX',
    countryKo: '멕시코',
    countryEn: 'Mexico',
    continent: 'Americas',
    lat: 20.423,
    lng: -86.9223,
    defaultZoom: 9,
    tempRangeC: '25~29°C',
    bestMonths: '12~6월',
    ecosystemKo: '카리브해 초투명 드리프트 리프 + 유카탄 담수 석회동굴 세노테(할로클라인)',
    ecosystemEn: 'Caribbean drift walls paired with crystal freshwater limestone Cenotes',
    ecosystemTags: ['세노테 빛내림', '할로클라인', '카리브 드리프트', '시야 50m+'],
    sites: [
      { slug: 'palancar', name: 'Palancar Gardens', lat: 20.3435, lng: -87.0241, depthRange: '10~28m', current: 'drift', siteType: 'Caribbean Wall', highlights: ['Coral Canyons'] },
      { slug: 'dos-ojos', name: 'Cenote Dos Ojos', lat: 20.3247, lng: -87.3911, depthRange: '4~10m', current: 'calm', siteType: 'Freshwater Cavern', highlights: ['Laser Sunbeams'] },
    ],
    species: [
      { scientificName: 'Sanopus splendidus', commonEn: 'Splendid toadfish', commonKo: '스플렌디드 토드피쉬', category: 'fish', iconKey: 'frogfish', isProtected: true },
      { scientificName: 'Aetobatus narinari', commonEn: 'Spotted eagle ray', commonKo: '이글레이', category: 'ray', iconKey: 'ray', isProtected: true },
      { scientificName: 'Ginglymostoma cirratum', commonEn: 'Nurse shark', commonKo: '너스 샤크', category: 'shark', iconKey: 'shark' },
    ],
    resorts: [
      { id: 'res-dressel-coz', name: 'Dressel Divers Cozumel', agencyBadge: 'PADI 5★ CDC', googlePlaceId: 'ChIJ-dressel', mapsQuery: 'Dressel Divers Cozumel Mexico', lat: 20.436, lng: -86.992, priceFromUsd: 95, communityAvgUsd: 92, communityReviews: 81, specialties: ['Free Nitrox', 'Cenotes'] },
    ],
  },
  {
    id: 'socorro-baja',
    nameKo: '멕시코 소코로 · 라파즈',
    nameEn: 'Socorro & Baja California',
    countryCode: 'MX',
    countryKo: '멕시코',
    countryEn: 'Mexico',
    continent: 'Americas',
    lat: 18.784,
    lng: -110.955,
    defaultZoom: 6,
    tempRangeC: '21~26°C',
    bestMonths: '11~5월',
    ecosystemKo: '동태평양 화산섬(레비야히헤도) — 친화적 대왕 만타·혹등고래·상어 군락',
    ecosystemEn: 'Remote volcanic islands famous for friendly giant mantas & humpback whales',
    ecosystemTags: ['대왕 만타 교감', '혹등고래 노래', '바다사자', '리브어보드'],
    sites: [
      { slug: 'boiler-socorro', name: 'The Boiler (San Benedicto)', lat: 19.322, lng: -110.822, depthRange: '8~30m', current: 'moderate', siteType: 'Submerged Pinnacle', highlights: ['Giant Friendly Mantas'] },
      { slug: 'los-islotes', name: 'Los Islotes (La Paz)', lat: 24.599, lng: -110.402, depthRange: '5~18m', current: 'calm', siteType: 'Sea Lion Colony', highlights: ['Playful Sea Lion Pups'] },
    ],
    species: [
      { scientificName: 'Mobula birostris', commonEn: 'Giant oceanic manta', commonKo: '대왕 만타가오리', category: 'ray', iconKey: 'manta', isProtected: true },
      { scientificName: 'Megaptera novaeangliae', commonEn: 'Humpback whale', commonKo: '혹등고래', category: 'mammal', iconKey: 'whale', isProtected: true },
      { scientificName: 'Sphyrna lewini', commonEn: 'Scalloped hammerhead', commonKo: '소코로 해머헤드', category: 'shark', iconKey: 'hammerhead', isProtected: true },
    ],
    resorts: [
      { id: 'res-nautilus-mx', name: 'Nautilus Liveaboards Socorro', agencyBadge: 'Liveaboard', googlePlaceId: 'ChIJ-nautilus', mapsQuery: 'Nautilus Liveaboards Cabo San Lucas', lat: 22.883, lng: -109.91, priceFromUsd: 480, communityAvgUsd: 465, communityReviews: 72, specialties: ['Socorro Mantas'] },
    ],
  },
  {
    id: 'galapagos',
    nameKo: '에콰도르 갈라파고스',
    nameEn: 'Galápagos Islands',
    countryCode: 'EC',
    countryKo: '에콰도르',
    countryEn: 'Ecuador',
    continent: 'Americas',
    lat: -0.7433,
    lng: -90.3125,
    defaultZoom: 7,
    tempRangeC: '18~25°C',
    bestMonths: '6~11월 (고래상어) · 12~5월 (만타)',
    ecosystemKo: '훔볼트 한류·크롬웰 해류 교차 — 지구 최강 해머헤드·고래상어 성지',
    ecosystemEn: 'Confluence of Humboldt & Cromwell currents — ultimate pelagic shark sanctuary',
    ecosystemTags: ['해머헤드 월', '임신 고래상어', '바다 이구아나', '상급 버킷리스트'],
    sites: [
      { slug: 'darwin-arch', name: 'Darwin Island', lat: 1.6786, lng: -91.9925, depthRange: '12~30m', current: 'strong', siteType: 'Oceanic Sanctuary', highlights: ['Whale Sharks', 'Hammerhead Walls'] },
      { slug: 'gordon-rocks', name: 'Gordon Rocks', lat: -0.5675, lng: -90.1419, depthRange: '14~28m', current: 'strong', siteType: 'Submerged Crater', highlights: ['Hammerhead Schools'] },
    ],
    species: [
      { scientificName: 'Sphyrna lewini', commonEn: 'Hammerhead school', commonKo: '해머헤드 무리', category: 'shark', iconKey: 'hammerhead', isProtected: true },
      { scientificName: 'Rhincodon typus', commonEn: 'Whale shark', commonKo: '고래상어', category: 'shark', iconKey: 'whale_shark', isProtected: true },
      { scientificName: 'Zalophus wollebaeki', commonEn: 'Galápagos sea lion', commonKo: '갈라파고스 바다사자', category: 'mammal', iconKey: 'whale', isProtected: true },
    ],
    resorts: [
      { id: 'res-galapagos-sky', name: 'Galápagos Sky Liveaboard', agencyBadge: 'Luxury Liveaboard', googlePlaceId: 'ChIJ-galapagos', mapsQuery: 'Galapagos Sky Dive Liveaboard', lat: -0.902, lng: -89.61, priceFromUsd: 680, communityAvgUsd: 660, communityReviews: 45, specialties: ['Darwin & Wolf'] },
    ],
  },
  {
    id: 'belize-bonaire',
    nameKo: '벨리즈 블루홀 · 보네르',
    nameEn: 'Belize & Bonaire',
    countryCode: 'BZ',
    countryKo: '벨리즈 · 카리브해',
    countryEn: 'Belize & Caribbean',
    continent: 'Americas',
    lat: 17.316,
    lng: -87.535,
    defaultZoom: 6,
    tempRangeC: '26~29°C',
    bestMonths: '12~6월',
    ecosystemKo: '카리브해 그레이트 블루홀 + 보네르 60+ 비치 드라이브&다이브 산호초',
    ecosystemEn: 'Iconic Great Blue Hole sinkhole & Bonaire shore-diving coral paradise',
    ecosystemTags: ['그레이트 블루홀', '보네르 비치다이빙', '카리브 산호초'],
    sites: [
      { slug: 'great-blue-hole', name: 'Great Blue Hole (Belize)', lat: 17.316, lng: -87.535, depthRange: '15~40m', current: 'calm', siteType: 'Marine Sinkhole', highlights: ['Giant Stalactites'] },
      { slug: 'hilma-hooker', name: 'Hilma Hooker Wreck (Bonaire)', lat: 12.103, lng: -68.288, depthRange: '18~30m', current: 'calm', siteType: 'Shore Wreck', highlights: ['Tarpon & Easy Shore'] },
    ],
    species: [
      { scientificName: 'Carcharhinus perezi', commonEn: 'Caribbean reef shark', commonKo: '카리브 리프 샤크', category: 'shark', iconKey: 'shark' },
      { scientificName: 'Aetobatus narinari', commonEn: 'Spotted eagle ray', commonKo: '점박이 이글레이', category: 'ray', iconKey: 'ray' },
      { scientificName: 'Megalops atlanticus', commonEn: 'Atlantic tarpon', commonKo: '카리브 타폰', category: 'fish', iconKey: 'barracuda' },
    ],
    resorts: [
      { id: 'res-amigo-bz', name: 'Amigos del Mar Ambergris Caye', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-belize', mapsQuery: 'Amigos del Mar San Pedro Belize', lat: 17.921, lng: -87.961, priceFromUsd: 165, communityAvgUsd: 160, communityReviews: 69, specialties: ['Blue Hole Day Trip'] },
    ],
  },

  // ---- EUROPE & MEDITERRANEAN ----
  {
    id: 'iceland-silfra',
    nameKo: '아이슬란드 실프라 균열',
    nameEn: 'Iceland (Silfra Fissure)',
    countryCode: 'IS',
    countryKo: '아이슬란드',
    countryEn: 'Iceland',
    continent: 'Europe',
    lat: 64.2559,
    lng: -21.1169,
    defaultZoom: 9,
    tempRangeC: '2~4°C',
    bestMonths: '연중 (5~9월 쾌적)',
    ecosystemKo: '북미·유라시아 대륙 지각판 사이 빙하수 균열 — 세계 최고 시야 100m+',
    ecosystemEn: 'Glacial rift between North American & Eurasian plates with 100m+ visibility',
    ecosystemTags: ['시야 100m+', '두 대륙 사이', '드라이슈트 필수', '빙하수'],
    sites: [
      { slug: 'silfra-cathedral', name: 'Silfra Cathedral', lat: 64.2559, lng: -21.1169, depthRange: '3~18m', current: 'calm', siteType: 'Tectonic Rift', highlights: ['100m Visibility'] },
      { slug: 'strytan-is', name: 'Strýtan Hydrothermal Vent', lat: 65.814, lng: -18.148, depthRange: '15~30m', current: 'calm', siteType: 'Geothermal Chimney', highlights: ['Hot Water Chimney'] },
    ],
    species: [
      { scientificName: 'Salvelinus alpinus', commonEn: 'Arctic char', commonKo: '북극 곤들매기', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Ulothrix sp.', commonEn: 'Troll hair algae', commonKo: '실프라 형광 조류', category: 'macro', iconKey: 'coral' },
      { scientificName: 'Anarhichas lupus', commonEn: 'Atlantic wolffish', commonKo: '북대서양 울프피쉬', category: 'fish', iconKey: 'moray' },
    ],
    resorts: [
      { id: 'res-dive-is', name: 'DIVE.IS Reykjavik', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-diveis', mapsQuery: 'DIVE.IS Silfra Iceland', lat: 64.147, lng: -21.942, priceFromUsd: 290, communityAvgUsd: 285, communityReviews: 112, specialties: ['Drysuit Silfra'] },
    ],
  },
  {
    id: 'malta-gozo',
    nameKo: '몰타 & 고조 블루홀',
    nameEn: 'Malta & Gozo',
    countryCode: 'MT',
    countryKo: '몰타',
    countryEn: 'Malta',
    continent: 'Europe',
    lat: 36.053,
    lng: 14.188,
    defaultZoom: 10,
    tempRangeC: '15~27°C',
    bestMonths: '5~11월',
    ecosystemKo: '지중해 석회암 동굴·아치 + 유럽 최고 난파선 다이빙 허브',
    ecosystemEn: 'Mediterranean limestone arches, Blue Hole Gozo & iconic wreck dives',
    ecosystemTags: ['고조 블루홀', '지중해 난파선', '석회암 동굴'],
    sites: [
      { slug: 'gozo-bluehole', name: 'Gozo Blue Hole & Inland Sea', lat: 36.0532, lng: 14.1887, depthRange: '6~26m', current: 'calm', siteType: 'Limestone Chimney', highlights: ['Underwater Arch'] },
      { slug: 'um-el-faroud', name: 'Um El Faroud Wreck', lat: 35.8172, lng: 14.4494, depthRange: '18~34m', current: 'calm', siteType: '115m Tanker Wreck', highlights: ['Massive Shipwreck'] },
    ],
    species: [
      { scientificName: 'Octopus vulgaris', commonEn: 'Mediterranean octopus', commonKo: '지중해 문어', category: 'cephalopod', iconKey: 'octopus' },
      { scientificName: 'Sphyraena viridensis', commonEn: 'Yellowmouth barracuda', commonKo: '지중해 바라쿠다', category: 'fish', iconKey: 'barracuda' },
      { scientificName: 'Muraena helena', commonEn: 'Mediterranean moray', commonKo: '지중해 곰치', category: 'fish', iconKey: 'moray' },
    ],
    resorts: [
      { id: 'res-malta-dive', name: 'Dive Systems Malta', agencyBadge: 'PADI 5★ CDC', googlePlaceId: 'ChIJ-malta', mapsQuery: 'Dive Systems Malta Sliema', lat: 35.914, lng: 14.504, priceFromUsd: 88, communityAvgUsd: 85, communityReviews: 77, specialties: ['Wrecks', 'Gozo Trips'] },
    ],
  },
  ...EXTRA_WORLD_DIVE_REGIONS,
];

export interface CountrySummary {
  countryCode: string;
  countryKo: string;
  countryEn: string;
  regions: WorldDiveRegion[];
}

export function getWorldCountries(): CountrySummary[] {
  const map = new Map<string, CountrySummary>();
  for (const r of WORLD_DIVE_REGIONS) {
    const existing = map.get(r.countryCode);
    if (existing) existing.regions.push(r);
    else map.set(r.countryCode, { countryCode: r.countryCode, countryKo: r.countryKo, countryEn: r.countryEn, regions: [r] });
  }
  return Array.from(map.values());
}

export function getAllUniqueSpecies(): Array<RegionalSpeciesInfo & { regions: string[] }> {
  const map = new Map<string, RegionalSpeciesInfo & { regions: string[] }>();
  for (const r of WORLD_DIVE_REGIONS) {
    for (const sp of r.species) {
      const existing = map.get(sp.scientificName);
      if (existing) {
        if (!existing.regions.includes(r.nameKo)) existing.regions.push(r.nameKo);
      } else {
        map.set(sp.scientificName, { ...sp, regions: [r.nameKo] });
      }
    }
  }
  return Array.from(map.values());
}

export function findRegionForSiteOrName(regionOrSite: string): WorldDiveRegion | undefined {
  const q = regionOrSite.trim().toLowerCase();
  if (!q) return undefined;
  return WORLD_DIVE_REGIONS.find(
    (r) =>
      r.id === q ||
      r.nameEn.toLowerCase().includes(q) ||
      r.nameKo.toLowerCase().includes(q) ||
      r.countryCode.toLowerCase() === q ||
      r.countryEn.toLowerCase().includes(q) ||
      r.countryKo.toLowerCase().includes(q) ||
      r.sites.some((s) => s.name.toLowerCase().includes(q)),
  );
}

/**
 * Computes automatic exit time string ("HH:MM") from entryTime ("HH:MM") + durationMin.
 */
export function computeExitTime(entryTime: string | undefined, durationMin: number): string {
  if (!entryTime || !/^\d{1,2}:\d{2}$/.test(entryTime)) return '';
  const [hStr, mStr] = entryTime.split(':');
  const totalMin = (Number(hStr) * 60 + Number(mStr) + Math.max(0, Math.round(durationMin))) % 1440;
  const hh = String(Math.floor(totalMin / 60)).padStart(2, '0');
  const mm = String(totalMin % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function computeSacRateLMin(params: {
  startBar: number;
  endBar: number;
  tankLiters: number;
  avgDepthM: number;
  durationMin: number;
}): number | null {
  const { startBar, endBar, tankLiters, avgDepthM, durationMin } = params;
  if (durationMin <= 0 || tankLiters <= 0 || startBar <= endBar) return null;
  const usedBar = startBar - endBar;
  const ata = 1 + Math.max(0, avgDepthM) / 10;
  return Number(((usedBar * tankLiters) / (durationMin * ata)).toFixed(1));
}

export function computeNitroxModM(o2Pct: number, po2Limit = 1.4): number | null {
  if (o2Pct < 21 || o2Pct > 40) return null;
  const fo2 = o2Pct / 100;
  return Number(((po2Limit / fo2 - 1) * 10).toFixed(1));
}
