import type { BubuCosmetics } from './types';

/**
 * P3 Safety-Neutrality Guard (§12.3 & §12.4)
 * Strictly whitelists safe XP kinds. Depth, dive count ranking,
 * bottom time ranking, and consecutive dive days are never permitted.
 */
export const SAFE_XP_KINDS = new Set([
  'log_save',
  'story',
  'photo',
  'species_confirm',
  'new_species',
  'community_verify',
  'quiz_correct',
  'quiz_complete',
  'path_node',
  'cleanup',
  'instructor_stamp',
  'shop_stamp',
  'buddy_stamp',
  'buddy_tag',
  'daily_care',
  'species_study',
  'safety_habit',
  'gear_rinse',
  'invite',
] as const);

export type SafeXpKind = typeof SAFE_XP_KINDS extends Set<infer T> ? T : never;

export function isSafeXpKind(kind: string): kind is SafeXpKind {
  return SAFE_XP_KINDS.has(kind as SafeXpKind);
}

export function applySafeXp(currentXp: number, amount: number, kind: string): { ok: boolean; xp: number } {
  if (!isSafeXpKind(kind)) {
    return { ok: false, xp: currentXp };
  }
  return { ok: true, xp: Math.max(0, currentXp + amount) };
}

export interface BubuLevelProgress {
  level: number;
  stage: 1 | 2 | 3 | 4 | 5;
  stageNameKo: string;
  stageNameEn: string;
  xpInLevel: number;
  xpForNextLevel: number;
  progressPct: number;
  nextStageLevel: number | null;
}

export function computeBubuLevelProgress(xp: number): BubuLevelProgress {
  const safeXp = Math.max(0, Math.floor(xp));
  const xpForNextLevel = 150;
  const level = Math.floor(safeXp / xpForNextLevel) + 1;
  const xpInLevel = safeXp % xpForNextLevel;
  const progressPct = Math.round((xpInLevel / xpForNextLevel) * 100);

  let stage: 1 | 2 | 3 | 4 | 5 = 1;
  let stageNameKo = '알 부부';
  let stageNameEn = 'Egg Bubu';
  let nextStageLevel: number | null = 5;

  if (level >= 45) {
    stage = 5;
    stageNameKo = '레전드 부부';
    stageNameEn = 'Legend Bubu';
    nextStageLevel = null;
  } else if (level >= 30) {
    stage = 4;
    stageNameKo = '어덜트 부부';
    stageNameEn = 'Adult Bubu';
    nextStageLevel = 45;
  } else if (level >= 15) {
    stage = 3;
    stageNameKo = '주니어 부부';
    stageNameEn = 'Junior Bubu';
    nextStageLevel = 30;
  } else if (level >= 5) {
    stage = 2;
    stageNameKo = '핀치 부부';
    stageNameEn = 'Pinch Bubu';
    nextStageLevel = 15;
  }

  return {
    level,
    stage,
    stageNameKo,
    stageNameEn,
    xpInLevel,
    xpForNextLevel,
    progressPct,
    nextStageLevel,
  };
}

export interface BubuXpActivity {
  id: string;
  kind: SafeXpKind;
  mascot: 'bori' | 'tobi' | 'mochi' | 'pico' | 'sumi';
  title: string;
  subtitle: string;
  xp: number;
  pearls: number;
  actionType: 'claim' | 'quiz' | 'species' | 'world' | 'log';
}

export const BUBU_XP_ACTIVITIES: BubuXpActivity[] = [
  {
    id: 'act-quiz',
    kind: 'quiz_complete',
    mascot: 'bori',
    title: 'Bori의 오늘의 오션 퀴즈',
    subtitle: '해양생물·안전 상식 퀴즈 풀고 스트릭 이어가기',
    xp: 35,
    pearls: 15,
    actionType: 'quiz',
  },
  {
    id: 'act-cleanup',
    kind: 'cleanup',
    mascot: 'tobi',
    title: 'Tobi의 바다 돌봄 체크인',
    subtitle: '산호 보호·플라스틱 줍기(Dive Against Debris) 실천 서약',
    xp: 45,
    pearls: 20,
    actionType: 'claim',
  },
  {
    id: 'act-species',
    kind: 'species_study',
    mascot: 'mochi',
    title: 'Mochi 생물 도감 1종 탐구',
    subtitle: '도감에서 실사 사진과 서식지 확인하기',
    xp: 30,
    pearls: 10,
    actionType: 'species',
  },
  {
    id: 'act-bwraf',
    kind: 'safety_habit',
    mascot: 'pico',
    title: 'BWRAF & 버디 브리핑 루틴',
    subtitle: '입수 전 버디 체크와 출수 후 장비 담수 세척 체크',
    xp: 40,
    pearls: 15,
    actionType: 'claim',
  },
  {
    id: 'act-buddy-stamp',
    kind: 'buddy_tag',
    mascot: 'pico',
    title: '버디 태그 & 강사/리조트 도장',
    subtitle: '함께 다이빙한 친구 @멘션하고 도장 받기',
    xp: 50,
    pearls: 25,
    actionType: 'log',
  },
  {
    id: 'act-gear-care',
    kind: 'gear_rinse',
    mascot: 'sumi',
    title: '다이브 장비 & 호흡기 점검',
    subtitle: 'O-링·호스·컴퓨터 배터리 점검 기록 남기기',
    xp: 35,
    pearls: 15,
    actionType: 'claim',
  },
];

export interface BubuCosmeticItem {
  slot: keyof BubuCosmetics;
  value: string;
  name: string;
  costPearls: number;
  unlockNote?: string;
}

export const BUBU_COSMETIC_SHOP: BubuCosmeticItem[] = [
  { slot: 'head', value: 'beanie', name: '오션 비니', costPearls: 0 },
  { slot: 'head', value: 'crown', name: '산호 왕관', costPearls: 80 },
  { slot: 'head', value: 'straw_hat', name: '보트 밀짚모자', costPearls: 60 },
  { slot: 'face', value: 'mask', name: '다이빙 마스크', costPearls: 0 },
  { slot: 'face', value: 'sunglasses', name: '선셋 선글라스', costPearls: 70 },
  { slot: 'face', value: 'snorkel', name: '민트 스노클', costPearls: 50 },
  { slot: 'back', value: 'tank', name: '미니 탱크', costPearls: 0 },
  { slot: 'back', value: 'shell_pack', name: '거북 등껍질 배낭', costPearls: 90 },
  { slot: 'back', value: 'camera', name: '수중 카메라 하우징', costPearls: 110 },
  { slot: 'aura', value: 'bubbles', name: '버블 오라', costPearls: 0 },
  { slot: 'aura', value: 'stars', name: '별빛 파티클', costPearls: 120 },
  { slot: 'aura', value: 'plankton', name: '나이트 플랑크톤', costPearls: 100 },
];
