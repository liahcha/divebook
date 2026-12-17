import { computeExitTime } from './world-dive-db';
import type {
  BuddyTag,
  CommunityContribution,
  DevAccountProfile,
  DiverTrack,
  DiveRecord,
  EntryType,
  FreediveDiscipline,
  GasMixType,
  StampDesign,
  StampEmblem,
  StampInk,
  StampRecord,
  StampRequestRecord,
  StampShape,
} from './types';

export const DIVE_AGENCIES_BY_TRACK: Record<DiverTrack, { labelKo: string; agencies: string[]; levels: string[] }> = {
  recreational: {
    labelKo: '레크레이셔널 스쿠버',
    agencies: ['PADI', 'SSI', 'NAUI', 'CMAS', 'SDI', 'RAID', 'BSAC'],
    levels: ['Open Water', 'Advanced OW', 'Rescue Diver', 'Divemaster', 'OWSI / Instructor', 'Course Director'],
  },
  technical: {
    labelKo: '테크니컬 다이빙',
    agencies: ['TDI', 'GUE', 'IANTD', 'PADI TecRec', 'SSI XR', 'RAID Tech', 'PSAI'],
    levels: ['Intro to Tech / GUE Fundies', 'Advanced Nitrox & Deco', 'Extended Range', 'Trimix Diver', 'Full Cave / Wreck', 'CCR Diver', 'Tech Instructor'],
  },
  freedive: {
    labelKo: '프리다이빙',
    agencies: ['AIDA', 'Molchanovs', 'PADI Freediver', 'SSI Freediving', 'Apnea Academy', 'CMAS Apnea'],
    levels: ['Level 1 / Wave 1', 'AIDA 2 / Wave 2', 'AIDA 3 / Wave 3', 'AIDA 4 / Master', 'Freediving Instructor', 'Instructor Trainer'],
  },
};

export const SEED_COMMUNITY_CONTRIBUTIONS: CommunityContribution[] = [
  {
    id: 'contrib-map-manta',
    kind: 'site_map',
    targetId: 'manta-point',
    targetName: 'Manta Point (Nusa Penida)',
    regionName: '누사 페니다',
    authorId: 'inst-daniel',
    authorName: 'Daniel K.',
    authorHandle: '@daniel_inst',
    authorIsPro: true,
    imageUrl: '/demo/dive-manta.webp',
    note: '클리닝 스테이션 바위(12m) 주변 서지 주의 · 남동쪽 수직 월 따라 진입 시 만타 확률 최고',
    depthNote: '8~22m · 클리닝 스테이션 12m',
    approvals: ['u-a', 'u-b', 'u-c'],
    rejections: [],
    weightedScore: 4,
    status: 'verified',
    createdAtMs: Date.UTC(2026, 11, 10, 4, 0, 0),
  },
  {
    id: 'contrib-map-seopseom',
    kind: 'site_map',
    targetId: 'munseom-hangaechang',
    targetName: '서귀포 문섬 한개창',
    regionName: '제주 서귀포',
    authorId: 'buddy-minsu',
    authorName: '김민수',
    authorHandle: '@minsu_dive',
    authorIsPro: false,
    imageUrl: '/demo/dive-jeju-coral.webp',
    note: '직벽 14~22m 구간 분홍 연산호 군락 밀집 · 썰물 조류 전환 시 직벽 밀착 이동 추천',
    depthNote: '10~28m · 분홍 연산호 16m',
    approvals: ['u-a', 'u-b'],
    rejections: [],
    weightedScore: 2,
    status: 'pending',
    createdAtMs: Date.UTC(2026, 11, 13, 9, 30, 0),
  },
  {
    id: 'contrib-photo-turtle',
    kind: 'species_photo',
    targetId: 'ct-green-turtle',
    targetName: '푸른바다거북 (Green Sea Turtle)',
    regionName: '보홀 발리카삭',
    authorId: 'buddy-lucia',
    authorName: 'Lucía M.',
    authorHandle: '@lucia_uw',
    authorIsPro: false,
    imageUrl: '/demo/dive-turtle.webp',
    note: '발리카삭 얕은 수초 지대 7m에서 해초를 뜯고 있던 개체입니다.',
    depthNote: '7m · 시야 22m',
    approvals: ['u-a', 'u-b'],
    rejections: [],
    weightedScore: 2,
    status: 'pending',
    createdAtMs: Date.UTC(2026, 11, 14, 2, 15, 0),
  },
  {
    id: 'contrib-photo-shark',
    kind: 'species_photo',
    targetId: 'pg-greyreef',
    targetName: '그레이 리프 샤크 (Grey Reef Shark)',
    regionName: '팔라우 블루코너',
    authorId: 'buddy-kenji',
    authorName: 'Kenji S.',
    authorHandle: '@kenji_photo',
    authorIsPro: false,
    imageUrl: '/demo/dive-palau-sharks.webp',
    note: '블루코너 18m 리프 훅 걸고 촬영한 그레이 리프 샤크 순찰 장면',
    depthNote: '18m · 강한 인커밍 조류',
    approvals: ['u-a', 'u-b', 'u-c'],
    rejections: [],
    weightedScore: 3,
    status: 'verified',
    createdAtMs: Date.UTC(2026, 11, 11, 6, 0, 0),
  },
];

