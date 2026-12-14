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

export interface BadgeDef {
  code: string;
  cat: 'count' | 'species' | 'media' | 'social' | 'stamp' | 'eco' | 'travel' | 'quiz';
  icon: string;
  name: string;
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
  { code: 'first_dive', cat: 'count', icon: '🌊', name: '첫 다이브', xp: 50, rule: { all: [{ metric: 'dive_count', op: '>=', value: 1 }] } },
  { code: 'dives_100', cat: 'count', icon: '💯', name: '100 다이브', xp: 300, rule: { all: [{ metric: 'dive_count', op: '>=', value: 100 }] } },
  { code: 'big5_manta', cat: 'species', icon: '🐠', name: '첫 만타', xp: 120, rule: { all: [{ metric: 'species_seen', op: 'includes', value: 'Reef manta ray' }] } },
  { code: 'stamp_first', cat: 'stamp', icon: '🔖', name: '첫 도장', xp: 80, rule: { all: [{ metric: 'stamp_count', op: '>=', value: 1 }] } },
  { code: 'stamp_instructors_5', cat: 'stamp', icon: '✍️', name: '강사 5명', xp: 200, rule: { all: [{ metric: 'distinct_stamp_issuers', op: '>=', value: 5 }] } },
  { code: 'stamp_countries_3', cat: 'stamp', icon: '🌏', name: '3개국 도장', xp: 200, rule: { all: [{ metric: 'distinct_stamp_countries', op: '>=', value: 3 }] } },
  { code: 'stamp_loyal_10', cat: 'stamp', icon: '💙', name: 'My Instructor', xp: 250, rule: { all: [{ metric: 'max_same_issuer_count', op: '>=', value: 10 }] } },
  { code: 'story_10', cat: 'media', icon: '✍️', name: '3줄 일기 10회', xp: 100, rule: { all: [{ metric: 'story_count', op: '>=', value: 10 }] } },
  { code: 'streak_log_4w', cat: 'media', icon: '🔥', name: '로그 4주 연속', xp: 150, rule: { all: [{ metric: 'log_streak_weeks', op: '>=', value: 4 }] } },
  { code: 'cleanup_1', cat: 'eco', icon: '🧹', name: '첫 클린업', xp: 150, rule: { all: [{ metric: 'cleanup_count', op: '>=', value: 1 }] } },
  { code: 'quiz_streak_7', cat: 'quiz', icon: '🧠', name: '퀴즈 7일', xp: 120, rule: { all: [{ metric: 'quiz_streak', op: '>=', value: 7 }] } },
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
