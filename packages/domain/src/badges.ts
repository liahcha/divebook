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
  | 'boat';

export interface BadgeDef {
  code: string;
  cat: 'count' | 'species' | 'media' | 'social' | 'stamp' | 'eco' | 'travel' | 'quiz';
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
  { code: 'first_dive', cat: 'count', icon: '🌊', iconKey: 'wave', accent: '#14C7AB', name: '첫 다이브', desc: '바다에 첫 기록을 남겼어요', xp: 50, rule: { all: [{ metric: 'dive_count', op: '>=', value: 1 }] } },
  { code: 'dives_10', cat: 'count', icon: '🤿', iconKey: 'mask', accent: '#5FB6D9', name: '10 다이브', desc: '10번의 바다 기억을 쌓았어요', xp: 80, rule: { all: [{ metric: 'dive_count', op: '>=', value: 10 }] } },
  { code: 'dives_50', cat: 'count', icon: '🫧', iconKey: 'tank', accent: '#1E8A94', name: '50 다이브', desc: '어느새 바다가 익숙해졌어요', xp: 150, rule: { all: [{ metric: 'dive_count', op: '>=', value: 50 }] } },
  { code: 'dives_100', cat: 'count', icon: '💯', iconKey: 'century', accent: '#FFB02E', name: '100 다이브', desc: '센추리 다이버 마일스톤', xp: 300, rule: { all: [{ metric: 'dive_count', op: '>=', value: 100 }] } },
  { code: 'big5_manta', cat: 'species', icon: '🐠', iconKey: 'manta', accent: '#4A6FA5', name: '첫 만타', desc: '산호초 만타가오리 기록', xp: 120, rule: { all: [{ metric: 'species_seen', op: 'includes', value: 'Reef manta ray' }] } },
  { code: 'big5_turtle', cat: 'species', icon: '🐢', iconKey: 'turtle', accent: '#3FAE7E', name: '첫 바다거북', desc: '푸른바다거북과 함께 유영', xp: 100, rule: { all: [{ metric: 'species_seen', op: 'includes', value: 'Green turtle' }] } },
  { code: 'big5_mola', cat: 'species', icon: '🐡', iconKey: 'mola', accent: '#5B4A8F', name: '몰라몰라 목격', desc: '희귀 개복치를 만났어요', xp: 200, rule: { all: [{ metric: 'species_seen', op: 'includes', value: 'Oceanic sunfish' }] } },
  { code: 'species_10', cat: 'species', icon: '📖', iconKey: 'coral', accent: '#FF8A6B', name: '도감 10종', desc: '다양한 해양생물 10종 기록', xp: 140, rule: { all: [{ metric: 'distinct_species', op: '>=', value: 10 }] } },
  { code: 'stamp_first', cat: 'stamp', icon: '🔖', iconKey: 'stamp', accent: '#C2621F', name: '첫 도장', desc: '여권에 첫 강사 도장을 받았어요', xp: 80, rule: { all: [{ metric: 'stamp_count', op: '>=', value: 1 }] } },
  { code: 'stamp_instructors_5', cat: 'stamp', icon: '✍️', iconKey: 'quill', accent: '#7A2E3C', name: '강사 5명', desc: '서로 다른 강사 5명의 도장 수집', xp: 200, rule: { all: [{ metric: 'distinct_stamp_issuers', op: '>=', value: 5 }] } },
  { code: 'stamp_countries_3', cat: 'stamp', icon: '🌏', iconKey: 'globe', accent: '#2A4A72', name: '3개국 도장', desc: '3개국 바다의 도장을 모았어요', xp: 200, rule: { all: [{ metric: 'distinct_stamp_countries', op: '>=', value: 3 }] } },
  { code: 'stamp_loyal_10', cat: 'stamp', icon: '💙', iconKey: 'anchor', accent: '#14C7AB', name: 'My Instructor', desc: '같은 강사님께 도장 10회 수령', xp: 250, rule: { all: [{ metric: 'max_same_issuer_count', op: '>=', value: 10 }] } },
  { code: 'story_10', cat: 'media', icon: '✍️', iconKey: 'notebook', accent: '#C2621F', name: '로그 일기 10회', desc: '정성스레 바다 기억 10회 기록', xp: 100, rule: { all: [{ metric: 'story_count', op: '>=', value: 10 }] } },
  { code: 'photo_10', cat: 'media', icon: '📷', iconKey: 'camera', accent: '#4A9FC4', name: '수중 사진가', desc: '수중 사진 10장 이상 아카이브', xp: 100, rule: { all: [{ metric: 'photo_count', op: '>=', value: 10 }] } },
  { code: 'streak_log_4w', cat: 'media', icon: '🔥', iconKey: 'flame', accent: '#FFB02E', name: '로그 4주 연속', desc: '4주 연속으로 바다를 기록했어요', xp: 150, rule: { all: [{ metric: 'log_streak_weeks', op: '>=', value: 4 }] } },
  { code: 'cleanup_1', cat: 'eco', icon: '🧹', iconKey: 'eco', accent: '#2F6B4A', name: '첫 클린업', desc: '바다 정화 활동에 참여했어요', xp: 150, rule: { all: [{ metric: 'cleanup_count', op: '>=', value: 1 }] } },
  { code: 'liveaboard_first', cat: 'travel', icon: '🚤', iconKey: 'boat', accent: '#7B4FD6', name: '투어 탐험가', desc: '3회 이상 다이빙 투어 기록', xp: 200, rule: { all: [{ metric: 'trip_count', op: '>=', value: 3 }] } },
  { code: 'quiz_streak_7', cat: 'quiz', icon: '🧠', iconKey: 'quiz', accent: '#B06AD1', name: '퀴즈 7일', desc: 'Bori 선생님과 7일 연속 퀴즈', xp: 120, rule: { all: [{ metric: 'quiz_streak', op: '>=', value: 7 }] } },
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