export const DEV_BUDDY_FRIENDS: Array<{
  handle: string;
  displayName: string;
  agency: string;
  level: string;
  sampleNote: string;
  samplePhoto?: string;
}> = [
  {
    handle: '@minsu_dive',
    displayName: '김민수',
    agency: 'PADI',
    level: 'MSDT',
    sampleNote: '클리닝 스테이션에서 만타 3마리가 머리 위로 지나갈 때 심장이 멎는 줄 알았어요!',
    samplePhoto: '/demo/dive-manta.webp',
  },
  {
    handle: '@lucia_uw',
    displayName: 'Lucía M.',
    agency: 'SSI',
    level: 'AOW',
    sampleNote: '조류가 부드러워서 산호 정원을 천천히 유영하며 거북이랑 눈을 맞췄어요.',
    samplePhoto: '/demo/dive-turtle.webp',
  },
  {
    handle: '@daniel_inst',
    displayName: 'Daniel K.',
    agency: 'SSI',
    level: 'Instructor',
    sampleNote: '팀 전체 중성부력 완벽! 안전정지 3분 동안 파란 빛내림이 정말 예뻤습니다.',
    samplePhoto: '/demo/dive-palau-sharks.webp',
  },
  {
    handle: '@hana_free',
    displayName: '이하늘',
    agency: 'AIDA',
    level: 'AIDA 3',
    sampleNote: '수면 휴식 호흡이 깊어져서 이퀄라이징이 아주 편안하게 풀린 세션이었어요.',
    samplePhoto: '/demo/dive-freedive.webp',
  },
  {
    handle: '@kenji_photo',
    displayName: 'Kenji S.',
    agency: 'NAUI',
    level: 'Master',
    sampleNote: '광각 렌즈로 정어리 떼 실루엣과 연산호 색감을 한 컷에 담았습니다.',
    samplePhoto: '/demo/dive-sardines.webp',
  },
  {
    handle: '@seoyeon_kr',
    displayName: '박서연',
    agency: 'PADI',
    level: 'Rescue',
    sampleNote: '서귀포 분홍 연산호 군락이 햇살을 받아서 환상적이었어요.',
    samplePhoto: '/demo/dive-jeju-coral.webp',
  },
];

