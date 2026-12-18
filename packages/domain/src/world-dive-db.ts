import { EXTRA_WORLD_DIVE_REGIONS } from './world-dive-db-extra';
import { SEA_INDIAN_REDSEA_AFRICA_REGIONS } from './world-dive-db-sea-io';
import { OSM_PUBLIC_DIVE_SUPPLEMENT } from './world-osm-supplement';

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
  /** Island or sub-area grouping (e.g., 문섬 · 범섬 · 섶섬 · 형제섬 · 마라도 · 우도 · 비양도) */
  subZone?: string;
  /** PADI / SSI / SDI-TDI / AIDA recommended level */
  agencyLevel?: string;
  /** Whether primarily or famously visited by liveaboards */
  isLiveaboardSite?: boolean;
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
  provinceKo?: string;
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

const CORE_KOREA_EAST_ASIA_REGIONS: WorldDiveRegion[] = [
  // ==================== SOUTH KOREA — JEJU ISLAND (4 GRANULAR REGIONS · 46 SITES · 28 RESORTS) ====================
  {
    id: 'jeju',
    nameKo: '제주 서귀포 (문섬 · 범섬 · 섶섬)',
    nameEn: 'Jeju Seogwipo (Munseom · Beomseom · Seopseom)',
    provinceKo: '제주특별자치도 서귀포',
    countryCode: 'KR',
    countryKo: '대한민국',
    countryEn: 'South Korea',
    continent: 'Asia',
    lat: 33.2269,
    lng: 126.5653,
    defaultZoom: 12,
    tempRangeC: '15~27°C (가을 수온·시야 최절정)',
    bestMonths: '연중 (8~12월 난류 시야 20m+ 황금기)',
    ecosystemKo: '천연기념물 제421호 — 쿠로시오 난류가 빚어낸 세계 최대 규모의 분홍·자주 큰수지맨드라미 연산호 수직 암벽',
    ecosystemEn: 'UNESCO biosphere volcanic islands draped in the world densest pink Dendronephthya soft coral forests',
    ecosystemTags: ['문섬·범섬·섶섬 섬별 포인트', '세계적 연산호 군락', '주상절리 해식동굴', '스쿠버 & 프리다이빙 성지'],
    sites: [
      // --- 문섬 (Munseom) 6포인트 ---
      { slug: 'munseom-saekkiseom', subZone: '문섬', name: '문섬 새끼섬 (북서 암반 & 연산호 정원)', lat: 33.2281, lng: 126.5642, depthRange: '5~24m', current: 'calm', siteType: 'Island Reef & Soft Coral', agencyLevel: 'Open Water · Freedive', highlights: ['섬 상륙 비치/보트 겸용', '분홍 연산호', '자리돔·흰동가리'] },
      { slug: 'munseom', subZone: '문섬', name: '문섬 한개창 (수직 연산호 대절벽)', lat: 33.2269, lng: 126.5653, depthRange: '10~35m', current: 'moderate', siteType: 'Vertical Soft Coral Wall', agencyLevel: 'Open Water+ / AOW', highlights: ['제주 대표 분홍·노랑 큰수지맨드라미 숲', '초대형 해송'] },
      { slug: 'munseom-nambyeok', subZone: '문섬', name: '문섬 본섬 남벽 (외해 직벽)', lat: 33.2248, lng: 126.5661, depthRange: '15~42m', current: 'strong', siteType: 'Deep Basalt Drop-off', agencyLevel: 'AOW / Tech', highlights: ['40m 수직 절벽', '다금바리·방어 떼', '대형 백송·해송'] },
      { slug: 'munseom-dongnamkoji', subZone: '문섬', name: '문섬 동남코지 (드리프트 코너)', lat: 33.2255, lng: 126.5685, depthRange: '12~32m', current: 'drift', siteType: 'Current Corner Wall', agencyLevel: 'AOW · Drift', highlights: ['조류 타는 부시리·잿방어 군무', '줄도화돔 구름'] },
      { slug: 'munseom-jageumanchang', subZone: '문섬', name: '문섬 자그만창 (마크로 협곡)', lat: 33.2274, lng: 126.5675, depthRange: '8~26m', current: 'calm', siteType: 'Sheltered Cove Wall', agencyLevel: 'Open Water', highlights: ['갯민숭달팽이 30+종', '해마·씬벵이(프로그피쉬)'] },
      { slug: 'munseom-seokoji', subZone: '문섬', name: '문섬 서코지 (부채산호 슬로프)', lat: 33.2268, lng: 126.5628, depthRange: '10~28m', current: 'moderate', siteType: 'Gorgonian Reef', agencyLevel: 'Open Water+', highlights: ['대형 부채산호', '푸른바다거북 휴식처'] },

      // --- 범섬 (Beomseom) 5포인트 ---
      { slug: 'beomseom', subZone: '범섬', name: '범섬 본섬 남코지 & 해식동굴(콧구멍)', lat: 33.2175, lng: 126.5162, depthRange: '12~36m', current: 'moderate', siteType: 'Columnar Joint Cavern & Wall', agencyLevel: 'AOW 권장', highlights: ['웅장한 주상절리 수중 해식동굴', '감태 숲과 연산호'] },
      { slug: 'beomseom-saekkiseom', subZone: '범섬', name: '범섬 새끼섬 (동코지 암반)', lat: 33.2195, lng: 126.5185, depthRange: '6~24m', current: 'calm', siteType: 'Protected Island Slope', agencyLevel: 'Open Water · Freedive', highlights: ['초중급·프리다이빙 명소', '문어·갑오징어'] },
      { slug: 'beomseom-gichabawi', subZone: '범섬', name: '범섬 기차바위 (수중 능선)', lat: 33.2165, lng: 126.5138, depthRange: '14~32m', current: 'strong', siteType: 'Submerged Basalt Ridge', agencyLevel: 'AOW', highlights: ['기차처럼 이어진 수중 암반', '방어·돌돔 대군'] },
      { slug: 'beomseom-anemone', subZone: '범섬', name: '범섬 말미잘밭 (흰동가리 정원)', lat: 33.2188, lng: 126.5172, depthRange: '7~18m', current: 'calm', siteType: 'Anemone Plateau', agencyLevel: 'Open Water', highlights: ['끝없는 말미잘 카펫과 파랑돔·흰동가리'] },
      { slug: 'beomseom-angyeongbawi', subZone: '범섬', name: '범섬 안경바위 & 큰엉 아치', lat: 33.2181, lng: 126.5148, depthRange: '10~28m', current: 'moderate', siteType: 'Twin Arch Topography', agencyLevel: 'Open Water+', highlights: ['쌍둥이 수중 바위창 빛내림', '닭새우(크레이피쉬)'] },

      // --- 섶섬 (Seopseom) 5포인트 ---
      { slug: 'seopseom', subZone: '섶섬', name: '섶섬 작은한개창 (연산호 & 마크로 성지)', lat: 33.2298, lng: 126.6012, depthRange: '6~24m', current: 'calm', siteType: 'Soft Coral Cove', agencyLevel: 'Open Water', highlights: ['보목항 5분 잔잔한 만', '희귀 누디브랜치·씬벵이'] },
      { slug: 'seopseom-keunhangaechang', subZone: '섶섬', name: '섶섬 큰한개창 (볼더 직벽)', lat: 33.2285, lng: 126.6028, depthRange: '10~30m', current: 'moderate', siteType: 'Boulder Wall', agencyLevel: 'Open Water+', highlights: ['거대 현무암 슬로프와 노란 연산호 군락'] },
      { slug: 'seopseom-dongmo', subZone: '섶섬', name: '섶섬 동모 (동쪽 곶 외해)', lat: 33.2292, lng: 126.6052, depthRange: '14~32m', current: 'strong', siteType: 'Pelagic Point', agencyLevel: 'AOW', highlights: ['잿방어·벤자리 어군', '대형 부채산호'] },
      { slug: 'seopseom-jaridomyeo', subZone: '섶섬', name: '섶섬 자리돔여 (수중 봉우리)', lat: 33.2278, lng: 126.5995, depthRange: '10~26m', current: 'moderate', siteType: 'Submerged Pinnacle', agencyLevel: 'Open Water+', highlights: ['수만 마리 자리돔·줄도화돔 군무'] },
      { slug: 'seopseom-biseokgeori', subZone: '섶섬', name: '섶섬 비석거리 (북서 암반 정원)', lat: 33.2311, lng: 126.5998, depthRange: '6~20m', current: 'calm', siteType: 'Rocky Kelp & Coral Reef', agencyLevel: 'Open Water', highlights: ['봄철 갑오징어 산란', '야간 다이빙 인기'] },

      // --- 서귀포 연안 & 어초 2포인트 ---
      { slug: 'oedolgae-hwanguji', subZone: '서귀포 연안', name: '외돌개 & 황우지 주상절리 월', lat: 33.2392, lng: 126.5462, depthRange: '5~22m', current: 'calm', siteType: 'Coastal Basalt Cliff', agencyLevel: 'Open Water · Freedive', highlights: ['프리다이빙 및 해안 절벽 지형'] },
      { slug: 'seogwipo-artificial-reef', subZone: '서귀포 연안', name: '서귀포 삼매봉 외해 대형 인공어초', lat: 33.2315, lng: 126.5415, depthRange: '20~32m', current: 'moderate', siteType: 'Steel Artificial Reef', agencyLevel: 'AOW', highlights: ['연산호로 뒤덮인 강재 어초', '돌돔·혹돔'] },
    ],
    species: [
      { scientificName: 'Dendronephthya gigantea', commonEn: 'Giant pink soft coral', commonKo: '큰수지맨드라미(제주 연산호)', category: 'macro', iconKey: 'coral', isProtected: true },
      { scientificName: 'Chromis notata', commonEn: 'Pearl-spot chromis', commonKo: '제주 자리돔 떼', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Chromodoris orientalis', commonEn: 'Oriental nudibranch', commonKo: '동양갯민숭달팽이', category: 'macro', iconKey: 'nudibranch' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green sea turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Antennarius striatus', commonEn: 'Striated frogfish', commonKo: '제주 씬벵이(프로그피쉬)', category: 'macro', iconKey: 'frogfish' },
      { scientificName: 'Hapalochlaena lunulata', commonEn: 'Blue-ringed octopus', commonKo: '파란고리문어(촉수 주의)', category: 'cephalopod', iconKey: 'octopus', isHazardous: true },
    ],
    resorts: [
      { id: 'res-seogwipo', name: '서귀포 다이브센터 (서귀포항 문섬 보트)', agencyBadge: 'PADI 5★ IDC', googlePlaceId: 'ChIJ-seogwipo', mapsQuery: '서귀포항 문섬 스쿠버다이빙 센터', lat: 33.2382, lng: 126.5642, priceFromUsd: 95, communityAvgUsd: 92, communityReviews: 158, specialties: ['문섬 보트 5분', '나이트록스'] },
      { id: 'res-jj-bluesea', name: '블루씨 스쿠버 리조트 서귀포', agencyBadge: 'PADI 5★ · TDI', googlePlaceId: 'ChIJ-jj-bluesea', mapsQuery: '서귀포 스쿠버다이빙 리조트 동홍동', lat: 33.2415, lng: 126.5695, priceFromUsd: 95, communityAvgUsd: 90, communityReviews: 132, specialties: ['문섬·섶섬 보트', '테크니컬 지원'] },
      { id: 'res-jj-marinedive', name: '제주 마린다이브 & 오션트리 (서귀포)', agencyBadge: 'SSI Diamond', googlePlaceId: 'ChIJ-jj-oceantree', mapsQuery: '서귀포 오션트리 스쿠버다이빙', lat: 33.2395, lng: 126.5615, priceFromUsd: 92, communityAvgUsd: 88, communityReviews: 145, specialties: ['수중사진 가이드', '온수 샤워·숙소'] },
      { id: 'res-beomseom', name: '법환 다이브리조트 (법환포구 범섬 출항)', agencyBadge: 'PADI · SSI Center', googlePlaceId: 'ChIJ-beomseom', mapsQuery: '법환포구 범섬 스쿠버다이빙 리조트 서귀포', lat: 33.2361, lng: 126.5152, priceFromUsd: 90, communityAvgUsd: 88, communityReviews: 164, specialties: ['범섬 전용선 5분', '프리다이빙 부이'] },
      { id: 'res-jj-beomisland', name: '범아일랜드 다이브 리조트 (법환)', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-jj-beomisland', mapsQuery: '범아일랜드 다이브리조트 서귀포 법환동', lat: 33.2368, lng: 126.5165, priceFromUsd: 92, communityAvgUsd: 90, communityReviews: 118, specialties: ['법환포구 바로 앞', '드라이슈트 대여'] },
      { id: 'res-jj-bomok', name: '보목 섶섬 스쿠버 리조트 (보목포구)', agencyBadge: 'PADI · CMAS', googlePlaceId: 'ChIJ-jj-bomok', mapsQuery: '보목포구 섶섬 스쿠버다이빙 서귀포', lat: 33.2395, lng: 126.5985, priceFromUsd: 90, communityAvgUsd: 86, communityReviews: 121, specialties: ['섶섬 5분 출항', '마크로 전문'] },
      { id: 'res-jj-bigblue2013', name: '빅블루2013 프리다이빙 & 스쿠버 (서귀포)', agencyBadge: 'AIDA · Molchanovs · PADI', googlePlaceId: 'ChIJ-jj-bigblue2013', mapsQuery: '빅블루2013 프리다이빙 서귀포', lat: 33.2372, lng: 126.5215, priceFromUsd: 78, communityAvgUsd: 75, communityReviews: 210, specialties: ['문섬·범섬 프리다이빙 딥라인 보트'] },
      { id: 'res-jj-divejeju', name: '다이브몬스터 & 제주스쿠버 (서귀포항)', agencyBadge: 'SDI · TDI · PADI', googlePlaceId: 'ChIJ-jj-divemonster', mapsQuery: '서귀포 다이브몬스터 스쿠버다이빙', lat: 33.2405, lng: 126.5655, priceFromUsd: 95, communityAvgUsd: 90, communityReviews: 129, specialties: ['섬 상륙 & 보트 3탱크', '장비 건조실'] },
      { id: 'res-jj-aqua', name: '제주 아쿠아스쿠버 & 해마다이빙 (보목·서귀포)', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-jj-aquascuba', mapsQuery: '서귀포 보목동 스쿠버다이빙 센터', lat: 33.2388, lng: 126.5925, priceFromUsd: 90, communityAvgUsd: 87, communityReviews: 97, specialties: ['소규모 펀다이빙', '초보 케어'] },
      { id: 'res-jj-freedivejeju', name: '제주 프리다이빙 센터 (법환 · 서귀포)', agencyBadge: 'AIDA · SSI Freedive', googlePlaceId: 'ChIJ-jj-fdjeju', mapsQuery: '서귀포 법환 프리다이빙 센터', lat: 33.2365, lng: 126.5142, priceFromUsd: 72, communityAvgUsd: 70, communityReviews: 154, specialties: ['해양 딥 트레이닝', '수중 촬영'] },
    ],
  },
  {
    id: 'jeju-marado-hyeongje',
    nameKo: '제주 서남부 (형제섬 · 마라도 · 가파도 · 사계)',
    nameEn: 'Southwest Jeju (Hyeongjeseom · Marado · Gapado · Sagye)',
    provinceKo: '서귀포 안덕(사계·화순) · 대정(모슬포)',
    countryCode: 'KR',
    countryKo: '대한민국',
    countryEn: 'South Korea',
    continent: 'Asia',
    lat: 33.1955,
    lng: 126.3145,
    defaultZoom: 11,
    tempRangeC: '15~26°C',
    bestMonths: '5~11월 (가을 대물 방어·부시리 최성기)',
    ecosystemKo: '대한민국 최남단 마라도·가파도 외해 조류와 산방산 앞 형제섬 수중 아치 — 대물 부시리·방어·다금바리 황금어장',
    ecosystemEn: 'Korea southernmost volcanic islets (Marado & Hyeongjeseom) swept by pelagic currents, arches & amberjacks',
    ecosystemTags: ['형제섬 수중 아치', '최남단 마라도 직벽', '대물 부시리·다금바리', '남방큰돌고래 해역'],
    sites: [
      // --- 형제섬 (Hyeongjeseom) 3포인트 ---
      { slug: 'hyeongjeseom-arch', subZone: '형제섬', name: '형제섬 본섬 수중 아치 & 해식동굴', lat: 33.2085, lng: 126.3155, depthRange: '8~28m', current: 'moderate', siteType: 'Volcanic Underwater Arch', agencyLevel: 'Open Water+', highlights: ['웅장한 현무암 수중 아치 터널 빛내림', '분홍 연산호'] },
      { slug: 'hyeongjeseom-saekki', subZone: '형제섬', name: '형제섬 작은섬(본섬 서벽) & 보트여', lat: 33.2072, lng: 126.3138, depthRange: '10~30m', current: 'moderate', siteType: 'Soft Coral Drop-off', agencyLevel: 'Open Water+', highlights: ['해송·부채산호 숲', '자리돔·돌돔 무리'] },
      { slug: 'hyeongjeseom-outer-yeo', subZone: '형제섬', name: '형제섬 외해 수중여 (삼각여)', lat: 33.2055, lng: 126.3175, depthRange: '15~35m', current: 'strong', siteType: 'Offshore Pinnacle', agencyLevel: 'AOW', highlights: ['1m급 대물 부시리·잿방어 토네이도'] },

      // --- 마라도 (Marado) 3포인트 ---
      { slug: 'marado-south-wall', subZone: '마라도', name: '마라도 최남단 남벽 (대한민국 끝 직벽)', lat: 33.1125, lng: 126.2675, depthRange: '15~40m', current: 'strong', siteType: 'Pelagic Sheer Basalt Wall', agencyLevel: 'AOW 50로그+', highlights: ['시야 25m+ 코발트 외해', '방어·삼치·까치상어 회유'] },
      { slug: 'marado-jarideok', subZone: '마라도', name: '마라도 자리덕 & 장시덕 해식절벽', lat: 33.1165, lng: 126.2645, depthRange: '10~30m', current: 'strong', siteType: 'Cavern & Overhang Cliff', agencyLevel: 'AOW', highlights: ['초대형 해식 오버행', '다금바리(자바리)·돌돔'] },
      { slug: 'marado-salledeok', subZone: '마라도', name: '마라도 살레덕 선착장 슬로프', lat: 33.1205, lng: 126.2688, depthRange: '8~25m', current: 'moderate', siteType: 'Stepped Basalt Terrace', agencyLevel: 'Open Water+', highlights: ['계단식 화산 테라스와 감태·해송'] },

      // --- 가파도 (Gapado) 1포인트 ---
      { slug: 'gapado-hwanggeumyeo', subZone: '가파도', name: '가파도 서쪽 외해 황금여', lat: 33.1685, lng: 126.2615, depthRange: '12~28m', current: 'strong', siteType: 'Current-Swept Reef', agencyLevel: 'AOW', highlights: ['강조류 대물 회유로', '보트 이동 중 남방큰돌고래 조우'] },

      // --- 사계 · 화순 (Sagye & Hwasun) 3포인트 ---
      { slug: 'sagye-yongmeori', subZone: '사계·화순', name: '용머리해안 사암 절벽 & 사계 리프', lat: 33.2315, lng: 126.3142, depthRange: '6~20m', current: 'calm', siteType: 'Layered Sandstone Reef', agencyLevel: 'Open Water', highlights: ['사계항 5분 독특한 수중 퇴적층 지형', '문어·해마'] },
      { slug: 'hwasun-artificial-reef', subZone: '사계·화순', name: '화순만 대형 어초 단지', lat: 33.2325, lng: 126.3355, depthRange: '16~28m', current: 'calm', siteType: 'Artificial Reef Cluster', agencyLevel: 'Open Water+', highlights: ['연산호가 만개한 사각 어초', '볼락·쥐치 떼'] },
      { slug: 'songaksan-cliff', subZone: '사계·화순', name: '송악산 주상절리 수중 절벽', lat: 33.1965, lng: 126.2925, depthRange: '8~26m', current: 'moderate', siteType: 'Volcanic Cliff', agencyLevel: 'Open Water+', highlights: ['화산 응회암 단애와 연산호'] },
    ],
    species: [
      { scientificName: 'Seriola lalandi', commonEn: 'Yellowtail Kingfish', commonKo: '마라도 대물 부시리·방어 떼', category: 'fish', iconKey: 'barracuda' },
      { scientificName: 'Epinephelus bruneus', commonEn: 'Longtooth grouper (Kelp bass)', commonKo: '제주 다금바리(자바리)', category: 'fish', iconKey: 'clownfish', isProtected: true },
      { scientificName: 'Tursiops aduncus', commonEn: 'Jeju Indo-Pacific bottlenose dolphin', commonKo: '제주 남방큰돌고래(수면 조우)', category: 'mammal', iconKey: 'whale', isProtected: true },
      { scientificName: 'Dendronephthya gigantea', commonEn: 'Jeju pink soft coral', commonKo: '형제섬 분홍 연산호', category: 'macro', iconKey: 'coral', isProtected: true },
    ],
    resorts: [
      { id: 'res-jj-sagye', name: '사계 스쿠버 다이브센터 (사계항 형제섬 출항)', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-jj-sagye', mapsQuery: '사계항 형제섬 스쿠버다이빙 서귀포 안덕면', lat: 33.2292, lng: 126.3085, priceFromUsd: 95, communityAvgUsd: 92, communityReviews: 114, specialties: ['형제섬 보트 5분', '마라도 원정'] },
      { id: 'res-jj-brotherdive', name: '형제섬 다이브리조트 & 산방산 스쿠버', agencyBadge: 'SSI · PADI', googlePlaceId: 'ChIJ-jj-brother', mapsQuery: '산방산 사계리 스쿠버다이빙 리조트', lat: 33.2312, lng: 126.3105, priceFromUsd: 92, communityAvgUsd: 88, communityReviews: 96, specialties: ['형제섬 아치', '수중사진'] },
      { id: 'res-jj-hwasun', name: '화순 마린 & 안덕 다이브센터 (화순항)', agencyBadge: 'PADI · SDI-TDI', googlePlaceId: 'ChIJ-jj-hwasun', mapsQuery: '화순항 스쿠버다이빙 서귀포 안덕면', lat: 33.2385, lng: 126.3335, priceFromUsd: 90, communityAvgUsd: 88, communityReviews: 108, specialties: ['화순 어초 & 형제섬', '쾌적한 항구'] },
      { id: 'res-jj-moseulpo', name: '모슬포 마라도 다이브 리조트 (운진항·모슬포항)', agencyBadge: 'PADI · CMAS', googlePlaceId: 'ChIJ-jj-moseulpo', mapsQuery: '대정읍 모슬포 스쿠버다이빙 마라도', lat: 33.2185, lng: 126.2515, priceFromUsd: 110, communityAvgUsd: 105, communityReviews: 88, specialties: ['마라도·가파도 전문 전용선'] },
      { id: 'res-jj-pacific-sw', name: '제주 남서부 딥블루 스쿠버 (대정)', agencyBadge: 'SDI · TDI', googlePlaceId: 'ChIJ-jj-daejeong', mapsQuery: '제주 대정읍 스쿠버다이빙 센터', lat: 33.2045, lng: 126.2655, priceFromUsd: 98, communityAvgUsd: 95, communityReviews: 74, specialties: ['상급 조류·드리프트'] },
      { id: 'res-jj-sagye-free', name: '사계 블루 프리다이빙 라운지', agencyBadge: 'AIDA · SSI Freedive', googlePlaceId: 'ChIJ-jj-sagyefree', mapsQuery: '제주 사계 프리다이빙 안덕면', lat: 33.2285, lng: 126.3065, priceFromUsd: 75, communityAvgUsd: 72, communityReviews: 92, specialties: ['형제섬 아치 프리다이빙'] },
    ],
  },
  {
    id: 'jeju-udo-seongsan',
    nameKo: '제주 동부 (우도 · 성산일출봉 · 표선)',
    nameEn: 'East Jeju (Udo Island · Seongsan Ilchulbong · Pyoseon)',
    provinceKo: '제주시 우도면 · 서귀포 성산읍',
    countryCode: 'KR',
    countryKo: '대한민국',
    countryEn: 'South Korea',
    continent: 'Asia',
    lat: 33.4925,
    lng: 126.9585,
    defaultZoom: 12,
    tempRangeC: '15~26°C',
    bestMonths: '5~11월',
    ecosystemKo: '유네스코 세계자연유산 성산일출봉 수성화산 절벽 + 산호사 백사장 우도 고래콧구멍 해식동굴·경산호',
    ecosystemEn: 'UNESCO Seongsan tuff-cone reefs & Udo Island rhodolith white-sand gardens and sea caves',
    ecosystemTags: ['우도 고래콧구멍 동굴', '주간명월 수중 반사광', '성산일출봉 화산벽', '홍조단괴 에메랄드 시야'],
    sites: [
      // --- 우도 (Udo Island) 5포인트 ---
      { slug: 'udo-whale-nostril', subZone: '우도', name: '우도 동안경굴 (고래콧구멍 수중 해식동굴)', lat: 33.4922, lng: 126.9685, depthRange: '5~22m', current: 'moderate', siteType: 'Basalt Sea Cavern', agencyLevel: 'Open Water+ · Freedive', highlights: ['검멀레 절벽 아래 거대 수중 동굴 빛내림'] },
      { slug: 'udo-juganmyeongwol', subZone: '우도', name: '우도 주간명월 & 후해석벽 직벽', lat: 33.4895, lng: 126.9698, depthRange: '10~32m', current: 'strong', siteType: 'Vertical Tuff Cliff', agencyLevel: 'AOW', highlights: ['우도 팔경 절벽 수직 드롭오프', '돌돔·벤자리 떼'] },
      { slug: 'udo-hagosudong', subZone: '우도', name: '우도 하고수동 & 산호해변(서빈백사) 리프', lat: 33.5135, lng: 126.9588, depthRange: '4~16m', current: 'calm', siteType: 'White Rhodolith Sand & Reef', agencyLevel: 'Open Water · Freedive', highlights: ['동남아 같은 하얀 홍조단괴 모래와 에메랄드 시야'] },
      { slug: 'udo-biyangdo-east', subZone: '우도', name: '우도 비양도(동부) 수중 암반 여', lat: 33.5015, lng: 126.9745, depthRange: '10~26m', current: 'strong', siteType: 'Offshore Lava Reef', agencyLevel: 'AOW', highlights: ['쿠로시오 지류 회유성 부시리·방어'] },
      { slug: 'udo-tolkani', subZone: '우도', name: '우도 톨칸이 볼더 & 감태 숲', lat: 33.4865, lng: 126.9545, depthRange: '6~22m', current: 'calm', siteType: 'Kelp & Soft Coral', agencyLevel: 'Open Water', highlights: ['황금빛 감태 해조림과 해마·쥐치'] },

      // --- 성산 · 섭지코지 (Seongsan) 3포인트 ---
      { slug: 'seongsan-ilchulbong-wall', subZone: '성산·섭지코지', name: '성산일출봉 외벽 & 등경돌 여', lat: 33.4585, lng: 126.9455, depthRange: '10~28m', current: 'moderate', siteType: 'UNESCO Volcanic Crater Reef', agencyLevel: 'Open Water+', highlights: ['수성화산 응회암 기암괴석', '소라·전복·문어'] },
      { slug: 'seongsan-gwangchigi', subZone: '성산·섭지코지', name: '광치기 용암 대지 & 비치 리프', lat: 33.4515, lng: 126.9245, depthRange: '4~16m', current: 'calm', siteType: 'Lava Shelf Shore Reef', agencyLevel: 'Open Water', highlights: ['초록 해초와 현무암 빌딩 지형'] },
      { slug: 'seopjikoji-seondol', subZone: '성산·섭지코지', name: '섭지코지 선돌바위 수중 절벽', lat: 33.4235, lng: 126.9325, depthRange: '8~24m', current: 'moderate', siteType: 'Red Scoria Pinnacle', agencyLevel: 'Open Water+', highlights: ['붉은 화산송이 암반과 연산호'] },

      // --- 표선 (Pyoseon) 1포인트 ---
      { slug: 'pyoseon-tawonyeo', subZone: '표선', name: '표선 외해 타원여 & 인공어초', lat: 33.3185, lng: 126.8495, depthRange: '12~26m', current: 'moderate', siteType: 'Offshore Reef', agencyLevel: 'Open Water+', highlights: ['푸른바다거북 출몰', '감성돔·다금바리'] },
    ],
    species: [
      { scientificName: 'Oplegnathus fasciatus', commonEn: 'Striped beakfish', commonKo: '우도 줄무늬 돌돔', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Parapristipoma trilineatum', commonEn: 'Chicken grunt school', commonKo: '벤자리 떼', category: 'fish', iconKey: 'barracuda' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green sea turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Hippocampus coronatus', commonEn: 'Crowned seahorse', commonKo: '왕관해마', category: 'macro', iconKey: 'seahorse' },
    ],
    resorts: [
      { id: 'res-jj-udo', name: '우도 스쿠버 다이브 리조트 (우도 천진·하우목동항)', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-jj-udodive', mapsQuery: '제주 우도 스쿠버다이빙 센터', lat: 33.5045, lng: 126.9455, priceFromUsd: 95, communityAvgUsd: 90, communityReviews: 118, specialties: ['우도 전 포인트 전용선', '하고수동 체험·펀'] },
      { id: 'res-jj-seongsan', name: '성산 다이브센터 (성산항 우도·일출봉 보트)', agencyBadge: 'PADI · SSI', googlePlaceId: 'ChIJ-jj-seongsan', mapsQuery: '성산일출봉 스쿠버다이빙 서귀포 성산읍', lat: 33.4685, lng: 126.9335, priceFromUsd: 92, communityAvgUsd: 88, communityReviews: 134, specialties: ['성산일출봉 & 우도 남벽 보트'] },
      { id: 'res-jj-ilchul', name: '일출 마린 스쿠버 리조트 (성산 오조·종달)', agencyBadge: 'CMAS · PADI', googlePlaceId: 'ChIJ-jj-ilchul', mapsQuery: '제주 성산읍 스쿠버 리조트', lat: 33.4755, lng: 126.9185, priceFromUsd: 90, communityAvgUsd: 85, communityReviews: 89, specialties: ['우도 두문포·검멀레 보트'] },
      { id: 'res-jj-pyoseon', name: '표선 해비치 다이브 센터', agencyBadge: 'PADI · SDI', googlePlaceId: 'ChIJ-jj-pyoseon', mapsQuery: '제주 표선 스쿠버다이빙 센터', lat: 33.3255, lng: 126.8395, priceFromUsd: 90, communityAvgUsd: 86, communityReviews: 76, specialties: ['표선 어초 & 백사장 교육'] },
      { id: 'res-jj-udofree', name: '우도 산호 프리다이빙 베이스', agencyBadge: 'AIDA · Molchanovs', googlePlaceId: 'ChIJ-jj-udofree', mapsQuery: '우도 프리다이빙 제주', lat: 33.5112, lng: 126.9555, priceFromUsd: 75, communityAvgUsd: 72, communityReviews: 142, specialties: ['하고수동·동안경굴 프리다이빙 촬영'] },
      { id: 'res-jj-sinyang', name: '섭지코지 신양 오션 다이브', agencyBadge: 'SSI Dive Center', googlePlaceId: 'ChIJ-jj-sinyang', mapsQuery: '성산 신양섭지해수욕장 스쿠버다이빙', lat: 33.4345, lng: 126.9245, priceFromUsd: 88, communityAvgUsd: 84, communityReviews: 82, specialties: ['신양만 초보 & 보트 다이빙'] },
    ],
  },
  {
    id: 'jeju-biyangdo-panpo',
    nameKo: '제주 북서·북부 (비양도 · 판포 · 한림 · 김녕 · 함덕)',
    nameEn: 'Northwest & North Jeju (Biyangdo · Panpo · Gimnyeong)',
    provinceKo: '제주시 한림(협재·판포) · 애월 · 조천(함덕) · 구좌(김녕)',
    countryCode: 'KR',
    countryKo: '대한민국',
    countryEn: 'South Korea',
    continent: 'Asia',
    lat: 33.4085,
    lng: 126.2285,
    defaultZoom: 10,
    tempRangeC: '15~26°C',
    bestMonths: '5~11월 (남풍 불 때 서귀포 대체 최상 해황!)',
    ecosystemKo: '협재 앞바다 천년의 화산섬 비양도 숨은 연산호 정원 + 에메랄드 천연 풀장 판포포구 & 김녕 용암 아치',
    ecosystemEn: 'Thousand-year volcanic islet Biyangdo coral walls, emerald Panpo Lagoon & Gimnyeong lava tubes',
    ecosystemTags: ['비양도 숨은 연산호벽', '판포포구 프리다이빙 성지', '남풍 시 완벽 피항지', '김녕·함덕 에메랄드 비치'],
    sites: [
      // --- 비양도 (Biyangdo Island) 3포인트 ---
      { slug: 'biyangdo-north-coral', subZone: '비양도', name: '비양도 북서 연산호 월 (분홍·백색 맨드라미)', lat: 33.4135, lng: 126.2245, depthRange: '10~28m', current: 'moderate', siteType: 'Volcanic Islet Soft Coral Wall', agencyLevel: 'Open Water+', highlights: ['서귀포 못지않은 비양도 비밀 연산호 군락', '해송'] },
      { slug: 'biyangdo-elephant-rock', subZone: '비양도', name: '비양도 코끼리바위 & 애기업은돌 여', lat: 33.4105, lng: 126.2315, depthRange: '8~24m', current: 'calm', siteType: 'Sculpted Lava Reef', agencyLevel: 'Open Water', highlights: ['기묘한 용암 수중 기둥과 자리돔·벵에돔'] },
      { slug: 'biyangdo-channel', subZone: '비양도', name: '협재~비양도 백사장 채널 (광어·가오리)', lat: 33.4015, lng: 126.2345, depthRange: '5~15m', current: 'moderate', siteType: 'White Shell-Sand Channel', agencyLevel: 'Open Water · Freedive', highlights: ['에메랄드빛 패사 바닥과 노랑가오리·문어'] },

      // --- 판포 · 한림 · 애월 (Panpo & Hallim) 3포인트 ---
      { slug: 'panpo-emerald-lagoon', subZone: '판포·한림', name: '판포포구 에메랄드 천연 라군 & 외벽', lat: 33.3655, lng: 126.1985, depthRange: '3~16m', current: 'calm', siteType: 'Protected Basalt Lagoon', agencyLevel: 'Open Water · Freedive', highlights: ['제주 프리다이빙·오픈워터 비치 1번지', '파랑돔·줄자돔'] },
      { slug: 'hyeopjae-geumneung-reef', subZone: '판포·한림', name: '금능 · 월령 선인장 해안 용암 리프', lat: 33.3825, lng: 126.2185, depthRange: '5~18m', current: 'calm', siteType: 'Coastal Lava Tubes', agencyLevel: 'Open Water', highlights: ['용암 크랙 터널과 갑오징어'] },
      { slug: 'aewol-gueom-wall', subZone: '판포·한림', name: '애월 한담 · 구엄 돌염전 암반 월', lat: 33.4785, lng: 126.3515, depthRange: '6~22m', current: 'calm', siteType: 'Stepped Basalt Reef', agencyLevel: 'Open Water', highlights: ['제주시 공항 25분 계단식 현무암 지형'] },

      // --- 김녕 · 함덕 · 제주시 (Gimnyeong & Hamdeok) 3포인트 ---
      { slug: 'gimnyeong-lava-arch', subZone: '김녕·함덕', name: '김녕 성세기 외해 용암 아치 & 풍차 어초', lat: 33.5595, lng: 126.7595, depthRange: '8~25m', current: 'moderate', siteType: 'Submerged Lava Tube Arch', agencyLevel: 'Open Water+', highlights: ['투명 코발트 시야 속 천연 용암 동굴 아치'] },
      { slug: 'hamdeok-seoubong', subZone: '김녕·함덕', name: '함덕 서우봉 북쪽 암반 & 백사장 리프', lat: 33.5465, lng: 126.6745, depthRange: '4~20m', current: 'calm', siteType: 'Turquoise Bay & Headland', agencyLevel: 'Open Water · Freedive', highlights: ['하얀 모래밭과 서우봉 절벽 경계 어군'] },
      { slug: 'jeju-topdong-yongduam', subZone: '김녕·함덕', name: '제주시 용두암 · 도두봉 인공어초 (공항 10분)', lat: 33.5125, lng: 126.4725, depthRange: '10~24m', current: 'calm', siteType: 'Harbor Reef & Night Site', agencyLevel: 'Open Water', highlights: ['도착 첫날/출국 전 즐기는 공항 10분 포인트'] },
    ],
    species: [
      { scientificName: 'Dendronephthya sp.', commonEn: 'Biyangdo soft coral', commonKo: '비양도 분홍·백색 연산호', category: 'macro', iconKey: 'coral', isProtected: true },
      { scientificName: 'Pomacentrus coelestis', commonEn: 'Neon damselfish', commonKo: '판포 파랑돔 무리', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Hemitrygon akajei', commonEn: 'Red stingray', commonKo: '비양도 노랑가오리', category: 'ray', iconKey: 'ray' },
      { scientificName: 'Octopus sinensis', commonEn: 'East Asian common octopus', commonKo: '제주 참문어', category: 'cephalopod', iconKey: 'octopus' },
    ],
    resorts: [
      { id: 'res-jj-biyang', name: '한림 비양도 스쿠버 리조트 (한림항 출항)', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-jj-biyang', mapsQuery: '제주 한림항 비양도 스쿠버다이빙', lat: 33.4145, lng: 126.2625, priceFromUsd: 92, communityAvgUsd: 88, communityReviews: 124, specialties: ['비양도 보트 5분', '남풍 날 정상 출항'] },
      { id: 'res-jj-panpo', name: '판포 다이브 & 프리다이빙 센터 (판포포구)', agencyBadge: 'PADI · AIDA · SSI', googlePlaceId: 'ChIJ-jj-panpo', mapsQuery: '판포포구 스쿠버 프리다이빙 제주 한경면', lat: 33.3652, lng: 126.1992, priceFromUsd: 78, communityAvgUsd: 75, communityReviews: 235, specialties: ['판포포구 바로 앞 온수샤워·장비대여'] },
      { id: 'res-jj-aewol', name: '애월 오션 다이브 리조트', agencyBadge: 'SSI Diamond', googlePlaceId: 'ChIJ-jj-aewol', mapsQuery: '제주 애월 스쿠버다이빙 리조트', lat: 33.4655, lng: 126.3225, priceFromUsd: 88, communityAvgUsd: 85, communityReviews: 112, specialties: ['공항 25분 픽업', '비치 & 보트'] },
      { id: 'res-jj-gimnyeong', name: '김녕 요트 & 다이브 센터 (김녕항)', agencyBadge: 'PADI · SDI', googlePlaceId: 'ChIJ-jj-gimnyeong', mapsQuery: '김녕해수욕장 스쿠버다이빙 제주 구좌읍', lat: 33.5575, lng: 126.7555, priceFromUsd: 92, communityAvgUsd: 88, communityReviews: 109, specialties: ['김녕 용암 아치 보트', '돌고래 해역'] },
      { id: 'res-jj-hamdeok', name: '함덕 블루웨이브 다이브 & 프리다이빙', agencyBadge: 'PADI · AIDA', googlePlaceId: 'ChIJ-jj-hamdeok', mapsQuery: '함덕해수욕장 스쿠버다이빙 제주 조천읍', lat: 33.5435, lng: 126.6695, priceFromUsd: 85, communityAvgUsd: 82, communityReviews: 148, specialties: ['함덕 에메랄드만 교육·펀'] },
      { id: 'res-jj-jejucity', name: '제주시 도두 마린 스쿠버 센터 (공항 10분)', agencyBadge: 'PADI 5★ IDC', googlePlaceId: 'ChIJ-jj-dodu', mapsQuery: '제주시 도두항 스쿠버다이빙 센터', lat: 33.5065, lng: 126.4675, priceFromUsd: 88, communityAvgUsd: 85, communityReviews: 132, specialties: ['제주공항 10분', '야간·체크다이브'] },
    ],
  },

  // ==================== SOUTH KOREA — EAST SEA & NAMHAE (4 REGIONS · 37 SITES · 23 RESORTS) ====================
  {
    id: 'east-sea-kr',
    nameKo: '울릉도 · 독도 (동해 화산 심해섬)',
    nameEn: 'Ulleungdo & Dokdo Islands',
    provinceKo: '경북 울릉군 (울릉도 · 독도)',
    countryCode: 'KR',
    countryKo: '대한민국',
    countryEn: 'South Korea',
    continent: 'Asia',
    lat: 37.506,
    lng: 130.857,
    defaultZoom: 9,
    tempRangeC: '12~24°C',
    bestMonths: '6~10월 (시야 25~35m 울릉 블루 절정기)',
    ecosystemKo: '수심 2,000m 동해 한복판에서 솟은 화산섬 — 시야 30m 코발트빛 공암·삼선암 수직 주상절리와 독도 대물 방어 떼',
    ecosystemEn: '2,000m deep-sea volcanic pinnacles with 30m cobalt visibility, columnar arches & Dokdo amberjack tornadoes',
    ecosystemTags: ['시야 30m 울릉 블루', '공암(코끼리바위) 아치', '삼선암 수직 절벽', '독도 원정 다이빙'],
    sites: [
      { slug: 'gongam', subZone: '울릉도 북면', name: '공암 / 코끼리바위 (주상절리 해식아치)', lat: 37.5425, lng: 130.8558, depthRange: '10~35m', current: 'moderate', siteType: 'Columnar Basalt Arch', agencyLevel: 'Open Water+', highlights: ['울릉도 대표 포인트 — 수중 주상절리 터널과 시야 30m'] },
      { slug: 'samseonam-pinnacle', subZone: '울릉도 북면', name: '삼선암 & 가위바위 (수직 암봉)', lat: 37.5465, lng: 130.9115, depthRange: '12~40m', current: 'strong', siteType: 'Twin Volcanic Spires', agencyLevel: 'AOW', highlights: ['수백 마리 방어·부시리 폭풍', '해송·홍합 군락'] },
      { slug: 'gwaneumdo-cave', subZone: '울릉도 북동면', name: '관음도 쌍굴 & 죽도 직벽', lat: 37.5415, lng: 130.9225, depthRange: '10~32m', current: 'moderate', siteType: 'Twin Sea Cave & Islet Wall', agencyLevel: 'Open Water+', highlights: ['관음도 해식쌍굴 빛내림', '죽도 자리돔·돌돔'] },
      { slug: 'daepunggam-hakpo', subZone: '울릉도 서·남면', name: '대풍감 절벽 & 학포 만물상 아치', lat: 37.5165, lng: 130.7985, depthRange: '8~35m', current: 'calm', siteType: 'Sheer Coastal Drop-off', agencyLevel: 'Open Water+', highlights: ['한국 10대 비경 해안절벽 직하강', '대왕문어·혹돔'] },
      { slug: 'sadong-turtle-rock', subZone: '울릉도 서·남면', name: '통구미 거북바위 & 사동 수중여', lat: 37.4615, lng: 130.8385, depthRange: '8~26m', current: 'calm', siteType: 'Volcanic Boulder Reef', agencyLevel: 'Open Water', highlights: ['비치/보트 입수 편리', '야간 오징어·참문어'] },
      { slug: 'dokdo-dongdo-wall', subZone: '독도 (원정 보트)', name: '독도 동도 직벽 & 독립문바위', lat: 37.2395, lng: 131.8695, depthRange: '12~38m', current: 'strong', siteType: 'Oceanic Seamount Arch', agencyLevel: 'AOW 50로그+ (해경 신고 원정)', highlights: ['대황·감태 원시 해중림', '초대형 혹돔·부시리 대군'] },
      { slug: 'dokdo-seodo-tanggeonbong', subZone: '독도 (원정 보트)', name: '독도 서도 탕건봉 & 삼형제굴바위', lat: 37.2445, lng: 131.8645, depthRange: '10~35m', current: 'strong', siteType: 'Underwater Tunnel & Wall', agencyLevel: 'AOW 50로그+', highlights: ['삼형제굴 수중 관통 터널과 시야 35m 코발트 바다'] },
    ],
    species: [
      { scientificName: 'Semicossyphus reticulatus', commonEn: 'Asian sheepshead wrasse', commonKo: '울릉·독도 대형 혹돔', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Seriola quinqueradiata', commonEn: 'Yellowtail amberjack', commonKo: '방어·부시리 토네이도', category: 'fish', iconKey: 'barracuda' },
      { scientificName: 'Enteroctopus dofleini', commonEn: 'Giant Pacific octopus', commonKo: '동해 대왕문어', category: 'cephalopod', iconKey: 'octopus' },
      { scientificName: 'Chromis notata', commonEn: 'Damselfish', commonKo: '울릉 자리돔 무리', category: 'fish', iconKey: 'clownfish' },
    ],
    resorts: [
      { id: 'res-ulleung', name: '울릉도 스쿠버 리조트 (저동·도동항)', agencyBadge: 'PADI · CMAS', googlePlaceId: 'ChIJ-ulleung', mapsQuery: '울릉도 스쿠버다이빙 리조트 울릉읍', lat: 37.4945, lng: 130.9085, priceFromUsd: 115, communityAvgUsd: 110, communityReviews: 129, specialties: ['삼선암·죽도 보트', '독도 원정 차터'] },
      { id: 'res-ul-cheonbu', name: '울릉 천부 공암 다이브리조트 (북면 천부항)', agencyBadge: 'PADI · SDI-TDI', googlePlaceId: 'ChIJ-ul-cheonbu', mapsQuery: '울릉도 북면 천부 스쿠버다이빙 리조트', lat: 37.5405, lng: 130.8745, priceFromUsd: 115, communityAvgUsd: 108, communityReviews: 112, specialties: ['공암(코끼리바위) 5분 출항', '섬백리향 숙소 연계'] },
      { id: 'res-ul-hakpo', name: '학포 다이브 리조트 (서면 학포야영장 앞)', agencyBadge: 'SSI · CMAS', googlePlaceId: 'ChIJ-ul-hakpo', mapsQuery: '울릉도 서면 학포 스쿠버다이빙', lat: 37.5015, lng: 130.8055, priceFromUsd: 110, communityAvgUsd: 105, communityReviews: 98, specialties: ['만물상·대풍감 보트', '해변 비치다이빙'] },
      { id: 'res-ul-dokdo', name: '울릉 독도 마린 스쿠버 (사동항)', agencyBadge: 'PADI · Tech', googlePlaceId: 'ChIJ-ul-sadong', mapsQuery: '울릉도 사동항 스쿠버다이빙 센터', lat: 37.4725, lng: 130.8815, priceFromUsd: 120, communityAvgUsd: 115, communityReviews: 84, specialties: ['독도 데이트립 전용 쾌속선', '나이트록스'] },
      { id: 'res-ul-blue', name: '울릉 블루오션 프리&스쿠버', agencyBadge: 'AIDA · PADI', googlePlaceId: 'ChIJ-ul-blue', mapsQuery: '울릉도 프리다이빙 스쿠버', lat: 37.4865, lng: 130.9055, priceFromUsd: 95, communityAvgUsd: 90, communityReviews: 76, specialties: ['공암 아치 프리다이빙 투어'] },
    ],
  },
  {
    id: 'donghae-goseong',
    nameKo: '강원 고성 · 속초 · 양양 (북부 동해안)',
    nameEn: 'Gangwon North East Sea (Goseong · Sokcho · Yangyang)',
    provinceKo: '강원특별자치도 고성 · 속초 · 양양',
    countryCode: 'KR',
    countryKo: '대한민국',
    countryEn: 'South Korea',
    continent: 'Asia',
    lat: 38.3012,
    lng: 128.5458,
    defaultZoom: 10,
    tempRangeC: '6~22°C (심층 연중 한류 6~12°C)',
    bestMonths: '연중 (겨울 12~3월 시야 20m+ & 도치·섬유세닐말미잘 피크)',
    ecosystemKo: '수도권 2시간 반 — 진주빛 섬유세닐말미잘 군락과 화강암 해저 암릉, 겨울 귀염둥이 뚝지(도치)와 대왕문어',
    ecosystemEn: 'Crystal cold-water granite pinnacles carpeted in giant white plumose anemones, lumpsuckers & giant octopus',
    ecosystemTags: ['문암 능파대 & 해금강', '섬유세닐말미잘 꽃밭', '겨울 도치(뚝지) 산란', '드라이슈트 메카'],
    sites: [
      { slug: 'munam-neungpa', subZone: '고성 (문암·교암)', name: '문암 능파대 & 백도 수중 해금강', lat: 38.3025, lng: 128.5542, depthRange: '12~32m', current: 'calm', siteType: 'Granite Canyon & Anemone Wall', agencyLevel: 'Open Water+', highlights: ['하얀 섬유세닐말미잘 만개', '불볼락·참문어'] },
      { slug: 'ayajin-reef', subZone: '고성 (아야진·오호)', name: '아야진 대형 사각어초 & 청간정 여', lat: 38.2731, lng: 128.5625, depthRange: '15~32m', current: 'moderate', siteType: 'Steel Artificial Reef', agencyLevel: 'AOW 권장', highlights: ['3층 아파트 높이 강재 어초', '뚝지(도치)·쥐노래미'] },
      { slug: 'goseong-gajini-oho', subZone: '고성 (아야진·오호)', name: '오호리 & 가진항 외해 직벽 (북방 한계)', lat: 38.3485, lng: 128.5215, depthRange: '14~34m', current: 'moderate', siteType: 'Cold-Water Granite Wall', agencyLevel: 'AOW + Drysuit', highlights: ['동해 최북단 청정 시야', '비단멍게 붉은 융단'] },
      { slug: 'sokcho-oeongchi-jodo', subZone: '속초', name: '속초 조도(새섬) & 외옹치 수중여', lat: 38.1945, lng: 128.6185, depthRange: '10~26m', current: 'calm', siteType: 'Island Boulder Reef', agencyLevel: 'Open Water', highlights: ['속초 시내 5분 접근성', '우럭·놀래기 군락'] },
      { slug: 'yangyang-reef', subZone: '양양 (동산·남애)', name: '양양 동산항 어초 & 죽도 암반', lat: 37.9732, lng: 128.7651, depthRange: '8~24m', current: 'calm', siteType: 'Artificial & Rocky Reef', agencyLevel: 'Open Water', highlights: ['초중급 오픈워터 해양실습 인기', '서핑+다이빙'] },
      { slug: 'yangyang-namae-susan', subZone: '양양 (동산·남애)', name: '남애항 외해 삼형제여 & 수산항 어초', lat: 37.9435, lng: 128.7915, depthRange: '14~28m', current: 'moderate', siteType: 'Granite Pinnacles', agencyLevel: 'Open Water+', highlights: ['대왕문어 은신처', '가리비·홍합 암반'] },
    ],
    species: [
      { scientificName: 'Metridium senile', commonEn: 'Giant plumose anemone', commonKo: '섬유세닐말미잘', category: 'macro', iconKey: 'coral' },
      { scientificName: 'Aptocyclus ventricosus', commonEn: 'Smooth lumpsucker', commonKo: '동해 뚝지(심해 도치)', category: 'fish', iconKey: 'frogfish', seasonNote: '12~3월' },
      { scientificName: 'Halocynthia aurantium', commonEn: 'Sea peach tunicate', commonKo: '붉은 비단멍게', category: 'macro', iconKey: 'coral' },
      { scientificName: 'Enteroctopus dofleini', commonEn: 'Giant Pacific octopus', commonKo: '동해 대왕문어', category: 'cephalopod', iconKey: 'octopus' },
    ],
    resorts: [
      { id: 'res-goseong-1', name: '고성 문암 다이브리조트 (문암2리항)', agencyBadge: 'PADI 5★ · TDI', googlePlaceId: 'ChIJ-goseong-munam', mapsQuery: '고성 문암2리 스쿠버다이빙 리조트', lat: 38.301, lng: 128.545, priceFromUsd: 95, communityAvgUsd: 90, communityReviews: 164, specialties: ['능파대·해금강 보트', '드라이슈트·더블탱크'] },
      { id: 'res-gs-gyoam', name: '교암 다이브리조트 (고성 토성면 교암항)', agencyBadge: 'PADI · SSI · SDI', googlePlaceId: 'ChIJ-gs-gyoam', mapsQuery: '고성 교암 스쿠버다이빙 리조트', lat: 38.2915, lng: 128.5515, priceFromUsd: 92, communityAvgUsd: 88, communityReviews: 148, specialties: ['해변 바로 앞 리조트', '나이트록스·트라이믹스'] },
      { id: 'res-gs-ayajin', name: '아야진 스쿠버 리조트 (고성 아야진항)', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-gs-ayajin', mapsQuery: '고성 아야진 스쿠버다이빙 리조트', lat: 38.2715, lng: 128.5565, priceFromUsd: 92, communityAvgUsd: 88, communityReviews: 136, specialties: ['대형 사각어초 5분', '온수 풀·숙소'] },
      { id: 'res-gs-oho', name: '고성 오호(송지호) 마린 다이브 리조트', agencyBadge: 'SDI · TDI · CMAS', googlePlaceId: 'ChIJ-gs-oho', mapsQuery: '고성 죽왕면 오호항 스쿠버다이빙', lat: 38.3325, lng: 128.5265, priceFromUsd: 95, communityAvgUsd: 90, communityReviews: 112, specialties: ['한적한 외해 직벽', '테크니컬 지원'] },
      { id: 'res-yy-dongsan', name: '양양 동산항 스쿠버 리조트', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-yy-dongsan', mapsQuery: '양양 동산항 스쿠버다이빙 리조트', lat: 37.9735, lng: 128.7605, priceFromUsd: 90, communityAvgUsd: 85, communityReviews: 158, specialties: ['서울-양양고속도로 2시간', '오픈워터 해양실습'] },
      { id: 'res-yy-namae', name: '양양 남애 스쿠버 센터 (남애항)', agencyBadge: 'SSI · PADI', googlePlaceId: 'ChIJ-yy-namae', mapsQuery: '양양 남애항 스쿠버다이빙 리조트', lat: 37.9432, lng: 128.7865, priceFromUsd: 90, communityAvgUsd: 86, communityReviews: 121, specialties: ['삼형제여 보트', '가족 숙소 연계'] },
    ],
  },
  {
    id: 'gangneung-uljin-pohang',
    nameKo: '강릉 · 동해 · 삼척 · 울진 왕돌초 · 포항',
    nameEn: 'Central & South East Sea (Gangneung · Samcheok · Uljin Wangdolcho)',
    provinceKo: '강원 강릉·삼척 · 경북 울진·포항',
    countryCode: 'KR',
    countryKo: '대한민국',
    countryEn: 'South Korea',
    continent: 'Asia',
    lat: 36.7185,
    lng: 129.5815,
    defaultZoom: 8,
    tempRangeC: '10~24°C',
    bestMonths: '5~11월 (왕돌초 여름~가을 대물 방어 시즌)',
    ecosystemKo: '여의도 2배 면적의 동해 최대 외해 수중 암초 울진 왕돌초(북봉·중봉·남봉) + 강릉 난파선 어초와 삼척 투명 에메랄드 만',
    ecosystemEn: 'Korea grandest offshore submerged reef plateau Uljin Wangdolcho plus Gangneung shipwrecks & Samcheok coves',
    ecosystemTags: ['울진 왕돌초 외해 대암초', '강릉 사천진 침선·어초', '삼척 장호·갈남 에메랄드만', '난류·한류 교차 어군'],
    sites: [
      { slug: 'uljin-wangdolcho-jungbong', subZone: '울진 왕돌초', name: '울진 왕돌초 중봉 & 북봉 (수심 6m 정상 외해 거초)', lat: 36.7185, lng: 129.7325, depthRange: '6~38m', current: 'strong', siteType: 'Massive Offshore Seamount Plateau', agencyLevel: 'AOW (후포항 외해 25km)', highlights: ['수천 마리 방어·부시리 폭풍', '거대 수중 협곡과 홍산호·보라해면'] },
      { slug: 'uljin-jukbyeon-reef', subZone: '울진 연안', name: '울진 죽변 · 나곡 수중여 & 해양과학관 리프', lat: 37.0615, lng: 129.4315, depthRange: '8~26m', current: 'moderate', siteType: 'Granite Arch & Kelp', agencyLevel: 'Open Water+', highlights: ['감태 해중림과 불볼락·문어'] },
      { slug: 'gangneung-sacheon-wreck', subZone: '강릉 (사천·영진)', name: '강릉 사천진 난파선(폐선 어초) & 비행기/전차 어초', lat: 37.8425, lng: 128.8855, depthRange: '16~30m', current: 'calm', siteType: 'Sunken Ship & Park Artificial Reef', agencyLevel: 'Open Water+ / AOW', highlights: ['실제 어선 침선과 해중공원 조형물', '섬유세닐말미잘'] },
      { slug: 'samcheok-jangho-galnam', subZone: '동해 · 삼척', name: '삼척 장호항 · 갈남항 한국의 나폴리 암반', lat: 37.2845, lng: 129.3225, depthRange: '5~24m', current: 'calm', siteType: 'Emerald Rocky Cove', agencyLevel: 'Open Water · Freedive', highlights: ['에메랄드빛 투명 암초만 — 프리다이빙·스쿠버 동시 인기'] },
      { slug: 'pohang-guryongpo-homigot', subZone: '포항 · 영덕', name: '포항 구룡포 · 이가리 닻 리프 & 어초', lat: 36.0215, lng: 129.5785, depthRange: '8~26m', current: 'moderate', siteType: 'Rocky Reef & Artificial Blocks', agencyLevel: 'Open Water', highlights: ['경상권 접근성 1위', '돌돔·성대·쥐노래미'] },
    ],
    species: [
      { scientificName: 'Seriola quinqueradiata', commonEn: 'Wangdolcho yellowtail school', commonKo: '왕돌초 방어·부시리 대군', category: 'fish', iconKey: 'barracuda' },
      { scientificName: 'Sebastes schlegelii', commonEn: 'Korean rockfish', commonKo: '조피볼락(우럭)·불볼락', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Chelonia mydas', commonEn: 'Sea turtle (autumn current)', commonKo: '난류 회유 바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
    ],
    resorts: [
      { id: 'res-uj-hupo', name: '울진 왕돌초 스쿠버 리조트 (후포마리나항)', agencyBadge: 'PADI · SDI-TDI', googlePlaceId: 'ChIJ-kr-wangdol', mapsQuery: '울진 후포항 왕돌초 스쿠버다이빙 리조트', lat: 36.6805, lng: 129.4535, priceFromUsd: 115, communityAvgUsd: 110, communityReviews: 142, specialties: ['왕돌초 전용 대형 쾌속선', '나이트록스'] },
      { id: 'res-uj-nagok', name: '울진 나곡·죽변 마린 다이브리조트', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-kr-jukbyeon', mapsQuery: '울진 죽변 스쿠버다이빙 리조트', lat: 37.0985, lng: 129.3925, priceFromUsd: 92, communityAvgUsd: 88, communityReviews: 104, specialties: ['해안 바로 앞 리조트', '초중급·사진'] },
      { id: 'res-gn-sacheon', name: '강릉 사천 해중공원 다이브리조트', agencyBadge: 'PADI 5★ · TDI', googlePlaceId: 'ChIJ-kr-sacheon', mapsQuery: '강릉 사천진항 스쿠버다이빙 해중공원', lat: 37.8385, lng: 128.8765, priceFromUsd: 92, communityAvgUsd: 88, communityReviews: 168, specialties: ['사천 해중공원 침선 5분', 'KTX 강릉역 인접'] },
      { id: 'res-sc-jangho', name: '삼척 장호 · 갈남 스쿠버 & 프리다이빙 리조트', agencyBadge: 'SSI · AIDA · PADI', googlePlaceId: 'ChIJ-kr-jangho', mapsQuery: '삼척 장호항 스쿠버다이빙 리조트', lat: 37.2855, lng: 129.3175, priceFromUsd: 90, communityAvgUsd: 85, communityReviews: 152, specialties: ['장호 에메랄드만 부이 & 보트'] },
      { id: 'res-ph-guryongpo', name: '포항 구룡포 · 칠포 다이브 리조트', agencyBadge: 'PADI · CMAS', googlePlaceId: 'ChIJ-kr-pohangdive', mapsQuery: '포항 구룡포 스쿠버다이빙 리조트', lat: 35.9915, lng: 129.5585, priceFromUsd: 88, communityAvgUsd: 85, communityReviews: 134, specialties: ['영남권 주말 보트·비치 해양실습'] },
    ],
  },
  {
    id: 'tongyeong-hongdo',
    nameKo: '남해 통영 홍도 · 욕지도 · 거제 · 여수 백도',
    nameEn: 'Namhae Archipelago (Tongyeong Hongdo · Yokjido · Geoje · Yeosu)',
    provinceKo: '경남 통영·거제 · 전남 여수',
    countryCode: 'KR',
    countryKo: '대한민국',
    countryEn: 'South Korea',
    continent: 'Asia',
    lat: 34.5342,
    lng: 128.7321,
    defaultZoom: 9,
    tempRangeC: '13~26°C',
    bestMonths: '6~11월 (가을 흑조 난류 유입 시 시야 20m+ 대물 폭발)',
    ecosystemKo: '다도해 외해 무인도 통영 홍도·갈도·안경섬 수직 절벽 — 괭이갈매기 섬 아래 부시리·잿방어 태풍과 연산호',
    ecosystemEn: 'Remote Korea Strait rocky pinnacles (Tongyeong Hongdo & Geoje) teeming with amberjacks & soft corals',
    ecosystemTags: ['통영 홍도 외해 대물섬', '욕지도·좌사리도 암봉', '거제 안경섬·외도', '여수 거문도·백도'],
    sites: [
      { slug: 'tongyeong-hongdo-wall', subZone: '통영 외해 (홍도·갈도)', name: '통영 홍도 북동 직벽 & 동굴 (외해 무인도)', lat: 34.5342, lng: 128.7321, depthRange: '10~38m', current: 'strong', siteType: 'Offshore Pelagic Cliff', agencyLevel: 'AOW 30로그+', highlights: ['한국에서 가장 역동적인 부시리·방어 떼 소용돌이', '해송·연산호'] },
      { slug: 'yokjido-jwasarido', subZone: '통영 (욕지도·매물도)', name: '좌사리도 수중 암봉 & 욕지도 유동여', lat: 34.5985, lng: 128.3485, depthRange: '8~30m', current: 'moderate', siteType: 'Multi-Spire Rock Reef', agencyLevel: 'Open Water+', highlights: ['5개 바위섬 사이 부채산호 협곡과 돌돔'] },
      { slug: 'maemuldo-reef', subZone: '통영 (욕지도·매물도)', name: '소매물도 등대섬 직벽', lat: 34.6185, lng: 128.5498, depthRange: '10~28m', current: 'moderate', siteType: 'Scenic Lighthouse Wall', agencyLevel: 'Open Water+', highlights: ['기암괴석 주상절리와 노랑·분홍 연산호'] },
      { slug: 'geoje-angyeongseom', subZone: '거제 (해금강·안경섬)', name: '거제 안경섬(남여·북여) & 해금강 월', lat: 34.7025, lng: 128.7185, depthRange: '12~32m', current: 'strong', siteType: 'Twin Offshore Pinnacles', agencyLevel: 'AOW', highlights: ['대한해협 난류 어군(삼치·참돔·방어)'] },
      { slug: 'yeosu-geomundo-baekdo', subZone: '여수 (거문도·백도)', name: '거문도 외해 직벽 & 손죽도 수중여', lat: 34.0285, lng: 127.3185, depthRange: '10~32m', current: 'moderate', siteType: 'Warm-Current Island Wall', agencyLevel: 'Open Water+', highlights: ['제주 난류가 닿는 다도해 최남단 연산호·혹돔'] },
    ],
    species: [
      { scientificName: 'Seriola dumerili', commonEn: 'Greater amberjack', commonKo: '통영 홍도 잿방어·부시리', category: 'fish', iconKey: 'barracuda' },
      { scientificName: 'Oplegnathus fasciatus', commonEn: 'Striped beakfish', commonKo: '남해 돌돔 무리', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Pagrus major', commonEn: 'Red seabream', commonKo: '남해 참돔', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Dendronephthya gigantea', commonEn: 'Soft coral', commonKo: '남해 큰수지맨드라미', category: 'macro', iconKey: 'coral' },
    ],
    resorts: [
      { id: 'res-tongyeong-1', name: '통영 홍도 마린 다이브리조트 (산양·삼덕항)', agencyBadge: 'PADI 5★ · SSI', googlePlaceId: 'ChIJ-tongyeong-dive', mapsQuery: '통영 산양읍 삼덕항 스쿠버다이빙 리조트', lat: 34.7955, lng: 128.3845, priceFromUsd: 105, communityAvgUsd: 98, communityReviews: 141, specialties: ['통영 홍도·매물도 전용 쾌속선'] },
      { id: 'res-ty-yokjido', name: '욕지도 다이브리조트 (통영 욕지면)', agencyBadge: 'PADI · CMAS', googlePlaceId: 'ChIJ-kr-yokjido', mapsQuery: '통영 욕지도 스쿠버다이빙 리조트', lat: 34.6325, lng: 128.2545, priceFromUsd: 95, communityAvgUsd: 90, communityReviews: 112, specialties: ['좌사리도·국도 보트', '섬 힐링 투어'] },
      { id: 'res-gj-구조라', name: '거제 구조라 · 지세포 다이브 센터', agencyBadge: 'PADI 5★ · SDI', googlePlaceId: 'ChIJ-kr-geojedive', mapsQuery: '거제 지세포 구조라 스쿠버다이빙 리조트', lat: 34.8125, lng: 128.6945, priceFromUsd: 98, communityAvgUsd: 94, communityReviews: 126, specialties: ['안경섬 & 해금강 보트 15분'] },
      { id: 'res-ys-ocean', name: '여수 다도해 · 거문도 스쿠버 센터', agencyBadge: 'SSI · CMAS', googlePlaceId: 'ChIJ-kr-yeosudive', mapsQuery: '여수 돌산 스쿠버다이빙 리조트', lat: 34.7185, lng: 127.7585, priceFromUsd: 95, communityAvgUsd: 90, communityReviews: 94, specialties: ['거문도·안도 보트 투어'] },
    ],
  },

  // ==================== JAPAN (8 REGIONS) ====================
  {
    id: 'okinawa',
    nameKo: '오키나와 본섬 & 케라마 제도',
    nameEn: 'Okinawa Main Island & Kerama Islands',
    provinceKo: '오키나와 나하 · 차탄 · 자마미',
    countryCode: 'JP',
    countryKo: '일본',
    countryEn: 'Japan',
    continent: 'Asia',
    lat: 26.2289,
    lng: 127.3025,
    defaultZoom: 9,
    tempRangeC: '21~29°C',
    bestMonths: '연중 (1~3월 혹등고래 동반 · 4~11월 케라마 블루 절정)',
    ecosystemKo: '전 세계 다이버가 사랑하는 "케라마 블루" 투명 산호초 국립공원 + 만자 드림홀·USS 에몬스 구축함 침선',
    ecosystemEn: 'Kerama Blue National Park coral gardens, Manza Dream Hole cavern & WWII destroyer USS Emmons',
    ecosystemTags: ['시야 40m 케라마 블루', '자마미·아카 바다거북', '만자 드림홀 피카츄 동굴', 'USS 에몬스 침선'],
    sites: [
      { slug: 'zamami-reef', subZone: '케라마 국립공원', name: 'Zamami & Aka Coral Gardens (자마미 · 아카)', lat: 26.2289, lng: 127.3025, depthRange: '5~22m', current: 'calm', siteType: 'White-Sand Table Coral Reef', agencyLevel: 'Open Water · Freedive', highlights: ['눈부신 백사장과 테이블산호', '푸른·매부리바다거북'] },
      { slug: 'kerama-kuroshima-twin', subZone: '케라마 국립공원', name: 'Kuroshima North & Kuroshima Twin Rocks (쿠로시마)', lat: 26.2512, lng: 127.4045, depthRange: '10~35m', current: 'strong', siteType: 'Pelagic Drop-off Wall', agencyLevel: 'AOW', highlights: ['40m 케라마 블루 수직 절벽', '참치·이글레이'] },
      { slug: 'manza-dream-hole', subZone: '오키나와 본섬 중부', name: 'Manza Dream Hole & Maeda Blue Cave (만자 드림홀)', lat: 26.5041, lng: 127.8504, depthRange: '6~32m', current: 'calm', siteType: 'Pokemon-Shaped Vertical Shaft', agencyLevel: 'AOW (드림홀) / OW (푸른동굴)', highlights: ['피카츄 실루엣 출구가 보이는 수직 석회암 터널'] },
      { slug: 'uss-emmons-kouri', subZone: '오키나와 본섬 북부', name: 'USS Emmons Destroyer Wreck (코우리섬 에몬스 구축함)', lat: 26.7215, lng: 128.0125, depthRange: '34~46m', current: 'strong', siteType: '106m US Navy WWII Destroyer', agencyLevel: 'AOW Deep + Nitrox / Tech', highlights: ['일본 최고 스케일 106m 미 해군 구축함 주포·어뢰관'] },
    ],
    species: [
      { scientificName: 'Eretmochelys imbricata', commonEn: 'Hawksbill turtle', commonKo: '케라마 매부리바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Megaptera novaeangliae', commonEn: 'Winter humpback whale', commonKo: '오키나와 겨울 혹등고래', category: 'mammal', iconKey: 'whale', isProtected: true, seasonNote: '1~3월' },
      { scientificName: 'Amphiprion ocellaris', commonEn: 'Anemonefish (6 species in Kerama)', commonKo: '흰동가리(케라마 6종 서식)', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Heteroconger hassi', commonEn: 'Spotted garden eel', commonKo: '가든일', category: 'fish', iconKey: 'moray' },
    ],
    resorts: [
      { id: 'res-kerama', name: 'Seasir Naha & Aka Island (마린하우스 시사)', agencyBadge: 'PADI 5★ CDC', googlePlaceId: 'ChIJ-kerama', mapsQuery: 'Marine House Seasir Naha Okinawa Japan', lat: 26.2385, lng: 127.6795, priceFromUsd: 135, communityAvgUsd: 130, communityReviews: 446, specialties: ['3척 대형 전용 고속선 Love 호', '한국어 스태프'] },
      { id: 'res-ok-pirates', name: 'Okinawa Diving Center & Aloha Divers Naha', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-jp-alohanaha', mapsQuery: 'Aloha Divers Okinawa Naha', lat: 26.2155, lng: 127.6725, priceFromUsd: 135, communityAvgUsd: 128, communityReviews: 265, specialties: ['English/Korean Friendly', 'Kerama 3-Tank'] },
      { id: 'res-ok-piranha', name: 'Piranha Divers Chatan (중부 · 만자 · 에몬스)', agencyBadge: 'PADI · SDI · Tech', googlePlaceId: 'ChIJ-jp-piranha', mapsQuery: 'Piranha Divers Okinawa Chatan', lat: 26.3315, lng: 127.7485, priceFromUsd: 140, communityAvgUsd: 135, communityReviews: 214, specialties: ['USS Emmons Wreck', 'Manza Dream Hole'] },
      { id: 'res-ok-zamami', name: 'Joyama & Dive Center Nohohon Zamami', agencyBadge: 'PADI Zamami Local', googlePlaceId: 'ChIJ-jp-zamamidive', mapsQuery: 'Zamami Diving Shop Kerama Okinawa', lat: 26.2285, lng: 127.3035, priceFromUsd: 125, communityAvgUsd: 120, communityReviews: 158, specialties: ['자마미섬 체류 5분 출항'] },
      { id: 'res-ok-korean', name: '오키나와 오션홀릭 / 한인 다이브센터 (나하·차탄)', agencyBadge: 'PADI · SDI Korean', googlePlaceId: 'ChIJ-jp-okikorean', mapsQuery: 'Okinawa Korean Scuba Diving Chatan Naha', lat: 26.3185, lng: 127.7555, priceFromUsd: 130, communityAvgUsd: 125, communityReviews: 182, specialties: ['한국인 강사 픽업', '케라마 & 푸른동굴'] },
    ],
  },
  {
    id: 'ishigaki-yonaguni',
    nameKo: '일본 이시가키 · 이리오모테 · 요나구니 (만타 & 해저유적)',
    nameEn: 'Ishigaki · Iriomote · Yonaguni',
    provinceKo: '오키나와 야에야마 제도',
    countryCode: 'JP',
    countryKo: '일본',
    countryEn: 'Japan',
    continent: 'Asia',
    lat: 24.4425,
    lng: 124.1422,
    defaultZoom: 8,
    tempRangeC: '22~29°C',
    bestMonths: '5~11월 (이시가키 만타 피크 9~10월) · 12~4월 (요나구니 해머헤드 & 해저유적)',
    ecosystemKo: '수심 10m에서 만타 10여 마리가 머리 위를 맴도는 카비라 만타 스크램블 + 미스터리 거석 계단 요나구니 해저유적',
    ecosystemEn: 'Kabira Manta Scramble shallow cleaning stations paired with Yonaguni Monument & winter hammerhead rivers',
    ecosystemTags: ['카비라 만타 스크램블', '요나구니 거석 해저유적', '겨울 귀상어 100마리', '이리오모테 원시 산호'],
    sites: [
      { slug: 'kabira-manta-city', subZone: '이시가키 섬', name: 'Kabira Ishizaki Manta Scramble & Manta City', lat: 24.4789, lng: 124.1156, depthRange: '8~20m', current: 'moderate', siteType: 'Shallow Manta Cleaning Reef', agencyLevel: 'Open Water+', highlights: ['얕은 산호 언덕 위 만타 5~15마리 연쇄 선회'] },
      { slug: 'yonaguni-monument', subZone: '요나구니 섬 (일본 최서단)', name: 'Yonaguni Underwater Monument (요나구니 해저유적)', lat: 24.4353, lng: 123.0119, depthRange: '6~26m', current: 'strong', siteType: 'Submerged Terraced Megalith', agencyLevel: 'AOW 30로그+', highlights: ['피라미드 같은 거대 직각 암반 테라스와 쌍둥이 성문'] },
      { slug: 'yonaguni-west-hammerhead', subZone: '요나구니 섬 (일본 최서단)', name: 'Irizaki / West Point Hammerhead Drift (니시자키)', lat: 24.4485, lng: 122.9315, depthRange: '15~35m', current: 'strong', siteType: 'Blue-Water Pelagic Drift', agencyLevel: 'AOW 50로그+', highlights: ['12~3월 쿠로시오 본류 100+마리 해머헤드 강물'] },
    ],
    species: [
      { scientificName: 'Mobula alfredi', commonEn: 'Ishigaki reef manta ray', commonKo: '카비라 산호초 만타가오리', category: 'ray', iconKey: 'manta', isProtected: true },
      { scientificName: 'Sphyrna lewini', commonEn: 'Yonaguni winter hammerheads', commonKo: '요나구니 귀상어 대군', category: 'shark', iconKey: 'hammerhead', isProtected: true, seasonNote: '12~4월' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green sea turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
    ],
    resorts: [
      { id: 'res-ishigaki-1', name: 'Prime Scuba Ishigaki', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-jp-ishigaki', mapsQuery: 'Prime Scuba Ishigaki Okinawa Japan', lat: 24.341, lng: 124.156, priceFromUsd: 135, communityAvgUsd: 128, communityReviews: 194, specialties: ['Luxury Custom Boat', 'Kabira Manta'] },
      { id: 'res-ish-umicoza', name: 'Dive House Umicoza Kabira (만타 포인트 10분)', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-jp-umicoza', mapsQuery: 'Dive House Umicoza Kabira Ishigaki', lat: 24.4625, lng: 124.1425, priceFromUsd: 130, communityAvgUsd: 125, communityReviews: 212, specialties: ['Closest Boat to Manta Scramble'] },
      { id: 'res-yn-souwes', name: 'Yonaguni Diving Service & Sou-Wes (요나구니)', agencyBadge: 'Monument Pioneer Center', googlePlaceId: 'ChIJ-jp-souwes', mapsQuery: 'Sou-Wes Yonaguni Diving Service Kubura Okinawa', lat: 24.4515, lng: 122.9425, priceFromUsd: 155, communityAvgUsd: 150, communityReviews: 185, specialties: ['1986 유적 최초 발견 센터', 'Hammerhead Drift'] },
    ],
  },
  {
    id: 'miyakojima',
    nameKo: '일본 미야코지마 · 이라부 (3대 지형 동굴 성지)',
    nameEn: 'Miyakojima & Shimojishima Caverns',
    provinceKo: '오키나와 미야코 제도',
    countryCode: 'JP',
    countryKo: '일본',
    countryEn: 'Japan',
    continent: 'Asia',
    lat: 24.8055,
    lng: 125.2811,
    defaultZoom: 11,
    tempRangeC: '22~29°C',
    bestMonths: '10~5월 (남서부 3대 지형 포인트 시즌) · 5~9월 (이라부 북부 푸른동굴·야비지)',
    ecosystemKo: '류큐 석회암이 빚어낸 동아시아 최고 해저 동굴 지형 — 마왕의 궁전·안토니오 가우디·토오리이케 쌍둥이 연못',
    ecosystemEn: 'East Asia premier underwater limestone architecture — Devil Palace, Antonio Gaudi & Toriike twin sinkholes',
    ecosystemTags: ['마왕의 궁전 빛기둥', '토오리이케 천연기념물', '안토니오 가우디 아치', '야비지 대산호초'],
    sites: [
      { slug: 'maou-no-kyuden', subZone: '시모지시마 지형', name: '마왕의 궁전 (Maou no Kyuden / Devil\'s Palace)', lat: 24.8412, lng: 125.1589, depthRange: '12~26m', current: 'calm', siteType: '3-Chamber Sunlight Cavern', agencyLevel: 'AOW', highlights: ['어두운 회랑 끝 왕좌 위로 쏟아지는 신비로운 스포트라이트'] },
      { slug: 'tori-ike', subZone: '시모지시마 지형', name: '토오리이케 (Tori-ike Twin Sinkhole Arch)', lat: 24.8194, lng: 125.1408, depthRange: '12~40m', current: 'calm', siteType: 'Submerged Arch to Inland Ponds', agencyLevel: 'AOW 30로그+', highlights: ['바다에서 거대 아치를 통과해 육지 연못 수면으로 부상·할로클라인'] },
      { slug: 'antonio-gaudi-miyako', subZone: '시모지시마 지형', name: '안토니오 가우디 (Antonio Gaudi Honeycomb Arch)', lat: 24.8255, lng: 125.1385, depthRange: '18~36m', current: 'calm', siteType: 'Sculpted Multi-Hole Cavern', agencyLevel: 'AOW', highlights: ['가우디 성당 같은 수십 개의 하트·원형 천장 창문'] },
    ],
    species: [
      { scientificName: 'Triaenodon obesus', commonEn: 'Whitetip reef shark', commonKo: '동굴 화이트팁 상어', category: 'shark', iconKey: 'shark' },
      { scientificName: 'Nemateleotris helfrichi', commonEn: "Helfrich's dartfish", commonKo: '헬프리치 파이어 고비', category: 'macro', iconKey: 'clownfish' },
      { scientificName: 'Mobula alfredi', commonEn: 'Winter manta ray', commonKo: '만타가오리', category: 'ray', iconKey: 'manta', isProtected: true },
    ],
    resorts: [
      { id: 'res-miyako-1', name: 'Aqua Story & Eco Guide Cafe Miyakojima', agencyBadge: 'PADI 5★ Topography', googlePlaceId: 'ChIJ-jp-miyako', mapsQuery: 'Aqua Story Diving Miyakojima Okinawa', lat: 24.805, lng: 125.281, priceFromUsd: 135, communityAvgUsd: 130, communityReviews: 171, specialties: ['3대 지형 동굴 전문 보트'] },
      { id: 'res-myk-fishhook', name: 'Marine Service Miyako & Kugani Diving', agencyBadge: 'PADI · SSI', googlePlaceId: 'ChIJ-jp-marineservmiyako', mapsQuery: 'Miyakojima Diving Shop Hirara Okinawa', lat: 24.8085, lng: 125.2755, priceFromUsd: 130, communityAvgUsd: 125, communityReviews: 154, specialties: ['Tori-ike & Irabu Blue Cave'] },
    ],
  },
  {
    id: 'izu-mikomoto',
    nameKo: '일본 이즈 반도 · 미코모토 (도쿄 근교 해머헤드 강)',
    nameEn: 'Izu Peninsula & Mikomoto Island',
    provinceKo: '시즈오카 시모다 · 오세자키 · IOP',
    countryCode: 'JP',
    countryKo: '일본',
    countryEn: 'Japan',
    continent: 'Asia',
    lat: 34.5753,
    lng: 138.9422,
    defaultZoom: 9,
    tempRangeC: '15~27°C',
    bestMonths: '7~10월 (미코모토 해머헤드 수백 마리) · 연중 오세자키·IOP',
    ecosystemKo: '도쿄에서 기차 2.5시간 — 외해 무인 등대섬 미코모토의 여름 수백 마리 귀상어 강물 & 후지산 뷰 오세자키',
    ecosystemEn: '2.5h from Tokyo — hundreds of summer schooling hammerheads at Mikomoto plus Mt. Fuji shore diving at Osezaki',
    ecosystemTags: ['도쿄 근교 해머헤드 대군', '후지산 뷰 오세자키', '이즈해양공원 수중우체통', '아타미 80m 침선'],
    sites: [
      { slug: 'mikomoto', subZone: '남이즈 미코모토', name: 'Mikomoto Kame-ne (미코모토 카메네 — 해머헤드)', lat: 34.5753, lng: 138.9422, depthRange: '12~30m', current: 'strong', siteType: 'Kuroshio Offshore Reef', agencyLevel: 'AOW 30로그+ · SMB 필수', highlights: ['시야 가득 하늘을 덮는 수백 마리 귀상어(해머헤드) 행렬'] },
      { slug: 'iop-izu', subZone: '동이즈 이토', name: 'Izu Oceanic Park (IOP 이즈해양공원)', lat: 34.8833, lng: 139.1333, depthRange: '5~30m', current: 'calm', siteType: 'Lava Shore Park', agencyLevel: 'Open Water', highlights: ['수중 우체통', '자이언트 개구리물고기·해마'] },
      { slug: 'osezaki-mt-fuji', subZone: '서이즈 누마즈', name: 'Osezaki Cape (오세자키 — 후지산 뷰 성지)', lat: 35.0255, lng: 138.7865, depthRange: '4~35m', current: 'calm', siteType: 'Protected Bay & Deep Cape', agencyLevel: 'Open Water ~ Tech', highlights: ['수면 위 눈 덮인 후지산 배경', '겨울 심해 아귀·개복치 올라옴'] },
    ],
    species: [
      { scientificName: 'Sphyrna lewini', commonEn: 'Mikomoto hammerhead river', commonKo: '미코모토 귀상어 대군', category: 'shark', iconKey: 'hammerhead', isProtected: true, seasonNote: '7~10월' },
      { scientificName: 'Antennarius commerson', commonEn: 'Giant frogfish', commonKo: '자이언트 프로그피쉬', category: 'macro', iconKey: 'frogfish' },
      { scientificName: 'Macrocheira kaempferi', commonEn: 'Japanese giant spider crab (winter)', commonKo: '일본 키다리게(겨울 심해종)', category: 'macro', iconKey: 'nudibranch', seasonNote: '1~3월' },
    ],
    resorts: [
      { id: 'res-mikomoto', name: 'Mikomoto Hammers (시모다 미코모토 전문)', agencyBadge: 'PADI 5★ Hammerhead #1', googlePlaceId: 'ChIJ-mikomoto', mapsQuery: 'Mikomoto Hammers Minamiizu Shizuoka Japan', lat: 34.636, lng: 138.887, priceFromUsd: 145, communityAvgUsd: 140, communityReviews: 312, specialties: ['영어·한국어 브리핑', '해머헤드 전문 4척 보트'] },
      { id: 'res-izu-kamiura', name: 'Shinshiro & Mikomoto Marine Service', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-jp-mikomotomarine', mapsQuery: 'Mikomoto Marine Service Shimoda Shizuoka', lat: 34.6685, lng: 138.9485, priceFromUsd: 140, communityAvgUsd: 135, communityReviews: 164, specialties: ['Mikomoto Drift'] },
      { id: 'res-izu-osezaki', name: 'Hagoromo Marine Service Osezaki', agencyBadge: 'PADI · CMAS Osezaki', googlePlaceId: 'ChIJ-jp-osezaki', mapsQuery: 'Osezaki Diving Hagoromo Numazu Shizuoka', lat: 35.0245, lng: 138.7875, priceFromUsd: 85, communityAvgUsd: 80, communityReviews: 215, specialties: ['Mt. Fuji View Shore Base', 'Night Macro'] },
    ],
  },
  {
    id: 'amami-oshima',
    nameKo: '일본 아마미오시마 (복어 미스터리 서클 & 혹등고래)',
    nameEn: 'Amami Oshima (Mystery Circle & Humpbacks)',
    provinceKo: '가고시마 아마미 군도 (유네스코 자연유산)',
    countryCode: 'JP',
    countryKo: '일본',
    countryEn: 'Japan',
    continent: 'Asia',
    lat: 28.1515,
    lng: 129.3125,
    defaultZoom: 10,
    tempRangeC: '20~29°C',
    bestMonths: '4~7월 (아마미 별복어 미스터리 서클) · 1~3월 (혹등고래 스위밍)',
    ecosystemKo: 'BBC 다큐로 전 세계를 놀라게 한 손바닥만 한 수컷 복어가 모래 바닥에 2m 기하학 예술 만다라를 조각하는 유일한 바다',
    ecosystemEn: 'Only place on Earth to witness the 2m geometric sand Mystery Circle sculpted by tiny white-spotted pufferfish',
    ecosystemTags: ['세계 유일 복어 미스터리 서클', '겨울 혹등고래 인워터 투어', '유네스코 아마미', '한적한 산호만'],
    sites: [
      { slug: 'amami-mystery-circle', name: 'Koniya Channel Mystery Circle Site (세토우치 해협)', lat: 28.1325, lng: 129.3185, depthRange: '12~26m', current: 'calm', siteType: 'White Sand Breeding Mandala', agencyLevel: 'Open Water+', highlights: ['아마미호시조라후구(별복어)가 7일간 조각한 2m 모래 미스터리 서클'] },
      { slug: 'amami-kuragane-coral', name: 'Kuragane Coral Hill & Kasari Turtle Reef (북부)', lat: 28.4425, lng: 129.6825, depthRange: '6~22m', current: 'calm', siteType: 'Pristine Coral Mound', agencyLevel: 'Open Water · Freedive', highlights: ['꽃배추산호 언덕과 파스텔 담셀피쉬 구름'] },
    ],
    species: [
      { scientificName: 'Torquigener albomaculosus', commonEn: 'White-spotted pufferfish (Architect)', commonKo: '미스터리 서클 건축가 별복어', category: 'macro', iconKey: 'frogfish', isProtected: true, seasonNote: '4~7월' },
      { scientificName: 'Megaptera novaeangliae', commonEn: 'Humpback whale', commonKo: '아마미 혹등고래', category: 'mammal', iconKey: 'whale', isProtected: true, seasonNote: '1~3월' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green sea turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
    ],
    resorts: [
      { id: 'res-jp-zerogravity', name: 'Zero Gravity Seisui Villa (Setouchi Amami)', agencyBadge: 'Barrier-Free Dive & Whale Resort', googlePlaceId: 'ChIJ-jp-zerogravity', mapsQuery: 'Zero Gravity Seisui Villa Setouchi Amami Kagoshima', lat: 28.1285, lng: 129.3355, priceFromUsd: 145, communityAvgUsd: 140, communityReviews: 162, specialties: ['Mystery Circle', 'Licensed Humpback Whale Swim'] },
      { id: 'res-jp-native-sea', name: 'Native Sea Amami (북부 쿠라사키 해변)', agencyBadge: 'PADI 5★ Resort', googlePlaceId: 'ChIJ-jp-nativesea', mapsQuery: 'Native Sea Amami Tatsugo Kagoshima Japan', lat: 28.4315, lng: 129.6355, priceFromUsd: 135, communityAvgUsd: 130, communityReviews: 194, specialties: ['Beachfront Hotel & Boat'] },
    ],
  },
  {
    id: 'ogasawara-bonin',
    nameKo: '일본 오가사와라 제도 (태평양 유네스코 보닌 아일랜드)',
    nameEn: 'Ogasawara (Bonin) Islands',
    provinceKo: '도쿄 남쪽 1,000km (24시간 정기선)',
    countryCode: 'JP',
    countryKo: '일본',
    countryEn: 'Japan',
    continent: 'Asia',
    lat: 27.0945,
    lng: 142.1925,
    defaultZoom: 10,
    tempRangeC: '20~28°C',
    bestMonths: '5~10월 (케타노하나 해황 안정 · 샌드타이거·돌고래)',
    ecosystemKo: '대륙과 한 번도 연결된 적 없는 동양의 갈라파고스 — 본닌 블루 50m 시야 속 샌드타이거 상어·돌고래·참치 대군',
    ecosystemEn: 'UNESCO oceanic islands 1,000km south of Tokyo with Bonin Blue 50m visibility, sand tiger sharks & dolphins',
    ecosystemTags: ['유네스코 동양의 갈라파고스', '보닌 블루 50m 시야', '샌드타이거 상어 동굴', '남방큰돌고래·향유고래'],
    sites: [
      { slug: 'ogasawara-ketanohana', name: 'Ketanohana & Maguro-ana (무코지마 케타노하나 · 참치굴)', lat: 27.6815, lng: 142.1325, depthRange: '12~35m', current: 'strong', siteType: 'Pelagic Tuna & Shark Cavern', agencyLevel: 'AOW 50로그+', highlights: ['100마리 자이언트 도그투스 참치 행렬', '샌드타이거 상어'] },
      { slug: 'chichijima-hinkawa-wreck', name: 'Chichijima Hinkawa Maru Wreck & Dolphin Reef', lat: 27.0685, lng: 142.2015, depthRange: '6~26m', current: 'calm', siteType: 'WWII Wreck & Coral Bay', agencyLevel: 'Open Water+', highlights: ['야생 남방큰돌고래 수중 조우', '제비활치 군락'] },
    ],
    species: [
      { scientificName: 'Carcharias taurus', commonEn: 'Sand tiger shark', commonKo: '오가사와라 샌드타이거 상어', category: 'shark', iconKey: 'shark', isProtected: true },
      { scientificName: 'Tursiops aduncus', commonEn: 'Indo-Pacific bottlenose dolphin', commonKo: '남방큰돌고래', category: 'mammal', iconKey: 'whale', isProtected: true },
      { scientificName: 'Gymnosarda unicolor', commonEn: 'Giant dogtooth tuna', commonKo: '도그투스 참치 떼', category: 'fish', iconKey: 'barracuda' },
    ],
    resorts: [
      { id: 'res-jp-papas', name: "Papa's Diving Studio Chichijima Ogasawara", agencyBadge: 'PADI · Ogasawara Pioneer', googlePlaceId: 'ChIJ-jp-papasogasawara', mapsQuery: 'Papas Island Resort Diving Chichijima Ogasawara Tokyo', lat: 27.0955, lng: 142.1935, priceFromUsd: 165, communityAvgUsd: 160, communityReviews: 148, specialties: ['Mukojima Expeditions', 'Dolphin Swim'] },
      { id: 'res-jp-kaizinn', name: 'Deep Blue & Kaizin Ogasawara Dive Center', agencyBadge: 'SSI · PADI', googlePlaceId: 'ChIJ-jp-kaizin', mapsQuery: 'Ogasawara Diving Center Chichijima Tokyo', lat: 27.0942, lng: 142.1918, priceFromUsd: 160, communityAvgUsd: 155, communityReviews: 112, specialties: ['Sand Tiger Caverns'] },
    ],
  },
  {
    id: 'kushimoto-wakayama',
    nameKo: '일본 와카야마 쿠시모토 · 시라하마 (오사카 근교 최북단 산호)',
    nameEn: 'Wakayama (Kushimoto & Shirahama)',
    provinceKo: '간사이 와카야마현 남단',
    countryCode: 'JP',
    countryKo: '일본',
    countryEn: 'Japan',
    continent: 'Asia',
    lat: 33.4715,
    lng: 135.7785,
    defaultZoom: 10,
    tempRangeC: '16~28°C',
    bestMonths: '5~11월',
    ecosystemKo: '오사카 간사이 공항에서 기차로 찾는 람사르 등록 세계 최북단 대형 테이블산호 군락 & 침선·해식아치',
    ecosystemEn: 'World northernmost Ramsar table-coral reefs warmed by Kuroshio Current — easy weekend trip from Osaka',
    ecosystemTags: ['오사카·간사이 근교', '람사르 세계 최북단 테이블산호', '시라하마 침선 & 아치', '자바리·피카츄 누디'],
    sites: [
      { slug: 'kushimoto-sumisaki-glassworld', name: 'Sumisaki & Glass World (쿠시모토 산호정원)', lat: 33.4615, lng: 135.7545, depthRange: '8~26m', current: 'moderate', siteType: 'Ramsar Table Coral Reef', agencyLevel: 'Open Water', highlights: ['온대 어종과 열대 테이블산호·피카츄 갯민숭달팽이 공존'] },
      { slug: 'shirahama-chinbotsusen', name: 'Shirahama Wreck & Mitsuishi Arch (시라하마 침선)', lat: 33.6885, lng: 135.3325, depthRange: '10~22m', current: 'calm', siteType: '28m Artificial Wreck & Sea Cave', agencyLevel: 'Open Water', highlights: ['수만 마리 금빛 주걱치로 가득 찬 28m 침선'] },
    ],
    species: [
      { scientificName: 'Thecacera pacifica', commonEn: 'Pikachu nudibranch', commonKo: '피카츄 갯민숭달팽이', category: 'macro', iconKey: 'nudibranch' },
      { scientificName: 'Acropora hyacinthus', commonEn: 'Table coral', commonKo: '쿠시모토 테이블산호', category: 'macro', iconKey: 'coral', isProtected: true },
      { scientificName: 'Chelonia mydas', commonEn: 'Green sea turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
    ],
    resorts: [
      { id: 'res-jp-kushimoto', name: 'Kushimoto Marine Park Diving Center', agencyBadge: 'PADI · NAUI Resort', googlePlaceId: 'ChIJ-jp-kushimoto', mapsQuery: 'Kushimoto Marine Park Diving Center Wakayama Japan', lat: 33.4815, lng: 135.7415, priceFromUsd: 130, communityAvgUsd: 125, communityReviews: 185, specialties: ['Table Coral Reserve', 'Hot Spring Bath'] },
      { id: 'res-jp-mississipi', name: 'Miss Ocean Diving Service Shirahama', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-jp-missocean', mapsQuery: 'Miss Ocean Diving Service Shirahama Wakayama', lat: 33.6855, lng: 135.3385, priceFromUsd: 125, communityAvgUsd: 120, communityReviews: 164, specialties: ['Shirahama Wreck 5min', 'Onsen Footbath'] },
    ],
  },
  {
    id: 'shiretoko-hokkaido',
    nameKo: '일본 홋카이도 시레토코 (유빙 아이스 다이빙 · 클리오네)',
    nameEn: 'Hokkaido Shiretoko Drift-Ice & Shakotan',
    provinceKo: '홋카이도 시레토코 유네스코 · 샤코탄',
    countryCode: 'JP',
    countryKo: '일본',
    countryEn: 'Japan',
    continent: 'Asia',
    lat: 44.0725,
    lng: 144.9915,
    defaultZoom: 8,
    tempRangeC: '-1.5~18°C (유빙 시즌 수온 -1.5°C)',
    bestMonths: '2월 (시레토코 유빙 아이스 다이빙) · 6~9월 (샤코탄 블루)',
    ecosystemKo: '북반구 유빙이 닿는 최남단 오호츠크해 유네스코 시레토코 — 에메랄드 유빙 천장 아래 바다의 천사 클리오네',
    ecosystemEn: 'Southernmost sea-ice diving in the Northern Hemisphere beneath Okhotsk drift ice with Sea Angel Clione',
    ecosystemTags: ['2월 한정 유빙 아이스 다이빙', '바다의 천사 클리오네', '유네스코 시레토코', '여름 샤코탄 블루'],
    sites: [
      { slug: 'utoro-drift-ice', name: 'Utoro Drift Ice Entry (시레토코 우토로 오호츠크 유빙)', lat: 44.0725, lng: 144.9915, depthRange: '3~12m', current: 'calm', siteType: 'Sea-Ice Ceiling Expedition', agencyLevel: 'AOW + Drysuit & Ice Specialty', highlights: ['전기톱으로 뚫은 유빙 아래 청록빛 얼음 결정과 클리오네'] },
      { slug: 'shakotan-bikuni', name: 'Shakotan Blue Bikuni Reef (샤코탄 반도 여름 켈프)', lat: 43.3185, lng: 140.5785, depthRange: '5~22m', current: 'calm', siteType: 'Subarctic Kelp & Urchin Reef', agencyLevel: 'Open Water+', highlights: ['투명 샤코탄 블루 주상절리 암반'] },
    ],
    species: [
      { scientificName: 'Clione limacina', commonEn: 'Sea angel (Clione)', commonKo: '바다의 천사 클리오네', category: 'macro', iconKey: 'nudibranch', seasonNote: '2~3월 유빙기' },
      { scientificName: 'Eumicrotremus orbis', commonEn: 'Pacific spiny lumpsucker', commonKo: '홋카이도 풍선도치(단고우오)', category: 'macro', iconKey: 'frogfish' },
      { scientificName: 'Eumetopias jubatus', commonEn: 'Steller sea lion', commonKo: '스텔라 큰바다사자', category: 'mammal', iconKey: 'whale', isProtected: true },
    ],
    resorts: [
      { id: 'res-jp-robinson', name: 'Robinson Diving Service Sapporo & Shiretoko Ice Camp', agencyBadge: 'PADI Ice Diving Pioneer', googlePlaceId: 'ChIJ-jp-shiretokoice', mapsQuery: 'Utoro Shiretoko Drift Ice Diving Hokkaido Japan', lat: 44.0715, lng: 144.9925, priceFromUsd: 295, communityAvgUsd: 285, communityReviews: 92, specialties: ['Feb Drift-Ice Expedition', ' heated Shelter Tent'] },
    ],
  },

  // ==================== TAIWAN (4 REGIONS — ALL STRICTLY EAST ASIA) ====================
  {
    id: 'green-island-tw',
    nameKo: '대만 뤼다오 (녹도 — 11m 세계 최대 미산호 · 해마 우체통)',
    nameEn: 'Green Island (Lüdao, Taiwan)',
    provinceKo: '타이둥현 뤼다오',
    countryCode: 'TW',
    countryKo: '대만',
    countryEn: 'Taiwan',
    continent: 'Asia',
    lat: 22.662,
    lng: 121.488,
    defaultZoom: 12,
    tempRangeC: '23~29°C',
    bestMonths: '4~10월 (시야 40~50m 태평양 흑조 본류)',
    ecosystemKo: '시야 45m 쿠로시오 본류 화산섬 — 수령 1,200년 높이 12m 세계 최대 살아있는 미산호(Big Mushroom)와 수중 온천',
    ecosystemEn: '45m Kuroshio visibility, 1,200-year-old Big Mushroom coral head, Seahorse Mailbox & saltwater hot spring',
    ecosystemTags: ['시야 45m 쿠로시오', '1,200년 빅머쉬룸 산호', '11.5m 해마 수중우체통', '강철초 배트피쉬'],
    sites: [
      { slug: 'steel-reef-tw', subZone: '서남부 보트 포인트', name: 'Steel Reef (강철초 — 친화적 제비활치 탑)', lat: 22.6412, lng: 121.4668, depthRange: '18~31m', current: 'moderate', siteType: '2-Tier Steel Artificial Tower', agencyLevel: 'AOW', highlights: ['다이버 손끝까지 다가오는 수십 마리 뱃피쉬(제비활치)'] },
      { slug: 'shilang-seahorse-postbox', subZone: '서부 비치 포인트', name: 'Shilang Seahorse Postbox & Big Mushroom (석랑 · 대향고)', lat: 22.6545, lng: 121.4715, depthRange: '6~22m', current: 'calm', siteType: 'Giant Porites Coral & Underwater Mailbox', agencyLevel: 'Open Water · Freedive', highlights: ['실제 방수 엽서가 배달되는 해마 우체통', '12m 빅머쉬룸 미산호'] },
      { slug: 'crocodile-mouth-cathedral', subZone: '북·동부 지형', name: 'Cathedral Cavern & Crocodile Mouth (성당암 · 악어입)', lat: 22.6795, lng: 121.4945, depthRange: '8~26m', current: 'moderate', siteType: 'Sunlight Lava Arch', agencyLevel: 'Open Water+', highlights: ['성당 천장 스포트라이트 빛내림', '피그미 해마'] },
    ],
    species: [
      { scientificName: 'Platax teira', commonEn: 'Tame longfin batfish', commonKo: '강철초 제비활치 무리', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green sea turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Hippocampus bargibanti', commonEn: 'Pygmy seahorse', commonKo: '피그미 해마', category: 'macro', iconKey: 'seahorse' },
    ],
    resorts: [
      { id: 'res-greenisland', name: 'Blue Safari Diving Center Green Island (남료)', agencyBadge: 'PADI 5★ IDC', googlePlaceId: 'ChIJ-greenisland', mapsQuery: 'Blue Safari Diving Center Green Island Taitung Taiwan', lat: 22.672, lng: 121.471, priceFromUsd: 82, communityAvgUsd: 78, communityReviews: 244, specialties: ['Boat & Shore Packages', 'Nitrox'] },
      { id: 'res-tw-oceanian', name: 'Oceanian & Куба Green Island Dive Hostel', agencyBadge: 'SSI · AIDA Freedive', googlePlaceId: 'ChIJ-tw-oceanian', mapsQuery: 'Green Island Scuba Freediving Taitung Taiwan', lat: 22.6655, lng: 121.4735, priceFromUsd: 78, communityAvgUsd: 75, communityReviews: 192, specialties: ['Steel Reef Boat', 'Freediving Photography'] },
      { id: 'res-tw-fireisland', name: 'huoshaodao Dive Resort Lüdao', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-tw-ludao', mapsQuery: 'Shilang Diving Center Green Island Taiwan', lat: 22.6562, lng: 121.4742, priceFromUsd: 80, communityAvgUsd: 76, communityReviews: 158, specialties: ['Shilang Shore 1min'] },
    ],
  },
  {
    id: 'taiwan-xiaoliuqiu',
    nameKo: '대만 샤오류추 / 소유구 (바다거북 1,000마리 섬)',
    nameEn: 'Xiaoliuqiu / Liuqiu Island',
    provinceKo: '가오슝 1시간 (핑둥현 동강 페리 20분)',
    countryCode: 'TW',
    countryKo: '대만',
    countryEn: 'Taiwan',
    continent: 'Asia',
    lat: 22.3418,
    lng: 120.3698,
    defaultZoom: 13,
    tempRangeC: '24~29°C (한겨울에도 25°C!)',
    bestMonths: '연중 (북동계절풍을 산맥이 막아 겨울 11~4월 오히려 최고 평온!)',
    ecosystemKo: '가오슝 공항에서 1시간 반 — 면적 6.8km² 작은 산호섬 주변에 800~1,000마리 푸른바다거북이 상주하는 거북이 천국',
    ecosystemEn: 'Winter-sheltered coral island 1.5h from Kaohsiung with one of Earth highest densities of green sea turtles',
    ecosystemTags: ['한겨울 수온 25°C 무풍섬', '1회 입수 거북이 10~20마리', '가오슝 공항 1.5시간', '스쿠버 & 프리다이빙 성지'],
    sites: [
      { slug: 'vase-rock', subZone: '북부 비치', name: 'Vase Rock & Beauty Cave (화병암 · 미인동)', lat: 22.3562, lng: 120.3812, depthRange: '4~18m', current: 'calm', siteType: 'Coral Trench & Turtle Grazing Reef', agencyLevel: 'Open Water · Freedive', highlights: ['해초 뜯는 푸른바다거북 15+마리(5m 거리 유지 법규 준수!)'] },
      { slug: 'shanfu-shipwreck', subZone: '서부 보트·비치', name: 'Shanfu Wreck & Netting Platform (산복 어초 침선)', lat: 22.3412, lng: 120.3625, depthRange: '10~32m', current: 'calm', siteType: 'Artificial Wrecks & Deep Buoy', agencyLevel: 'Open Water+ · Freedive', highlights: ['침선 군락과 40m 프리다이빙 트레이닝 라인'] },
      { slug: 'lobster-cave', subZone: '동남부 드리프트', name: 'Lobster Cave & Venice Beach (용하동)', lat: 22.3468, lng: 120.3865, depthRange: '8~26m', current: 'moderate', siteType: 'Soft Coral Drift Reef', agencyLevel: 'Open Water+', highlights: ['부채산호 협곡과 거대 자이언트 거북'] },
    ],
    species: [
      { scientificName: 'Chelonia mydas', commonEn: 'Xiaoliuqiu resident green turtle', commonKo: '샤오류추 상주 푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Amphiprion clarkii', commonEn: 'Anemonefish', commonKo: '흰동가리', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Gymnothorax javanicus', commonEn: 'Giant moray', commonKo: '자이언트 곰치', category: 'fish', iconKey: 'moray' },
    ],
    resorts: [
      { id: 'res-xlq-1', name: 'Greenhouse & Liuqiu Dive Center (류추 다이브)', agencyBadge: 'PADI 5★ · AIDA', googlePlaceId: 'ChIJ-tw-xlq', mapsQuery: 'Liuqiu Dive Center Xiaoliuqiu Pingtung Taiwan', lat: 22.345, lng: 120.378, priceFromUsd: 72, communityAvgUsd: 68, communityReviews: 312, specialties: ['한국어·영어 가능', 'Shanfu Boat & Shore'] },
      { id: 'res-xlq-deepblue', name: 'Deep Soul Freediving & Scuba Xiaoliuqiu', agencyBadge: 'AIDA · Molchanovs · SSI', googlePlaceId: 'ChIJ-tw-deepsoul', mapsQuery: 'Xiaoliuqiu Freediving Center Pingtung Taiwan', lat: 22.3425, lng: 120.3685, priceFromUsd: 65, communityAvgUsd: 62, communityReviews: 268, specialties: ['수중 거북이 프로필 촬영', '딥라인 부이'] },
      { id: 'res-xlq-island', name: 'Island Dive Xiaoliuqiu (小琉球島人潛水)', agencyBadge: 'PADI 5★', googlePlaceId: 'ChIJ-tw-islandxlq', mapsQuery: 'Island Dive Xiaoliuqiu Pingtung Taiwan', lat: 22.3485, lng: 120.3795, priceFromUsd: 74, communityAvgUsd: 70, communityReviews: 215, specialties: ['Electric Scooter + Dive Package'] },
      { id: 'res-xlq-Lazy', name: 'Lazy Dive Center Liuqiu (居琉潛水)', agencyBadge: 'PADI 5★ Hostel', googlePlaceId: 'ChIJ-tw-juliu', mapsQuery: 'Ju Liu Diving Hostel Xiaoliuqiu Taiwan', lat: 22.3502, lng: 120.3762, priceFromUsd: 70, communityAvgUsd: 68, communityReviews: 284, specialties: ['Young Backpacker Vibe', 'Eco Sunblock'] },
    ],
  },
  {
    id: 'taiwan-lanyu',
    nameKo: '대만 란위 (오키드 아일랜드 — 시야 50m 팔대만 난파선)',
    nameEn: 'Lanyu / Orchid Island',
    provinceKo: '타이둥현 란위 (다우족 전통섬)',
    countryCode: 'TW',
    countryKo: '대만',
    countryEn: 'Taiwan',
    continent: 'Asia',
    lat: 22.0568,
    lng: 121.5462,
    defaultZoom: 12,
    tempRangeC: '24~29°C',
    bestMonths: '4~10월',
    ecosystemKo: '대만 최고 수중 시야 50m+ 외해 화산섬 — 1983년 침몰한 100m 한국 화물선 팔대만 난파선과 친근한 바다뱀',
    ecosystemEn: 'Taiwan clearest 50m+ Kuroshio waters featuring the 100m Eight Generation Bay Wreck & volcanic arches',
    ecosystemTags: ['대만 최고 시야 50m+', '100m 팔대만 대형 난파선', '줄무늬 바다뱀 서식지', '옥녀암 화산 아치'],
    sites: [
      { slug: 'lanyu-eight-generation', name: 'Badaiwan / Eight Generation Bay Wreck (팔대만 100m 침선)', lat: 22.0258, lng: 121.5582, depthRange: '21~39m', current: 'strong', siteType: '100m Korean Timber Shipwreck', agencyLevel: 'AOW + Nitrox', highlights: ['50m 시야 속에 통째로 한눈에 들어오는 거대 선체·마스트'] },
      { slug: 'lanyu-jade-girl', name: 'Jade Girl Rock & Warship Rock (옥녀암 · 군함암)', lat: 22.0812, lng: 121.5421, depthRange: '8~32m', current: 'moderate', siteType: 'Basalt Canyon & Swim-through', agencyLevel: 'Open Water+', highlights: ['웅장한 수중 협곡과 피그미 해마·바다뱀'] },
    ],
    species: [
      { scientificName: 'Laticauda colubrina', commonEn: 'Banded sea krait', commonKo: '란위 줄무늬 바다뱀', category: 'fish', iconKey: 'moray', isHazardous: true },
      { scientificName: 'Caranx ignobilis', commonEn: 'Giant trevally', commonKo: '자이언트 트레발리', category: 'fish', iconKey: 'barracuda' },
      { scientificName: 'Hippocampus bargibanti', commonEn: 'Pygmy seahorse', commonKo: '피그미 해마', category: 'macro', iconKey: 'seahorse' },
    ],
    resorts: [
      { id: 'res-lanyu-1', name: 'Teconly & Blue Ocean Lanyu Dive Center (藍海屋)', agencyBadge: 'PADI 5★ · Tech', googlePlaceId: 'ChIJ-tw-lanyu', mapsQuery: 'Blue Ocean House Dive Resort Lanyu Orchid Island Taiwan', lat: 22.048, lng: 121.551, priceFromUsd: 88, communityAvgUsd: 84, communityReviews: 183, specialties: ['팔대만 난파선 전용 보트', '숙소·스쿠터 패키지'] },
      { id: 'res-ly-dongqing', name: 'Lanyu Dive & Badaiwan Hostel', agencyBadge: 'SSI · AIDA', googlePlaceId: 'ChIJ-tw-lanyudive', mapsQuery: 'Lanyu Diving Center Hongtou Taitung Taiwan', lat: 22.0295, lng: 121.5545, priceFromUsd: 85, communityAvgUsd: 80, communityReviews: 142, specialties: ['50m Vis Freedive & Boat'] },
    ],
  },
  {
    id: 'taiwan-kenting',
    nameKo: '대만 컨딩 국립공원 (허우비후 · 독립초)',
    nameEn: 'Kenting National Park (Houbihu)',
    provinceKo: '핑둥현 최남단 컨딩 (가오슝 2시간)',
    countryCode: 'TW',
    countryKo: '대만',
    countryEn: 'Taiwan',
    continent: 'Asia',
    lat: 21.9425,
    lng: 120.7455,
    defaultZoom: 12,
    tempRangeC: '23~29°C',
    bestMonths: '연중 (4~5월 산호 대산란 나이트 다이빙 스펙터클!)',
    ecosystemKo: '대만 본섬 최남단 루손 해협 국립공원 — 해변에서 걸어 들어가는 연질·경질 산호밭과 외해 독립초 바라쿠다',
    ecosystemEn: 'Taiwan mainland southernmost coral park famous for spring mass coral spawning & Dulichao pinnacle',
    ecosystemTags: ['가오슝 육로 직행', '봄철 산호 대산란 성지', '독립초 부채산호 암봉', '비치·보트 전천후'],
    sites: [
      { slug: 'kenting-outlet-houbihu', name: 'Houbihu Outlet & Feed Zone (출수구 · 사료구)', lat: 21.9335, lng: 120.7465, depthRange: '5~22m', current: 'calm', siteType: 'Protected Coral Bay', agencyLevel: 'Open Water · Freedive', highlights: ['거대 청색 비늘돔(앵무고기)·바다거북·누디브랜치 천국'] },
      { slug: 'kenting-dulichao', name: 'Independent Reef / Dulichao (독립초 외해 암봉)', lat: 21.9125, lng: 120.7585, depthRange: '18~38m', current: 'strong', siteType: 'Current-Swept Gorgonian Pinnacle', agencyLevel: 'AOW', highlights: ['붉은 부채산호 숲과 바라쿠다·잭피쉬 무리'] },
    ],
    species: [
      { scientificName: 'Scarus ghobban', commonEn: 'Blue-barred parrotfish', commonKo: '컨딩 청색 비늘돔(패롯피쉬)', category: 'fish', iconKey: 'clownfish' },
      { scientificName: 'Chelonia mydas', commonEn: 'Green sea turtle', commonKo: '푸른바다거북', category: 'turtle', iconKey: 'turtle', isProtected: true },
      { scientificName: 'Chromodoris orientalis', commonEn: 'Nudibranch', commonKo: '컨딩 갯민숭달팽이', category: 'macro', iconKey: 'nudibranch' },
    ],
    resorts: [
      { id: 'res-kt-taiwandive', name: 'Taiwan Dive Center (TDC 대만잠수 컨딩 본점)', agencyBadge: 'PADI 5★ CDC · B Corp', googlePlaceId: 'ChIJ-tw-tdckenting', mapsQuery: 'Taiwan Dive Center Houbihu Hengchun Pingtung', lat: 21.9465, lng: 120.7435, priceFromUsd: 82, communityAvgUsd: 78, communityReviews: 465, specialties: ['1980 설립 대만 대표 CDC', '전용 보트 & 리조트'] },
      { id: 'res-kt-ctdiver', name: 'CTdiver &南青潛水 Nan Ching Dive Center', agencyBadge: 'PADI 5★ IDC', googlePlaceId: 'ChIJ-tw-ctdiver', mapsQuery: 'CTdiver Hengchun Kenting Pingtung Taiwan', lat: 21.9512, lng: 120.7445, priceFromUsd: 78, communityAvgUsd: 75, communityReviews: 312, specialties: ['Dulichao Boat', 'Nitrox & Tech'] },
    ],
  },
];

function dedupeRegionsById(regions: WorldDiveRegion[]): WorldDiveRegion[] {
  const seen = new Set<string>();
  const out: WorldDiveRegion[] = [];
  for (const r of regions) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    const osmExtra = OSM_PUBLIC_DIVE_SUPPLEMENT[r.id];
    if (osmExtra) {
      out.push({
        ...r,
        sites: [...r.sites, ...osmExtra.sites],
        resorts: [...r.resorts, ...osmExtra.resorts],
      });
    } else {
      out.push(r);
    }
  }
  return out;
}

/**
 * 129 Global Dive Regions across 65+ Countries & all 6 Continents
 * (Zero duplicate IDs, granular Jeju & Korea island points, PADI/SSI/TDI/AIDA resorts & liveaboard sites)
 */
export const WORLD_DIVE_REGIONS: WorldDiveRegion[] = dedupeRegionsById([
  ...CORE_KOREA_EAST_ASIA_REGIONS,
  ...SEA_INDIAN_REDSEA_AFRICA_REGIONS,
  ...EXTRA_WORLD_DIVE_REGIONS,
]);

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
