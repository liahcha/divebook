export interface BadgeRuleCondition {
  metric:
    | 'dive_count'
    | 'site_count'
    | 'country_count'
    | 'trip_count'
    | 'species_seen'
    | 'distinct_species'
    | 'story_count'
    | 'photo_count'
    | 'video_count'
    | 'stamp_count'
    | 'distinct_stamp_issuers'
    | 'distinct_stamp_countries'
    | 'max_same_issuer_count'
    | 'buddy_stamp_count'
    | 'shop_stamp_count'
    | 'friend_count'
    | 'invite_count'
    | 'cleanup_count'
    | 'quiz_streak'
    | 'log_streak_weeks';
  op: '>=' | 'includes';
  value: number | string;
}

export type BadgeIconKey =
  | 'wave'
  | 'mask'
  | 'tank'
  | 'century'
  | 'manta'
  | 'turtle'
  | 'mola'
  | 'coral'
  | 'stamp'
  | 'quill'
  | 'globe'
  | 'anchor'
  | 'notebook'
  | 'flame'
  | 'camera'
  | 'eco'
  | 'quiz'
  | 'boat'
  | 'map_pin'
  | 'peer_check'
  | 'tech_twin'
  | 'm01'
  | 'm02'
  | 'm03'
  | 'm04'
  | 'm05'
  | 'm06'
  | 'm07'
  | 'm08'
  | 'm09'
  | 'm10'
  | 'm11'
  | 'm12';

export type BadgeTier = 'standard' | 'monthly' | 'yearly' | 'limited';

export interface BadgeDef {
  code: string;
  cat: 'count' | 'species' | 'media' | 'social' | 'stamp' | 'eco' | 'travel' | 'quiz' | 'community' | 'monthly' | 'yearly' | 'limited';
  tier: BadgeTier;
  periodLabel?: string;
  endsLabel?: string;
  icon: string;
  iconKey: BadgeIconKey;
  accent: string;
  name: string;
  desc: string;
  xp: number;
  rule: { all: BadgeRuleCondition[] };
}

export interface SafeUserMetrics {
  dive_count: number;
  site_count: number;
  country_count: number;
  trip_count: number;
  species_seen: string[];
  distinct_species: number;
  story_count: number;
  photo_count: number;
  video_count: number;
  stamp_count: number;
  distinct_stamp_issuers: number;
  distinct_stamp_countries: number;
  max_same_issuer_count: number;
  buddy_stamp_count: number;
  shop_stamp_count: number;
  friend_count: number;
  invite_count: number;
  cleanup_count: number;
  quiz_streak: number;
  log_streak_weeks: number;
}