export function buildLinkedBuddyTag(
  friend: { handle: string; displayName: string; agency?: string; level?: string; sampleNote?: string; samplePhoto?: string },
  diveCtx: { id: string; num: number; site: string; depthM: number; durationMin: number; species: string[] },
): BuddyTag {
  const cleanHandle = friend.handle.startsWith('@') ? friend.handle : `@${friend.handle}`;
  return {
    handle: cleanHandle,
    displayName: friend.displayName,
    agency: friend.agency ?? 'PADI',
    level: friend.level ?? 'AOW',
    linkedDiveId: `${diveCtx.id}-buddy-${cleanHandle.replace('@', '')}`,
    linkedDiveSummary: {
      diveNum: Math.max(12, diveCtx.num + 28),
      depthM: Number(Math.max(5, diveCtx.depthM - 0.6).toFixed(1)),
      durationMin: diveCtx.durationMin,
      note: friend.sampleNote ?? `${diveCtx.site}에서 함께한 멋진 다이빙! 다음 투어도 같이 가요.`,
      species: diveCtx.species,
      photoPreviewUrl: friend.samplePhoto,
      stampedBy: 'Daniel K. · Penida Blue Dive',
    },
  };
}

export const DEV_DIVER_ID = '11111111-1111-4111-8111-111111111111';
export const DEV_DIVER_OW_ID = '11111111-2222-4111-8111-111111111112';
export const DEV_DIVER_ADV_ID = '11111111-3333-4111-8111-111111111113';
export const DEV_INSTRUCTOR_ID = '22222222-2222-4222-8222-222222222222';
export const DEV_RESORT_ID = '33333333-3333-4333-8333-333333333333';

export type DevAccountKey = 'diver' | 'diver_openwater' | 'diver_advanced' | 'instructor' | 'resort';

