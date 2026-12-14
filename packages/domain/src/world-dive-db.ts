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

export interface RegionalSpeciesInfo {
  scientificName: string;
  commonEn: string;
  commonKo: string;
  category: 'ray' | 'turtle' | 'shark' | 'fish' | 'cephalopod' | 'macro' | 'mammal';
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
  continent: 'Asia' | 'Oceania' | 'MiddleEast' | 'Americas';
  /** SVG map coordinates on viewBox="0 0 800 400" */
  mapX: number;
  mapY: number;
  lat: number;
  lng: number;
  tempRangeC: string;
  bestMonths: string;
  ecosystemKo: string;
  ecosystemEn: string;
  ecosystemTags: string[];
  sites: GlobalDiveSite[];
  species: RegionalSpeciesInfo[];
  resorts: DiveResortInfo[];
}

export const WORLD_DIVE_REGIONS: WorldDiveRegion[] = [
  {
    id: 'nusa-penida',
    nameKo: '누사 페니다 & 발리',
    nameEn: 'Nusa Penida & Bali',
    countryCode: 'ID',
    countryKo: '인도네시아',
    countryEn: 'Indonesia',
    continent: 'Asia',
    mapX: 642,
    mapY: 222,
    lat: -8.7467,
    lng: 115.5245,
    tempRangeC: '20~28°C',
    bestMonths: '7~11월 (몰라몰라) · 연중 (만타)',
    ecosystemKo: '인도양 심해 냉수대 용승(Upwelling) + 화산 산호초 드리프트 생태계',
    ecosystemEn: 'Indian Ocean deep upwelling & volcanic drift reef cleaning stations',
    ecosystemTags: ['용승 냉수대', '클리닝 스테이션', '드리프트 리프', '난파선'],
    sites: [
      { slug: 'manta-point', name: 'Manta Point', lat: -8.80216, lng: 115.54431, depthRange: '8~25m', current: 'moderate', siteType: 'Cleaning Station', highlights: ['Reef Manta', 'Limestone Cliff'] },
      { slug: 'crystal-bay', name: 'Crystal Bay', lat: -8.7145, lng: 115.4581, depthRange: '12~32m', current: 'strong', siteType: 'Upwelling Slope', highlights: ['Mola Mola', 'Crystal Visibility'] },
      { slug: 'sd-point', name: 'SD Point', lat: -8.6712, lng: 115.5124, depthRange: '10~28m', current: 'drift', siteType: 'Coral Drift', highlights: ['Healthy Hard Coral', 'Easy Drift'] },
      { slug: 'usat-liberty', name: 'USAT Liberty Wreck', lat: -8.2742, lng: 115.5931, depthRange: '5~30m', current: 'calm', siteType: 'WWII Wreck', highlights: ['Bumphead Parrotfish', 'Shore Entry'] },
    ],
    species: [
      { scientificName: 'Mobula alfredi', commonEn: 'Reef manta ray', commonKo: '산호초 만타가오리', category: 'ray', isProtected: true },
      { scientificName: 'Mola alexandrini', commonEn: 'Oceanic sunfish', commonKo: '몰라몰라(개복치)', category: 'fish', isProtected: true, seasonNote: '7~10월' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green turtle', commonKo: '푸른바다거북', category: 'turtle', isProtected: true },
      { scientificName: 'Labroides dimidiatus', commonEn: 'Cleaner wrasse', commonKo: '청소놀래기', category: 'fish' },
      { scientificName: 'Hippocampus bargibanti', commonEn: 'Pygmy seahorse', commonKo: '피그미 해마', category: 'macro', isProtected: true },
      { scientificName: 'Eucrossorhinus dasypogon', commonEn: 'Wobbegong shark', commonKo: '워베공 상어', category: 'shark' },
    ],
    resorts: [
      { id: 'res-penida-blue', name: 'Penida Blue Dive', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-penida-blue', mapsQuery: 'Penida Blue Dive Nusa Penida Bali', lat: -8.678, lng: 115.515, priceFromUsd: 85, communityAvgUsd: 82, communityReviews: 37, specialties: ['EAN32', 'Manta Boat'] },
      { id: 'res-manta-friends', name: 'Manta Friends Dive Center', agencyBadge: 'SSI Diamond', googlePlaceId: 'ChIJ-manta-friends', mapsQuery: 'Nusa Penida Dive Center Toyapakeh', lat: -8.682, lng: 115.49, priceFromUsd: 90, communityAvgUsd: 88, communityReviews: 24, specialties: ['Small Group', 'Photo Guide'] },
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
    mapX: 676,
    mapY: 204,
    lat: -0.5112,
    lng: 130.6542,
    tempRangeC: '27~30°C',
    bestMonths: '10~4월',
    ecosystemKo: '지구 최고 해양 생물 다양성 중심지 — 코랄 트라이앵글 산호정원',
    ecosystemEn: 'Coral Triangle epicenter with the highest recorded reef biodiversity on Earth',
    ecosystemTags: ['코랄 트라이앵글', '리브어보드', '피그미 해마', '워킹 샤크'],
    sites: [
      { slug: 'cape-kri', name: 'Cape Kri', lat: -0.5561, lng: 130.6904, depthRange: '5~35m', current: 'strong', siteType: 'Biodiversity Point', highlights: ['374 Fish Species Record', 'Big Schools'] },
      { slug: 'melissas-garden', name: "Melissa's Garden", lat: -0.5877, lng: 130.2874, depthRange: '5~22m', current: 'moderate', siteType: 'Hard Coral Garden', highlights: ['Staghorn Plateau', 'Wobbegong'] },
      { slug: 'blue-magic', name: 'Blue Magic', lat: -0.5621, lng: 130.6651, depthRange: '8~30m', current: 'strong', siteType: 'Submerged Pinnacle', highlights: ['Oceanic Manta', 'Grey Reef Shark'] },
    ],
    species: [
      { scientificName: 'Mobula birostris', commonEn: 'Oceanic manta ray', commonKo: '대왕 만타가오리', category: 'ray', isProtected: true },
      { scientificName: 'Hemiscyllium freycineti', commonEn: 'Raja Ampat walking shark', commonKo: '워킹 샤크(견장상어)', category: 'shark', isProtected: true },
      { scientificName: 'Eucrossorhinus dasypogon', commonEn: 'Tasselled wobbegong', commonKo: '수염 워베공 상어', category: 'shark' },
      { scientificName: 'Bolbometopon muricatum', commonEn: 'Bumphead parrotfish', commonKo: '혹돔 비늘돔', category: 'fish', isProtected: true },
      { scientificName: 'Hippocampus denise', commonEn: 'Denise pygmy seahorse', commonKo: '데니스 피그미 해마', category: 'macro' },
    ],
    resorts: [
      { id: 'res-papua-exp', name: 'Papua Explorers Dive Resort', agencyBadge: 'PADI Eco', googlePlaceId: 'ChIJ-papua-exp', mapsQuery: 'Papua Explorers Dive Resort Raja Ampat', lat: -0.551, lng: 130.579, priceFromUsd: 240, communityAvgUsd: 235, communityReviews: 41, specialties: ['House Reef', 'EAN32'] },
      { id: 'res-misool', name: 'Misool Eco Resort', agencyBadge: 'Marine Reserve', googlePlaceId: 'ChIJ-misool', mapsQuery: 'Misool Eco Resort Raja Ampat', lat: -2.238, lng: 130.517, priceFromUsd: 350, communityAvgUsd: 340, communityReviews: 29, specialties: ['No-Take Sanctuary'] },
    ],
  },
  {
    id: 'jeju',
    nameKo: '제주도 서귀포',
    nameEn: 'Jeju Island',
    countryCode: 'KR',
    countryKo: '대한민국',
    countryEn: 'South Korea',
    continent: 'Asia',
    mapX: 662,
    mapY: 132,
    lat: 33.2269,
    lng: 126.5653,
    tempRangeC: '15~26°C',
    bestMonths: '6~11월',
    ecosystemKo: '쿠로시오 난류 유입 화산 암반 + 세계적 연산호(분홍맨드라미) 군락',
    ecosystemEn: 'Volcanic basalt walls draped in vibrant Dendronephthya soft coral forests',
    ecosystemTags: ['연산호 군락', '화산 암반', '아열대·온대 혼합', '월 다이빙'],
    sites: [
      { slug: 'munseom', name: '문섬 한개창', lat: 33.2269, lng: 126.5653, depthRange: '10~25m', current: 'moderate', siteType: 'Soft Coral Wall', highlights: ['분홍 연산호', '자리돔 떼'] },
      { slug: 'beomseom', name: '범섬 본섬', lat: 33.2175, lng: 126.5162, depthRange: '12~28m', current: 'moderate', siteType: 'Volcanic Reef', highlights: ['기둥 주상절리', '해송 군락'] },
      { slug: 'seopseom', name: '섶섬 작은한개창', lat: 33.2298, lng: 126.6012, depthRange: '8~24m', current: 'calm', siteType: 'Coral Slope', highlights: ['갯민숭달팽이', '초중급 적합'] },
    ],
    species: [
      { scientificName: 'Dendronephthya gigantea', commonEn: 'Jeju soft coral', commonKo: '큰수지맨드라미(연산호)', category: 'macro', isProtected: true },
      { scientificName: 'Chromis notata', commonEn: 'Pearl-spot chromis', commonKo: '제주 자리돔 떼', category: 'fish' },
      { scientificName: 'Chromodoris orientalis', commonEn: 'Nudibranch', commonKo: '갯민숭달팽이', category: 'macro' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green turtle', commonKo: '푸른바다거북', category: 'turtle', isProtected: true },
      { scientificName: 'Hapalochlaena lunulata', commonEn: 'Blue-ringed octopus', commonKo: '파란고리문어', category: 'cephalopod', isHazardous: true },
    ],
    resorts: [
      { id: 'res-seogwipo', name: '서귀포 문섬 다이브센터', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-seogwipo-dive', mapsQuery: '서귀포 스쿠버다이빙 문섬', lat: 33.238, lng: 126.564, priceFromUsd: 95, communityAvgUsd: 92, communityReviews: 58, specialties: ['보트 2탱크', '5mm/드라이 대여'] },
      { id: 'res-beomseom', name: '법환 범섬 스쿠바 리조트', agencyBadge: 'SSI Center', googlePlaceId: 'ChIJ-beomseom', mapsQuery: '법환포구 스쿠버다이빙 서귀포', lat: 33.236, lng: 126.515, priceFromUsd: 90, communityAvgUsd: 88, communityReviews: 34, specialties: ['프리다이빙 부이', '온수 샤워'] },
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
    mapX: 668,
    mapY: 148,
    lat: 26.2289,
    lng: 127.3025,
    tempRangeC: '21~29°C',
    bestMonths: '4~11월 (케라마) · 1~3월 (요나구니 해머헤드)',
    ecosystemKo: '케라마 블루 투명 산호초 + 석회암 지형 동굴·아치 생태계',
    ecosystemEn: 'Crystal-clear Kerama Blue barrier reefs and limestone swim-through topography',
    ecosystemTags: ['케라마 블루', '석회암 지형', '바다거북', '혹등고래 시즌'],
    sites: [
      { slug: 'zamami-reef', name: 'Zamami Reef', lat: 26.2289, lng: 127.3025, depthRange: '8~22m', current: 'calm', siteType: 'Coral Garden', highlights: ['Hawksbill Turtle', 'White Sand'] },
      { slug: 'manza-dream-hole', name: 'Manza Dream Hole', lat: 26.5041, lng: 127.8504, depthRange: '6~28m', current: 'calm', siteType: 'Vertical Swim-through', highlights: ['Light Beams', 'Cave Exit'] },
      { slug: 'yonaguni', name: 'Yonaguni Monument', lat: 24.4357, lng: 123.0124, depthRange: '12~26m', current: 'strong', siteType: 'Submerged Megalith', highlights: ['Hammerhead Season', 'Rock Terraces'] },
    ],
    species: [
      { scientificName: 'Eretmochelys imbricata', commonEn: 'Hawksbill turtle', commonKo: '매부리바다거북', category: 'turtle', isProtected: true },
      { scientificName: 'Sphyrna lewini', commonEn: 'Scalloped hammerhead', commonKo: '홍살귀상어(해머헤드)', category: 'shark', isProtected: true, seasonNote: '1~3월' },
      { scientificName: 'Amphiprion ocellaris', commonEn: 'Clown anemonefish', commonKo: '흰동가리', category: 'fish' },
      { scientificName: 'Heteroconger hassi', commonEn: 'Spotted garden eel', commonKo: '가든일', category: 'fish' },
    ],
    resorts: [
      { id: 'res-kerama', name: 'Kerama Blue Divers Naha', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-kerama-blue', mapsQuery: 'Kerama Diving Center Naha Okinawa', lat: 26.212, lng: 127.679, priceFromUsd: 115, communityAvgUsd: 110, communityReviews: 46, specialties: ['Day Boat', 'English/Korean'] },
    ],
  },
  {
    id: 'palau',
    nameKo: '팔라우',
    nameEn: 'Palau',
    countryCode: 'PW',
    countryKo: '팔라우',
    countryEn: 'Palau',
    continent: 'Oceania',
    mapX: 684,
    mapY: 184,
    lat: 7.1362,
    lng: 134.2211,
    tempRangeC: '28~30°C',
    bestMonths: '11~5월',
    ecosystemKo: '태평양 외해 수직 드롭오프 월 + 리프 훅 상어·대물 회유 통로',
    ecosystemEn: 'Pelagic Pacific drop-offs and reef-hook shark & barracuda channels',
    ecosystemTags: ['리프 훅', '상어 보호구역', '수직 월', '만타 채널'],
    sites: [
      { slug: 'blue-corner', name: 'Blue Corner', lat: 7.1362, lng: 134.2211, depthRange: '14~30m', current: 'strong', siteType: 'Pelagic Wall', highlights: ['Reef Hook', 'Grey Reef Sharks'] },
      { slug: 'german-channel', name: 'German Channel', lat: 7.1145, lng: 134.2591, depthRange: '12~26m', current: 'moderate', siteType: 'Manta Channel', highlights: ['Manta Cleaning Station', 'Eagle Rays'] },
      { slug: 'ulong-channel', name: 'Ulong Channel', lat: 7.2899, lng: 134.2504, depthRange: '10~22m', current: 'drift', siteType: 'High-Speed Drift', highlights: ['Lettuce Coral', 'Sharks'] },
    ],
    species: [
      { scientificName: 'Carcharhinus amblyrhynchos', commonEn: 'Grey reef shark', commonKo: '그레이 리프 샤크', category: 'shark', isProtected: true },
      { scientificName: 'Cheilinus undulatus', commonEn: 'Napoleon wrasse', commonKo: '나폴레옹 피쉬', category: 'fish', isProtected: true },
      { scientificName: 'Mobula alfredi', commonEn: 'Reef manta ray', commonKo: '산호초 만타가오리', category: 'ray', isProtected: true },
      { scientificName: 'Aetobatus ocellatus', commonEn: 'Spotted eagle ray', commonKo: '점박이 이글레이', category: 'ray', isProtected: true },
    ],
    resorts: [
      { id: 'res-sams-palau', name: "Sam's Tours Palau", agencyBadge: 'PADI 5★ IDC', googlePlaceId: 'ChIJ-sams-palau', mapsQuery: "Sam's Tours Palau Koror", lat: 7.334, lng: 134.455, priceFromUsd: 165, communityAvgUsd: 160, communityReviews: 63, specialties: ['Free Nitrox', 'Reef Hook'] },
      { id: 'res-fishnfins', name: "Fish 'n Fins Palau", agencyBadge: 'SSI / PADI', googlePlaceId: 'ChIJ-fishnfins', mapsQuery: "Fish 'n Fins Palau Koror", lat: 7.338, lng: 134.462, priceFromUsd: 160, communityAvgUsd: 158, communityReviews: 51, specialties: ['Ocean Hunter Liveaboard'] },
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
    mapX: 656,
    mapY: 180,
    lat: 9.9244,
    lng: 123.3426,
    tempRangeC: '27~30°C',
    bestMonths: '11~5월 (연중 가능)',
    ecosystemKo: '정어리 떼 베이트볼 + 발리카삭 수직 산호벽 + 말라파스쿠아 환도상어',
    ecosystemEn: 'Sardine baitball shoals, Balicasag coral walls & Malapascua thresher sharks',
    ecosystemTags: ['정어리 떼', '환도상어', '발리카삭 월', '마크로 천국'],
    sites: [
      { slug: 'pescador', name: 'Pescador Island', lat: 9.9244, lng: 123.3426, depthRange: '8~30m', current: 'moderate', siteType: 'Cathedral Wall', highlights: ['Sardine Run', 'Frogfish'] },
      { slug: 'balicasag', name: 'Balicasag Black Forest', lat: 9.5182, lng: 123.6838, depthRange: '10~28m', current: 'moderate', siteType: 'Marine Sanctuary', highlights: ['Jackfish Tornado', 'Turtles'] },
      { slug: 'kimud-shoal', name: 'Kimud Shoal (Malapascua)', lat: 11.318, lng: 124.212, depthRange: '12~22m', current: 'moderate', siteType: 'Shark Shoal', highlights: ['Thresher Shark'] },
    ],
    species: [
      { scientificName: 'Sardinella longiceps', commonEn: 'Sardine baitball', commonKo: '정어리 떼(사딘런)', category: 'fish' },
      { scientificName: 'Alopias pelagicus', commonEn: 'Pelagic thresher shark', commonKo: '환도상어(트레셔 샤크)', category: 'shark', isProtected: true },
      { scientificName: 'Caranx sexfasciatus', commonEn: 'Bigeye trevally', commonKo: '잭피쉬 토네이도', category: 'fish' },
      { scientificName: 'Antennarius maculatus', commonEn: 'Warty frogfish', commonKo: '프로그피쉬', category: 'macro' },
    ],
    resorts: [
      { id: 'res-savedra', name: 'Savedra Dive Center Moalboal', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-savedra', mapsQuery: 'Savedra Dive Center Moalboal Cebu', lat: 9.949, lng: 123.366, priceFromUsd: 65, communityAvgUsd: 62, communityReviews: 74, specialties: ['House Sardine Reef'] },
      { id: 'res-bohol-divers', name: 'Bohol Divers Club Panglao', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-bohol-divers', mapsQuery: 'Bohol Divers Club Alona Beach Panglao', lat: 9.548, lng: 123.773, priceFromUsd: 75, communityAvgUsd: 72, communityReviews: 48, specialties: ['Balicasag Permit'] },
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
    mapX: 646,
    mapY: 192,
    lat: 4.1149,
    lng: 118.6288,
    tempRangeC: '28~30°C',
    bestMonths: '4~12월',
    ecosystemKo: '수심 600m 외해 화산 해산(Seamount) — 바라쿠다·거북 밀집 보호구역',
    ecosystemEn: 'Oceanic volcanic seamount rising 600m from the Celebes Sea floor',
    ecosystemTags: ['바라쿠다 토네이도', '거북 천국', '머크 다이빙(마불)', '퍼밋 보호구역'],
    sites: [
      { slug: 'barracuda-point', name: 'Barracuda Point', lat: 4.1149, lng: 118.6288, depthRange: '12~30m', current: 'strong', siteType: 'Pelagic Drift', highlights: ['Chevron Barracuda Wall', 'Bumphead Parrotfish'] },
      { slug: 'south-point', name: 'South Point', lat: 4.1088, lng: 118.6261, depthRange: '14~30m', current: 'moderate', siteType: 'Drop-off Wall', highlights: ['Hammerhead Deep', 'Turtles'] },
    ],
    species: [
      { scientificName: 'Sphyraena qenie', commonEn: 'Chevron barracuda', commonKo: '바라쿠다 토네이도', category: 'fish' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green turtle', commonKo: '푸른바다거북', category: 'turtle', isProtected: true },
      { scientificName: 'Bolbometopon muricatum', commonEn: 'Bumphead parrotfish', commonKo: '범프헤드 패럿피쉬', category: 'fish', isProtected: true },
      { scientificName: 'Triaenodon obesus', commonEn: 'Whitetip reef shark', commonKo: '화이트팁 리프 샤크', category: 'shark' },
    ],
    resorts: [
      { id: 'res-scuba-junkie', name: 'Scuba Junkie Mabul', agencyBadge: 'PADI 5★ Eco', googlePlaceId: 'ChIJ-scuba-junkie', mapsQuery: 'Scuba Junkie Mabul Sipadan', lat: 4.244, lng: 118.63, priceFromUsd: 135, communityAvgUsd: 130, communityReviews: 88, specialties: ['Sipadan Permit', 'Turtle Hatchery'] },
    ],
  },
  {
    id: 'maldives',
    nameKo: '몰디브 아톨',
    nameEn: 'Maldives Atolls',
    countryCode: 'MV',
    countryKo: '몰디브',
    countryEn: 'Maldives',
    continent: 'Asia',
    mapX: 548,
    mapY: 194,
    lat: 4.1755,
    lng: 73.5093,
    tempRangeC: '27~30°C',
    bestMonths: '1~4월 (아리 아톨) · 6~11월 (하니파루 만타)',
    ecosystemKo: '산호 환초(Atoll) 틸라·칸두 채널 + 계절풍 플랑크톤 대물 회유',
    ecosystemEn: 'Coral atoll thilas, kandu channels & monsoon plankton megafauna',
    ecosystemTags: ['고래상어', '만타 피딩', '칸두 채널', '리브어보드'],
    sites: [
      { slug: 'maaya-thila', name: 'Maaya Thila', lat: 4.0725, lng: 72.8781, depthRange: '8~28m', current: 'moderate', siteType: 'Pinnacle (Thila)', highlights: ['Night Whitetip Sharks', 'Trevally'] },
      { slug: 'hanifaru-bay', name: 'Hanifaru Bay', lat: 5.1722, lng: 73.1449, depthRange: '0~15m', current: 'calm', siteType: 'UNESCO Biosphere', highlights: ['Cyclone Feeding Mantas'] },
    ],
    species: [
      { scientificName: 'Rhincodon typus', commonEn: 'Whale shark', commonKo: '고래상어 (Bubu!)', category: 'shark', isProtected: true },
      { scientificName: 'Mobula alfredi', commonEn: 'Reef manta ray', commonKo: '산호초 만타가오리', category: 'ray', isProtected: true },
      { scientificName: 'Nebrius ferrugineus', commonEn: 'Tawny nurse shark', commonKo: '너스 샤크', category: 'shark', isProtected: true },
      { scientificName: 'Plectorhinchus vittatus', commonEn: 'Oriental sweetlips', commonKo: '오리엔탈 스위트립스', category: 'fish' },
    ],
    resorts: [
      { id: 'res-eurodivers-mv', name: 'Euro-Divers Maldives', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-eurodivers-mv', mapsQuery: 'Euro-Divers Maldives', lat: 4.21, lng: 73.54, priceFromUsd: 145, communityAvgUsd: 140, communityReviews: 52, specialties: ['Free Nitrox', 'House Reef'] },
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
    mapX: 464,
    mapY: 148,
    lat: 28.5091,
    lng: 34.5136,
    tempRangeC: '22~29°C',
    bestMonths: '4~6월 · 9~11월',
    ecosystemKo: '고염도 사막 해안 산호정원 + 시야 30m+ 2차대전 난파선',
    ecosystemEn: 'High-salinity desert coral gardens, iconic wrecks & crystal visibility',
    ecosystemTags: ['블루홀 다합', 'SS 시슬곰 난파선', '초고시야 30m+', '프리다이빙 성지'],
    sites: [
      { slug: 'ras-mohammed', name: 'Shark & Yolanda Reef', lat: 27.7219, lng: 34.2602, depthRange: '10~30m', current: 'drift', siteType: 'Drop-off & Cargo', highlights: ['Anthias Clouds', 'Summer Schools'] },
      { slug: 'thistlegorm', name: 'SS Thistlegorm', lat: 27.8142, lng: 33.9203, depthRange: '16~30m', current: 'moderate', siteType: 'WWII Wreck', highlights: ['Motorcycles & Trucks', 'Giant Moray'] },
      { slug: 'dahab-bluehole', name: 'Dahab Blue Hole', lat: 28.5723, lng: 34.5371, depthRange: '0~30m', current: 'calm', siteType: 'Sinkhole Reef', highlights: ['Freedive Mecca', 'Bells to Blue Hole'] },
    ],
    species: [
      { scientificName: 'Carcharhinus longimanus', commonEn: 'Oceanic whitetip shark', commonKo: '장완흉상어(롱기마누스)', category: 'shark', isProtected: true, isHazardous: true },
      { scientificName: 'Pterois miles', commonEn: 'Red Sea lionfish', commonKo: '라이언피쉬', category: 'fish', isHazardous: true },
      { scientificName: 'Taeniura lymma', commonEn: 'Blue-spotted ribbontail ray', commonKo: '블루스팟 가오리', category: 'ray' },
      { scientificName: 'Gymnothorax javanicus', commonEn: 'Giant moray', commonKo: '자이언트 곰치', category: 'fish' },
    ],
    resorts: [
      { id: 'res-camel-sharm', name: 'Camel Dive Club Sharm El Sheikh', agencyBadge: 'PADI 5★ CDC', googlePlaceId: 'ChIJ-camel-sharm', mapsQuery: 'Camel Dive Club Sharm El Sheikh', lat: 27.915, lng: 34.329, priceFromUsd: 78, communityAvgUsd: 75, communityReviews: 94, specialties: ['Thistlegorm Day Trip', 'Nitrox'] },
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
    mapX: 706,
    mapY: 248,
    lat: -16.9203,
    lng: 145.771,
    tempRangeC: '23~29°C',
    bestMonths: '6~11월 (밍크고래 6~7월)',
    ecosystemKo: '세계 최대 산호초 지대 — 리본 리프·난파선·드워프 밍크고래 회유',
    ecosystemEn: "World's largest coral reef system with Ribbon Reefs & Dwarf Minke Whales",
    ecosystemTags: ['세계 최대 산호초', '밍크고래', '포테이토 코드', 'SS 용갈라'],
    sites: [
      { slug: 'cod-hole', name: 'Cod Hole (Ribbon Reef #10)', lat: -14.6667, lng: 145.65, depthRange: '8~24m', current: 'calm', siteType: 'Outer Barrier Reef', highlights: ['Giant Potato Cod', 'Healthy Coral'] },
      { slug: 'ss-yongala', name: 'SS Yongala Wreck', lat: -19.3072, lng: 147.6228, depthRange: '14~28m', current: 'strong', siteType: 'Historic Wreck', highlights: ['Sea Snakes', 'Bull Sharks', 'Giant Rays'] },
    ],
    species: [
      { scientificName: 'Epinephelus tukula', commonEn: 'Potato cod', commonKo: '포테이토 코드(대형 그루퍼)', category: 'fish', isProtected: true },
      { scientificName: 'Balaenoptera acutorostrata', commonEn: 'Dwarf minke whale', commonKo: '드워프 밍크고래', category: 'mammal', isProtected: true, seasonNote: '6~7월' },
      { scientificName: 'Aipysurus laevis', commonEn: 'Olive sea snake', commonKo: '올리브 바다뱀', category: 'fish', isHazardous: true },
    ],
    resorts: [
      { id: 'res-mike-ball', name: 'Mike Ball Dive Expeditions', agencyBadge: 'Liveaboard', googlePlaceId: 'ChIJ-mike-ball', mapsQuery: 'Mike Ball Dive Expeditions Cairns', lat: -16.925, lng: 145.778, priceFromUsd: 260, communityAvgUsd: 255, communityReviews: 68, specialties: ['Cod Hole', 'Osprey Reef'] },
    ],
  },
  {
    id: 'cozumel-cenotes',
    nameKo: '멕시코 코수멜 & 세노테',
    nameEn: 'Cozumel & Cenotes',
    countryCode: 'MX',
    countryKo: '멕시코',
    countryEn: 'Mexico',
    continent: 'Americas',
    mapX: 196,
    mapY: 164,
    lat: 20.423,
    lng: -86.9223,
    tempRangeC: '25~29°C',
    bestMonths: '12~6월',
    ecosystemKo: '카리브해 초투명 드리프트 리프 + 유카탄 담수 석회동굴 세노테(할로클라인)',
    ecosystemEn: 'Caribbean drift walls paired with freshwater limestone Cenote caverns',
    ecosystemTags: ['세노테 빛내림', '할로클라인', '카리브 드리프트', '시야 50m+'],
    sites: [
      { slug: 'palancar', name: 'Palancar Gardens', lat: 20.3435, lng: -87.0241, depthRange: '10~28m', current: 'drift', siteType: 'Caribbean Wall', highlights: ['Coral Canyons', 'Splendid Toadfish'] },
      { slug: 'dos-ojos', name: 'Cenote Dos Ojos', lat: 20.3247, lng: -87.3911, depthRange: '4~10m', current: 'calm', siteType: 'Freshwater Cavern', highlights: ['Laser Sunbeams', 'Stalactites'] },
    ],
    species: [
      { scientificName: 'Sanopus splendidus', commonEn: 'Splendid toadfish', commonKo: '코수멜 스플렌디드 토드피쉬', category: 'fish', isProtected: true },
      { scientificName: 'Aetobatus narinari', commonEn: 'Spotted eagle ray', commonKo: '이글레이', category: 'ray', isProtected: true },
      { scientificName: 'Ginglymostoma cirratum', commonEn: 'Nurse shark', commonKo: '너스 샤크', category: 'shark' },
    ],
    resorts: [
      { id: 'res-dressel-coz', name: 'Dressel Divers Cozumel', agencyBadge: 'PADI 5★ CDC', googlePlaceId: 'ChIJ-dressel-coz', mapsQuery: 'Dressel Divers Cozumel Mexico', lat: 20.436, lng: -86.992, priceFromUsd: 95, communityAvgUsd: 92, communityReviews: 81, specialties: ['Free Nitrox', 'Cenote Day Trip'] },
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
    mapX: 186,
    mapY: 206,
    lat: -0.7433,
    lng: -90.3125,
    tempRangeC: '18~25°C',
    bestMonths: '6~11월 (고래상어) · 12~5월 (만타·따뜻한 수온)',
    ecosystemKo: '훔볼트 한류·크롬웰 해류 교차 — 지구 최강의 대물(해머헤드·고래상어) 성지',
    ecosystemEn: 'Confluence of Humboldt & Cromwell currents — ultimate pelagic shark sanctuary',
    ecosystemTags: ['해머헤드 월', '임신 고래상어', '바다 이구아나', '상급자 버킷리스트'],
    sites: [
      { slug: 'darwin-arch', name: 'Darwin Island (Pillars of Evolution)', lat: 1.6786, lng: -91.9925, depthRange: '12~30m', current: 'strong', siteType: 'Oceanic Sanctuary', highlights: ['Whale Sharks', 'Hammerhead Walls'] },
      { slug: 'gordon-rocks', name: 'Gordon Rocks', lat: -0.5675, lng: -90.1419, depthRange: '14~28m', current: 'strong', siteType: 'Submerged Crater', highlights: ['Hammerhead Schools', 'Sea Lions'] },
    ],
    species: [
      { scientificName: 'Sphyrna lewini', commonEn: 'Scalloped hammerhead school', commonKo: '해머헤드 샤크 무리', category: 'shark', isProtected: true },
      { scientificName: 'Rhincodon typus', commonEn: 'Whale shark', commonKo: '고래상어', category: 'shark', isProtected: true, seasonNote: '6~11월' },
      { scientificName: 'Amblyrhynchus cristatus', commonEn: 'Marine iguana', commonKo: '갈라파고스 바다 이구아나', category: 'macro', isProtected: true },
      { scientificName: 'Zalophus wollebaeki', commonEn: 'Galápagos sea lion', commonKo: '갈라파고스 바다사자', category: 'mammal', isProtected: true },
    ],
    resorts: [
      { id: 'res-galapagos-sky', name: 'Galápagos Sky Liveaboard', agencyBadge: 'Luxury Liveaboard', googlePlaceId: 'ChIJ-galapagos-sky', mapsQuery: 'Galapagos Sky Dive Liveaboard San Cristobal', lat: -0.902, lng: -89.61, priceFromUsd: 680, communityAvgUsd: 660, communityReviews: 45, specialties: ['Darwin & Wolf', 'Nitrox Included'] },
    ],
  },
];

export function findRegionForSiteOrName(regionOrSite: string): WorldDiveRegion | undefined {
  const q = regionOrSite.trim().toLowerCase();
  if (!q) return undefined;
  return WORLD_DIVE_REGIONS.find(
    (r) =>
      r.id === q ||
      r.nameEn.toLowerCase().includes(q) ||
      r.nameKo.toLowerCase().includes(q) ||
      r.countryEn.toLowerCase().includes(q) ||
      r.countryKo.toLowerCase().includes(q) ||
      r.sites.some((s) => s.name.toLowerCase().includes(q)),
  );
}

/**
 * Computes private diver air-consumption efficiency (SAC / RMV in L/min) — informational only (P3).
 */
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

/**
 * Informational Nitrox Maximum Operating Depth (MOD at PO2 1.4 ATA) — reference only, never replaces dive computer.
 */
export function computeNitroxModM(o2Pct: number, po2Limit = 1.4): number | null {
  if (o2Pct < 21 || o2Pct > 40) return null;
  const fo2 = o2Pct / 100;
  return Number(((po2Limit / fo2 - 1) * 10).toFixed(1));
}