export const BADGES_CATALOG: BadgeDef[] = [
  // ---- LIMITED / EVENT MISSION BADGES (Rare Seasonal — 100% P3 Safety-Neutral) ----
  {
    code: 'limit_2026_12_manta',
    cat: 'limited',
    tier: 'limited',
    periodLabel: '2026.12 한정',
    endsLabel: 'D-15',
    icon: '🐠',
    iconKey: 'manta',
    accent: '#7B4FD6',
    name: '겨울 만타 미션',
    desc: '12월 이달의 미션: 만타 기록 또는 오션 퀴즈 완료',
    xp: 250,
    rule: { all: [{ metric: 'species_seen', op: 'includes', value: 'Reef manta ray' }] },
  },
  {
    code: 'limit_2026_12_eco',
    cat: 'limited',
    tier: 'limited',
    periodLabel: '2026.12 한정',
    endsLabel: 'D-15',
    icon: '🧹',
    iconKey: 'eco',
    accent: '#14C7AB',
    name: '연말 바다 지킴이',
    desc: '12월 미션: 환경 보호·클린업 또는 안전정지 체크 기록',
    xp: 220,
    rule: { all: [{ metric: 'cleanup_count', op: '>=', value: 1 }] },
  },
  {
    code: 'limit_2026_12_journal',
    cat: 'limited',
    tier: 'limited',
    periodLabel: '2026.12 한정',
    endsLabel: 'D-15',
    icon: '📷',
    iconKey: 'camera',
    accent: '#C94F3D',
    name: '12월의 수중 작가',
    desc: '12월 미션: 사진이 담긴 다이브 스토리 2건 이상 기록',
    xp: 200,
    rule: { all: [{ metric: 'photo_count', op: '>=', value: 2 }] },
  },

  // ---- 12 MONTHLY SEASONAL CALENDAR BADGES (Distinct Monthly Artwork!) ----
  { code: 'month_2026_01', cat: 'monthly', tier: 'monthly', periodLabel: '2026.01', icon: '❄️', iconKey: 'm01', accent: '#4A9FC4', name: '1월 겨울 시야', desc: '1월의 맑은 겨울 바다 기록', xp: 100, rule: { all: [{ metric: 'dive_count', op: '>=', value: 1 }] } },
  { code: 'month_2026_02', cat: 'monthly', tier: 'monthly', periodLabel: '2026.02', icon: '🐋', iconKey: 'm02', accent: '#2A4A72', name: '2월 혹등고래', desc: '2월 겨울 고래 시즌 기록', xp: 100, rule: { all: [{ metric: 'dive_count', op: '>=', value: 5 }] } },
  { code: 'month_2026_03', cat: 'monthly', tier: 'monthly', periodLabel: '2026.03', icon: '🌱', iconKey: 'm03', accent: '#2F6B4A', name: '3월 봄 조류', desc: '3월 새봄 첫 다이빙 기록', xp: 100, rule: { all: [{ metric: 'dive_count', op: '>=', value: 10 }] } },
  { code: 'month_2026_04', cat: 'monthly', tier: 'monthly', periodLabel: '2026.04', icon: '🌸', iconKey: 'm04', accent: '#E05A63', name: '4월 산호 개화', desc: '4월 봄 바다 산호 시즌 기록', xp: 100, rule: { all: [{ metric: 'dive_count', op: '>=', value: 12 }] } },
  { code: 'month_2026_05', cat: 'monthly', tier: 'monthly', periodLabel: '2026.05', icon: '🚤', iconKey: 'm05', accent: '#1E8A94', name: '5월 스프링 투어', desc: '5월 보트·리브어보드 투어 기록', xp: 100, rule: { all: [{ metric: 'trip_count', op: '>=', value: 2 }] } },
  { code: 'month_2026_06', cat: 'monthly', tier: 'monthly', periodLabel: '2026.06', icon: '☀️', iconKey: 'm06', accent: '#FFB02E', name: '6월 블루홀', desc: '6월 초여름 빛내림 다이빙', xp: 100, rule: { all: [{ metric: 'dive_count', op: '>=', value: 15 }] } },
  { code: 'month_2026_07', cat: 'monthly', tier: 'monthly', periodLabel: '2026.07', icon: '🏝️', iconKey: 'm07', accent: '#14C7AB', name: '7월 열대 리프', desc: '7월 한여름 열대 산호초 기록', xp: 100, rule: { all: [{ metric: 'dive_count', op: '>=', value: 18 }] } },
  { code: 'month_2026_08', cat: 'monthly', tier: 'monthly', periodLabel: '2026.08', icon: '🐢', iconKey: 'm08', accent: '#3FAE7E', name: '8월 썸머 블루', desc: '8월 바다거북 여름 탐험', xp: 100, rule: { all: [{ metric: 'dive_count', op: '>=', value: 20 }] } },
  { code: 'month_2026_09', cat: 'monthly', tier: 'monthly', periodLabel: '2026.09', icon: '🌊', iconKey: 'm09', accent: '#4A6FA5', name: '9월 드리프트', desc: '9월 가을 조류 시즌 기록', xp: 100, rule: { all: [{ metric: 'dive_count', op: '>=', value: 22 }] } },
  { code: 'month_2026_10', cat: 'monthly', tier: 'monthly', periodLabel: '2026.10', icon: '🪸', iconKey: 'm10', accent: '#C2621F', name: '10월 가을 연산호', desc: '10월 제주·열대 연산호 시즌', xp: 100, rule: { all: [{ metric: 'dive_count', op: '>=', value: 24 }] } },
  { code: 'month_2026_11', cat: 'monthly', tier: 'monthly', periodLabel: '2026.11', icon: '✨', iconKey: 'm11', accent: '#5B4A8F', name: '11월 나이트 다이브', desc: '11월 야간 플랑크톤 다이빙', xp: 100, rule: { all: [{ metric: 'dive_count', op: '>=', value: 26 }] } },
  { code: 'month_2026_12', cat: 'monthly', tier: 'monthly', periodLabel: '2026.12', icon: '⭐', iconKey: 'm12', accent: '#D98E1B', name: '12월 연말 바다', desc: '2026년 12월의 바다 기억', xp: 120, rule: { all: [{ metric: 'dive_count', op: '>=', value: 1 }] } },

  // ---- YEARLY ARCHIVE BADGES ----
  {
    code: 'year_2026_explorer',
    cat: 'yearly',
    tier: 'yearly',
    periodLabel: '2026 YEAR',
    icon: '🌏',
    iconKey: 'globe',
    accent: '#FFB02E',
    name: '2026 오션 익스플로러',
    desc: '2026년 한 해 동안 3개국 이상 바다 탐험',
    xp: 350,
    rule: { all: [{ metric: 'country_count', op: '>=', value: 3 }] },
  },
  {
    code: 'year_2026_archivist',
    cat: 'yearly',
    tier: 'yearly',
    periodLabel: '2026 YEAR',
    icon: '📖',
    iconKey: 'notebook',
    accent: '#D98E1B',
    name: '2026 마스터 저널리스트',
    desc: '2026년 연간 해양생물 6종 이상 도감 수집',
    xp: 300,
    rule: { all: [{ metric: 'distinct_species', op: '>=', value: 6 }] },
  },

  // ---- COMMUNITY CONTRIBUTOR & PEER VERIFIER BADGES (High Reward!) ----
  { code: 'contrib_site_map', cat: 'community', tier: 'standard', icon: '🗺️', iconKey: 'map_pin', accent: '#14C7AB', name: '지형도 개척자', desc: '다이브 사이트 수중 지형도를 커뮤니티에 기여했어요', xp: 200, rule: { all: [{ metric: 'site_count', op: '>=', value: 1 }] } },
  { code: 'contrib_species_photo', cat: 'community', tier: 'standard', icon: '📸', iconKey: 'camera', accent: '#C94F3D', name: '수중 도감 작가', desc: '해양생물 도감에 직접 촬영한 실사 사진을 기여했어요', xp: 200, rule: { all: [{ metric: 'photo_count', op: '>=', value: 1 }] } },
  { code: 'peer_verifier', cat: 'community', tier: 'standard', icon: '✅', iconKey: 'peer_check', accent: '#7B4FD6', name: '바다 검수관', desc: '다른 다이버의 지형도·생물 사진을 검증/승인했어요', xp: 180, rule: { all: [{ metric: 'dive_count', op: '>=', value: 1 }] } },
  { code: 'tech_explorer', cat: 'count', tier: 'standard', icon: '⚙️', iconKey: 'tech_twin', accent: '#2A4A72', name: '테크니컬 다이버', desc: '트윈/사이드마운트·멀티가스 테크니컬 로그 기록', xp: 180, rule: { all: [{ metric: 'dive_count', op: '>=', value: 1 }] } },

  // ---- CORE LIFETIME BADGES ----
  { code: 'first_dive', cat: 'count', tier: 'standard', icon: '🌊', iconKey: 'wave', accent: '#14C7AB', name: '첫 다이브', desc: '바다에 첫 기록을 남겼어요', xp: 50, rule: { all: [{ metric: 'dive_count', op: '>=', value: 1 }] } },
  { code: 'dives_10', cat: 'count', tier: 'standard', icon: '🤿', iconKey: 'mask', accent: '#5FB6D9', name: '10 다이브', desc: '10번의 바다 기억을 쌓았어요', xp: 80, rule: { all: [{ metric: 'dive_count', op: '>=', value: 10 }] } },
  { code: 'dives_50', cat: 'count', tier: 'standard', icon: '🫧', iconKey: 'tank', accent: '#1E8A94', name: '50 다이브', desc: '어느새 바다가 익숙해졌어요', xp: 150, rule: { all: [{ metric: 'dive_count', op: '>=', value: 50 }] } },
  { code: 'dives_100', cat: 'count', tier: 'standard', icon: '💯', iconKey: 'century', accent: '#FFB02E', name: '100 다이브', desc: '센추리 다이버 마일스톤', xp: 300, rule: { all: [{ metric: 'dive_count', op: '>=', value: 100 }] } },
  { code: 'big5_manta', cat: 'species', tier: 'standard', icon: '🐠', iconKey: 'manta', accent: '#4A6FA5', name: '첫 만타', desc: '산호초 만타가오리 기록', xp: 120, rule: { all: [{ metric: 'species_seen', op: 'includes', value: 'Reef manta ray' }] } },
  { code: 'big5_turtle', cat: 'species', tier: 'standard', icon: '🐢', iconKey: 'turtle', accent: '#3FAE7E', name: '첫 바다거북', desc: '푸른바다거북과 함께 유영', xp: 100, rule: { all: [{ metric: 'species_seen', op: 'includes', value: 'Green turtle' }] } },
  { code: 'big5_mola', cat: 'species', tier: 'standard', icon: '🐡', iconKey: 'mola', accent: '#5B4A8F', name: '몰라몰라 목격', desc: '희귀 개복치를 만났어요', xp: 200, rule: { all: [{ metric: 'species_seen', op: 'includes', value: 'Oceanic sunfish' }] } },
  { code: 'species_10', cat: 'species', tier: 'standard', icon: '📖', iconKey: 'coral', accent: '#FF8A6B', name: '도감 10종', desc: '다양한 해양생물 10종 기록', xp: 140, rule: { all: [{ metric: 'distinct_species', op: '>=', value: 10 }] } },
  { code: 'stamp_first', cat: 'stamp', tier: 'standard', icon: '🔖', iconKey: 'stamp', accent: '#C2621F', name: '첫 강사 도장', desc: '함께 투어한 강사님의 첫 도장', xp: 80, rule: { all: [{ metric: 'stamp_count', op: '>=', value: 1 }] } },
  { code: 'stamp_instructors_5', cat: 'stamp', tier: 'standard', icon: '✍️', iconKey: 'quill', accent: '#7A2E3C', name: '강사 5명', desc: '서로 다른 강사 5명의 도장 수집', xp: 200, rule: { all: [{ metric: 'distinct_stamp_issuers', op: '>=', value: 5 }] } },
  { code: 'stamp_countries_3', cat: 'stamp', tier: 'standard', icon: '🌏', iconKey: 'globe', accent: '#2A4A72', name: '3개국 도장', desc: '3개국 바다의 도장을 모았어요', xp: 200, rule: { all: [{ metric: 'distinct_stamp_countries', op: '>=', value: 3 }] } },
  { code: 'stamp_loyal_10', cat: 'stamp', tier: 'standard', icon: '💙', iconKey: 'anchor', accent: '#14C7AB', name: 'My Instructor', desc: '같은 강사님께 도장 10회 수령', xp: 250, rule: { all: [{ metric: 'max_same_issuer_count', op: '>=', value: 10 }] } },
  { code: 'story_10', cat: 'media', tier: 'standard', icon: '✍️', iconKey: 'notebook', accent: '#C2621F', name: '로그 일기 10회', desc: '정성스레 바다 기억 10회 기록', xp: 100, rule: { all: [{ metric: 'story_count', op: '>=', value: 10 }] } },
  { code: 'photo_10', cat: 'media', tier: 'standard', icon: '📷', iconKey: 'camera', accent: '#4A9FC4', name: '수중 사진가', desc: '수중 사진 10장 이상 아카이브', xp: 100, rule: { all: [{ metric: 'photo_count', op: '>=', value: 10 }] } },
  { code: 'streak_log_4w', cat: 'media', tier: 'standard', icon: '🔥', iconKey: 'flame', accent: '#FFB02E', name: '로그 4주 연속', desc: '4주 연속으로 바다를 기록했어요', xp: 150, rule: { all: [{ metric: 'log_streak_weeks', op: '>=', value: 4 }] } },
  { code: 'cleanup_1', cat: 'eco', tier: 'standard', icon: '🧹', iconKey: 'eco', accent: '#2F6B4A', name: '첫 클린업', desc: '바다 정화 활동에 참여했어요', xp: 150, rule: { all: [{ metric: 'cleanup_count', op: '>=', value: 1 }] } },
  { code: 'liveaboard_first', cat: 'travel', tier: 'standard', icon: '🚤', iconKey: 'boat', accent: '#7B4FD6', name: '투어 탐험가', desc: '3회 이상 다이빙 투어 기록', xp: 200, rule: { all: [{ metric: 'trip_count', op: '>=', value: 3 }] } },
  { code: 'quiz_streak_7', cat: 'quiz', tier: 'standard', icon: '🧠', iconKey: 'quiz', accent: '#B06AD1', name: '퀴즈 7일', desc: 'Bori 선생님과 7일 연속 퀴즈', xp: 120, rule: { all: [{ metric: 'quiz_streak', op: '>=', value: 7 }] } },
];

export function evaluateNewBadges(metrics: SafeUserMetrics, ownedCodes: Set<string>): BadgeDef[] {
  return BADGES_CATALOG.filter((b) => {
    if (ownedCodes.has(b.code)) return false;
    return b.rule.all.every((c) => {
      const val = metrics[c.metric];
      if (c.op === '>=') return typeof val === 'number' && val >= Number(c.value);
      if (c.op === 'includes') return Array.isArray(val) && val.includes(String(c.value));
      return false;
    });
  });
}