export const DEV_ACCOUNTS: Record<DevAccountKey, DevAccountProfile> = {
  diver: {
    id: DEV_DIVER_ID,
    email: 'dev.free@divebook.app',
    displayName: '지원 (무료 플랜)',
    handle: '@jiwon_free',
    avatarUrl: '/demo/diver-avatar.webp',
    bio: '만타와 연산호를 사랑하는 스쿠버 & 프리다이버',
    certNumber: 'PADI-26018492',
    language: 'ko',
    logCount: 150,
    mbti: 'ENFP',
    budgetStyle: 'value',
    gender: 'female',
    drinking: 'light',
    smoking: 'non_smoker',
    companionRegistered: false,
    role: 'diver',
    preferredMode: 'scuba',
    diverTracks: ['recreational', 'freedive'],
    licenses: [
      { id: 'lic-1', track: 'recreational', agency: 'PADI', level: 'Rescue Diver', certNumber: 'PADI-26018492' },
      { id: 'lic-3', track: 'freedive', agency: 'AIDA', level: 'AIDA 3', certNumber: 'AIDA-KR-9142' },
    ],
    subscriptionPlan: 'free',
    agency: 'PADI / AIDA',
    level: 'Rescue · AIDA 3',
    isInstructor: false,
    instructorVerified: false,
    xp: 4820,
    levelNum: 33,
    pearls: 420,
    bubuStage: 4,
    quizStreakDays: 14,
    logStreakWeeks: 8,
    tanks: 5,
  },
  diver_openwater: {
    id: DEV_DIVER_OW_ID,
    email: 'dev.openwater@divebook.app',
    displayName: '지원 (오픈워터 플랜)',
    handle: '@jiwon_ow',
    avatarUrl: '/demo/diver-avatar.webp',
    bio: '컴퓨터 연동 + 전세계 도감·지형도로 여행하는 다이버',
    certNumber: 'PADI-26018492',
    language: 'ko',
    logCount: 150,
    mbti: 'INFJ',
    budgetStyle: 'balanced',
    gender: 'female',
    drinking: 'moderate',
    smoking: 'non_smoker',
    companionRegistered: true,
    role: 'diver',
    preferredMode: 'scuba',
    diverTracks: ['recreational', 'freedive'],
    licenses: [
      { id: 'lic-ow-1', track: 'recreational', agency: 'PADI', level: 'Advanced OW', certNumber: 'PADI-26018492' },
      { id: 'lic-ow-2', track: 'freedive', agency: 'AIDA', level: 'AIDA 3', certNumber: 'AIDA-KR-9142' },
    ],
    subscriptionPlan: 'openwater_monthly',
    agency: 'PADI / AIDA',
    level: 'AOW · AIDA 3',
    isInstructor: false,
    instructorVerified: false,
    xp: 5120,
    levelNum: 35,
    pearls: 560,
    bubuStage: 4,
    quizStreakDays: 18,
    logStreakWeeks: 10,
    tanks: 5,
  },
  diver_advanced: {
    id: DEV_DIVER_ADV_ID,
    email: 'dev.advanced@divebook.app',
    displayName: '지원 (어드밴스드 플랜)',
    handle: '@jiwon_adv',
    avatarUrl: '/demo/diver-avatar.webp',
    bio: '테크니컬 감압 · 프리다이빙 딥 · 전세계 대물 투어 다이버',
    certNumber: 'TDI-884102',
    language: 'ko',
    logCount: 150,
    mbti: 'ENTJ',
    budgetStyle: 'premium',
    gender: 'female',
    drinking: 'light',
    smoking: 'non_smoker',
    companionRegistered: true,
    role: 'diver',
    preferredMode: 'scuba',
    diverTracks: ['recreational', 'technical', 'freedive'],
    licenses: [
      { id: 'lic-adv-1', track: 'recreational', agency: 'PADI', level: 'Rescue Diver', certNumber: 'PADI-26018492' },
      { id: 'lic-adv-2', track: 'technical', agency: 'TDI', level: 'Advanced Nitrox & Deco', certNumber: 'TDI-884102' },
      { id: 'lic-adv-3', track: 'freedive', agency: 'AIDA', level: 'AIDA 3', certNumber: 'AIDA-KR-9142' },
    ],
    subscriptionPlan: 'advanced_annual',
    agency: 'PADI / TDI / AIDA',
    level: 'Rescue · Deco · AIDA 3',
    isInstructor: false,
    instructorVerified: false,
    xp: 6250,
    levelNum: 42,
    pearls: 890,
    bubuStage: 5,
    quizStreakDays: 24,
    logStreakWeeks: 14,
    tanks: 5,
  },
  instructor: {
    id: DEV_INSTRUCTOR_ID,
    email: 'dev.instructor@divebook.app',
    displayName: 'Daniel K. (Dev 강사)',
    handle: '@daniel_inst',
    bio: '누사 페니다 · 제주 활동 SSI 인스트럭터 (5,200+ 로그)',
    certNumber: 'SSI-INST-90421',
    language: 'ko',
    role: 'instructor',
    preferredMode: 'scuba',
    agency: 'SSI',
    level: 'Instructor',
    isInstructor: true,
    instructorVerified: true,
    xp: 6450,
    levelNum: 44,
    pearls: 680,
    bubuStage: 5,
    quizStreakDays: 21,
    logStreakWeeks: 12,
    tanks: 5,
  },
  resort: {
    id: DEV_RESORT_ID,
    email: 'dev.resort@divebook.app',
    displayName: 'Penida Blue Dive (리조트)',
    handle: '@penida_blue',
    bio: 'Nusa Penida PADI 5★ Eco Dive Center · 매일 만타 보트 출항',
    certNumber: 'PADI-S28491',
    language: 'ko',
    role: 'resort',
    preferredMode: 'scuba',
    agency: 'PADI 5★',
    level: 'Dive Center Partner',
    isInstructor: true,
    instructorVerified: true,
    xp: 8100,
    levelNum: 55,
    pearls: 950,
    bubuStage: 5,
    quizStreakDays: 30,
    logStreakWeeks: 20,
    tanks: 5,
  },
};

export const DEV_INSTRUCTOR_STAMP_DESIGN: StampDesign = {
  shape: 'circle',
  border: 'double',
  ink: 'coral',
  emblem: 'manta',
  topText: 'DANIEL K.',
  bottomText: 'SSI INSTRUCTOR',
  texture: 2,
  signature: true,
  sigPath: 'M 32 76 Q 48 64 56 75 T 84 71',
};

interface TourTemplate {
  tourId: string;
  tourName: string;
  region: string;
  country: string;
  sites: Array<{ site: string; lat: number; lng: number; temp: number; vis: number; theme: DiveRecord['photoTheme'] }>;
  suit: string;
  weightKg: number;
  gasMix: GasMixType;
  o2Pct: number;
  entryType: EntryType;
}

const TOURS: TourTemplate[] = [
  {
    tourId: 'tour-2026-12-penida',
    tourName: '2026.12 누사 페니다 만타 투어',
    region: 'Nusa Penida',
    country: 'ID',
    sites: [
      { site: 'Manta Point', lat: -8.80216, lng: 115.54431, temp: 26, vis: 20, theme: 'manta' },
      { site: 'Crystal Bay', lat: -8.7145, lng: 115.4581, temp: 22, vis: 25, theme: 'deep' },
      { site: 'SD Point', lat: -8.6712, lng: 115.5124, temp: 27, vis: 22, theme: 'reef' },
    ],
    suit: '3mm 풀슈트',
    weightKg: 4,
    gasMix: 'EAN32',
    o2Pct: 32,
    entryType: 'boat',
  },
  {
    tourId: 'tour-2026-10-jeju',
    tourName: '2026.10 제주 서귀포 연산호 투어',
    region: 'Jeju',
    country: 'KR',
    sites: [
      { site: '문섬 한개창', lat: 33.2269, lng: 126.5653, temp: 21, vis: 14, theme: 'kelp' },
      { site: '범섬 본섬', lat: 33.2175, lng: 126.5162, temp: 20, vis: 15, theme: 'wall' },
      { site: '섶섬 작은한개창', lat: 33.2298, lng: 126.6012, temp: 21, vis: 13, theme: 'sunset' },
    ],
    suit: '5mm 풀슈트',
    weightKg: 6,
    gasMix: 'AIR',
    o2Pct: 21,
    entryType: 'boat',
  },
  {
    tourId: 'tour-2026-08-okinawa',
    tourName: '2026.08 오키나와 케라마 블루 투어',
    region: 'Okinawa',
    country: 'JP',
    sites: [
      { site: 'Zamami Reef', lat: 26.2289, lng: 127.3025, temp: 28, vis: 30, theme: 'reef' },
      { site: 'Aka Island Coral', lat: 26.1971, lng: 127.2799, temp: 28, vis: 28, theme: 'sunset' },
    ],
    suit: '3mm 풀슈트',
    weightKg: 4,
    gasMix: 'EAN32',
    o2Pct: 32,
    entryType: 'boat',
  },
  {
    tourId: 'tour-2026-05-palau',
    tourName: '2026.05 팔라우 리브어보드',
    region: 'Palau',
    country: 'PW',
    sites: [
      { site: 'Blue Corner', lat: 7.1362, lng: 134.2211, temp: 29, vis: 32, theme: 'wall' },
      { site: 'German Channel', lat: 7.1145, lng: 134.2591, temp: 29, vis: 26, theme: 'manta' },
      { site: 'Ulong Channel', lat: 7.2899, lng: 134.2504, temp: 29, vis: 28, theme: 'deep' },
    ],
    suit: '3mm 쇼티',
    weightKg: 3,
    gasMix: 'EAN32',
    o2Pct: 32,
    entryType: 'liveaboard',
  },
  {
    tourId: 'tour-2026-03-moalboal',
    tourName: '2026.03 세부 모알보알 정어리 투어',
    region: 'Moalboal',
    country: 'PH',
    sites: [
      { site: 'Pescador Island', lat: 9.9244, lng: 123.3426, temp: 28, vis: 24, theme: 'deep' },
      { site: 'Panagsama Wall', lat: 9.9511, lng: 123.3652, temp: 28, vis: 20, theme: 'wall' },
    ],
    suit: '3mm 풀슈트',
    weightKg: 4,
    gasMix: 'AIR',
    o2Pct: 21,
    entryType: 'shore',
  },
  {
    tourId: 'tour-2026-01-sipadan',
    tourName: '2026.01 시파단 바라쿠다 투어',
    region: 'Sipadan',
    country: 'MY',
    sites: [
      { site: 'Barracuda Point', lat: 4.1149, lng: 118.6288, temp: 29, vis: 27, theme: 'reef' },
      { site: 'South Point', lat: 4.1088, lng: 118.6261, temp: 29, vis: 25, theme: 'sunset' },
    ],
    suit: '3mm 풀슈트',
    weightKg: 4,
    gasMix: 'EAN32',
    o2Pct: 32,
    entryType: 'drift',
  },
];

const STORY_POOL: Array<[string, string, string]> = [
  ['물속이 조용해지는 순간', '거대한 만타 그림자가 머리 위를 스쳤다', '숨을 아껴 쓰고 싶었던 7분'],
  ['햇살이 모래 바닥에 춤췄다', '청소놀래기들이 바쁘게 움직였다', '잔압 65bar 여유 있게 안전정지 완료'],
  ['조류에 몸을 맡기고 날아갔다', '산호 언덕 너머 거북이 두 마리', 'EAN32 덕에 20m 대 체류가 아주 편했다'],
  ['연산호 숲이 분홍빛으로 흔들렸다', '시야가 트이며 푸른 벽이 열렸다', '출수 후 보트 위 따뜻한 차가 최고'],
  ['호흡을 가다듬고 천천히 하강했다', '20m를 지나며 온몸이 가벼워졌다', '이퀄라이징이 매끄러웠던 버디 세션'],
  ['부이 라인을 따라 고요하게 내려갔다', '수면 휴식 때 본 하늘이 눈부셨다', '기록보다 편안함이 좋았던 하루'],
];

const MOOD_SETS = [['감동', '평온'], ['평온'], ['추움', '조류'], ['놀람', '집중'], ['집중', '평온']];
const SPECIES_SETS = [
  ['Reef manta ray', 'Cleaner wrasse'],
  ['Green turtle', 'Clown anemonefish'],
  ['Oceanic sunfish', 'Cleaner wrasse'],
  ['Nudibranch', 'Pygmy seahorse'],
  ['Hawksbill turtle', 'Bamboo shark'],
  ['Wobbegong shark', 'Green turtle'],
];
const FREEDIVE_DISCIPLINES: FreediveDiscipline[] = ['CWT', 'FIM', 'STA', 'DYN'];
const COMPUTERS = ['Shearwater Perdix 2', 'Suunto D5', 'Garmin Descent Mk3', undefined];

const DEMO_PHOTOS: Record<number, string> = {
  0: '/demo/dive-freedive.webp',
  1: '/demo/dive-manta.webp',
  2: '/demo/dive-turtle.webp',
  3: '/demo/dive-jeju-coral.webp',
  4: '/demo/dive-palau-sharks.webp',
  5: '/demo/dive-sardines.webp',
};

/**
 * Generates deterministic 150 realistic dives grouped cleanly into 6 real Tours:
 * - 100 Scuba dives + 50 Freedive sessions
 * - Includes 6 real editorial underwater photos on the newest logs & automatic exitTime.
 */
export function generateDevDiverDives(baseNowMs = Date.UTC(2026, 11, 14, 5, 0, 0)): DiveRecord[] {
  const dives: DiveRecord[] = [];
  const total = 150;

  for (let i = 0; i < total; i++) {
    const num = total - i;
    const isFreedive = i % 3 === 0;
    const mode = isFreedive ? 'freedive' : 'scuba';
    const tour = TOURS[Math.min(TOURS.length - 1, Math.floor(i / 25))];
    const siteInfo = tour.sites[i % tour.sites.length];
    const timestampMs = baseNowMs - (i + 1) * 36 * 3_600_000;
    const date = new Date(timestampMs).toISOString().slice(0, 10);

    let depthM = Number((14 + ((i * 7) % 16) + ((i % 5) * 0.2)).toFixed(1));
    let avgDepthM = Number((depthM * 0.66).toFixed(1));
    let durationMin = 40 + ((i * 3) % 18);
    let freediveDiscipline: FreediveDiscipline | undefined;
    let freediveValue: number | undefined;
    let buddyPresent = true;

    if (mode === 'freedive') {
      freediveDiscipline = FREEDIVE_DISCIPLINES[Math.floor(i / 3) % 4];
      if (freediveDiscipline === 'CWT') {
        depthM = Number((18 + ((i * 3) % 21)).toFixed(1));
        freediveValue = -depthM;
      } else if (freediveDiscipline === 'FIM') {
        depthM = Number((15 + ((i * 2) % 17)).toFixed(1));
        freediveValue = -depthM;
      } else if (freediveDiscipline === 'STA') {
        depthM = 1.2;
        freediveValue = 165 + ((i * 7) % 90);
      } else {
        depthM = 2.0;
        freediveValue = 50 + ((i * 5) % 40);
      }
      avgDepthM = depthM;
      durationMin = 45;
      if (i === 9 || i === 27) buddyPresent = false;
    }

    const entryTime = i % 2 === 0 ? '09:15' : '13:30';
    const exitTime = computeExitTime(entryTime, durationMin);
    const compModel = COMPUTERS[i % COMPUTERS.length];
    const pad = String(num).padStart(4, '0');
    const diveSpecies = mode === 'scuba' ? SPECIES_SETS[i % SPECIES_SETS.length] : ['Green turtle'];
    const siteName = mode === 'freedive' ? `${siteInfo.site} Buoy` : siteInfo.site;
    const buddies: BuddyTag[] | undefined =
      i < 12
        ? [
            buildLinkedBuddyTag(DEV_BUDDY_FRIENDS[i % DEV_BUDDY_FRIENDS.length], {
              id: `d${num}`,
              num,
              site: siteName,
              depthM,
              durationMin,
              species: diveSpecies,
            }),
            buildLinkedBuddyTag(DEV_BUDDY_FRIENDS[(i + 2) % DEV_BUDDY_FRIENDS.length], {
              id: `d${num}`,
              num,
              site: siteName,
              depthM,
              durationMin,
              species: diveSpecies,
            }),
          ]
        : undefined;
    dives.push({
      id: `d${num}`,
      ownerId: DEV_DIVER_ID,
      offlineClientId: `11111111-1111-4111-8111-00000000${pad}`,
      num,
      mode,
      tourId: tour.tourId,
      tourName: tour.tourName,
      site: siteName,
      region: tour.region,
      country: tour.country,
      lat: siteInfo.lat,
      lng: siteInfo.lng,
      accuracyM: 5 + (i % 6),
      date,
      entryTime,
      exitTime,
      timestampMs,
      depthM,
      avgDepthM,
      durationMin,
      tempC: siteInfo.temp,
      visM: siteInfo.vis,
      startBar: mode === 'scuba' ? 200 : undefined,
      endBar: mode === 'scuba' ? 50 + ((i * 5) % 35) : undefined,
      suit: tour.suit,
      weightKg: tour.weightKg,
      tank: mode === 'scuba' ? '12L 알루미늄' : undefined,
      gasMix: mode === 'scuba' ? tour.gasMix : undefined,
      o2Pct: mode === 'scuba' ? tour.o2Pct : undefined,
      entryType: tour.entryType,
      safetyStop: mode === 'scuba',
      currentLevel: i % 3 === 0 ? 'moderate' : i % 3 === 1 ? 'calm' : 'strong',
      computerModel: compModel,
      story: STORY_POOL[i % STORY_POOL.length],
      moods: MOOD_SETS[i % MOOD_SETS.length],
      species: diveSpecies,
      photoKeys: [],
      photoPreviewUrl: DEMO_PHOTOS[i],
      photoTheme: siteInfo.theme,
      liked: i % 4 === 0,
      source: compModel ? 'computer' : 'manual',
      stampIds: i === 1 ? [`st${i + 1}`, 'st-shop-1'] : i < 16 ? [`st${i + 1}`] : [],
      buddies,
      freediveDiscipline,
      freediveValue,
      buddyPresent,
      synced: true,
    });
  }

  return dives;
}

export function generateDevStamps(dives: DiveRecord[], baseNowMs = Date.UTC(2026, 11, 14, 5, 0, 0)): StampRecord[] {
  const issuers: Array<{
    issuer: string;
    agency: string;
    level: string;
    ink: StampInk;
    emblem: StampEmblem;
    shape: StampShape;
    type: 'instructor' | 'buddy' | 'shop';
  }> = [
    { issuer: 'Daniel K.', agency: 'SSI', level: 'Instructor', ink: 'coral', emblem: 'manta', shape: 'circle', type: 'instructor' },
    { issuer: '김민수', agency: 'PADI', level: 'MSDT', ink: 'forest', emblem: 'coral', shape: 'shield', type: 'instructor' },
    { issuer: 'Kenji S.', agency: 'NAUI', level: 'Instructor', ink: 'sunset', emblem: 'turtle', shape: 'shell', type: 'instructor' },
    { issuer: 'Maria L.', agency: 'SSI', level: 'Divemaster', ink: 'violet', emblem: 'shark', shape: 'hexagon', type: 'instructor' },
    { issuer: 'Penida Blue Dive', agency: 'PADI 5★', level: 'Dive Center', ink: 'aqua', emblem: 'bubble', shape: 'circle', type: 'shop' },
    { issuer: '현우 @hw', agency: 'BUDDY', level: 'Preset', ink: 'navy', emblem: 'fin', shape: 'circle', type: 'buddy' },
  ];

  const base = dives.slice(0, 16).map((d, idx) => {
    const info = issuers[idx % issuers.length];
    return {
      id: `st${idx + 1}`,
      ownerId: DEV_DIVER_ID,
      type: info.type,
      issuer: info.issuer,
      agency: info.agency,
      level: info.level,
      site: d.site,
      country: d.country,
      date: d.date,
      issuedAtMs: baseNowMs - (idx + 1) * 35 * 3_600_000,
      diveId: d.id,
      ink: info.ink,
      emblem: info.emblem,
      shape: info.shape,
      border: idx % 2 === 0 ? 'double' : 'rope',
      state: idx === 15 ? 'revoked' : 'issued',
      message: idx === 15 ? '오발급으로 7일 내 회수됨' : `${d.site} 멋진 다이빙이었어요!`,
    } as StampRecord;
  });

  // Also attach a verified Dive Resort (Shop Owner) stamp on d149 alongside its Instructor stamp
  if (dives[1]) {
    base.push({
      id: 'st-shop-1',
      ownerId: DEV_DIVER_ID,
      type: 'shop',
      issuer: 'Penida Blue Dive',
      agency: 'PADI 5★',
      level: 'Dive Resort',
      site: dives[1].site,
      country: dives[1].country,
      date: dives[1].date,
      issuedAtMs: baseNowMs - 70 * 3_600_000,
      diveId: dives[1].id,
      ink: 'aqua',
      emblem: 'manta',
      shape: 'hexagon',
      border: 'double',
      state: 'issued',
      message: 'Penida Blue 보트 투어 방문을 환영합니다! 🫧',
    });
  }

  return base;
}

export function generateDevInstructorRequests(): StampRequestRecord[] {
  return [
    { id: 'rq1', targetType: 'instructor', targetName: 'Daniel K.', fromName: '지원 (Dev 다이버)', fromHandle: '@jiwon_dev', diveId: 'd150', site: 'Manta Point Buoy', date: '2026-12-12', state: 'pending' },
    { id: 'rq2', targetType: 'instructor', targetName: 'Daniel K.', fromName: 'Lucía M.', fromHandle: '@lucia_m', diveId: 'd149', site: 'Crystal Bay', date: '2026-12-11', state: 'pending' },
    { id: 'rq3', targetType: 'shop', targetName: 'Penida Blue Dive', fromName: '민지 K.', fromHandle: '@minji_dive', diveId: 'd148', site: 'SD Point', date: '2026-12-10', state: 'pending' },
  ];
}
