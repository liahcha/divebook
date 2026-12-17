import type { BillingCycle, SubscriptionPlan, SubscriptionTier } from './types';

export interface PlanEntitlements {
  tier: SubscriptionTier;
  cycle: BillingCycle | null;
  tierNameKo: string;
  badgeLabel: string;
  canSyncDiveComputer: boolean;
  canUseTechnicalDecoLog: boolean;
  canViewAllMarineSpeciesDetails: boolean;
  canAccessOfflinePacks: boolean;
  canExportPdfMagazine: boolean;
  maxPhotoUploadsPerMonth: number;
  maxSpeciesDetailPerDay: number;
  canUnlockLegendCosmeticsFree: boolean;
}

export interface SubscriptionPlanMeta {
  tier: SubscriptionTier;
  titleKo: string;
  subtitleKo: string;
  monthlyPlanId: SubscriptionPlan;
  annualPlanId: SubscriptionPlan;
  monthlyPriceKrw: number;
  annualPriceKrw: number;
  accent: string;
  features: string[];
}

export const SUBSCRIPTION_PLAN_TIERS: SubscriptionPlanMeta[] = [
  {
    tier: 'free',
    titleKo: '무료 (프리)',
    subtitleKo: '다이빙 기록을 시작하는 모든 다이버를 위한 평생 무료 플랜',
    monthlyPlanId: 'free',
    annualPlanId: 'free',
    monthlyPriceKrw: 0,
    annualPriceKrw: 0,
    accent: '#6F8B98',
    features: [
      '수동 다이브 로그 무제한 기록 (안전 경보 영구 무료)',
      '전세계 다이브맵 기본 조회 · 강사/리조트 도장 수령',
      '해양생물 도감 기본 목록 열람 · 사진 월 20장',
      '함께가요 · 투어모집 · 커뮤니티 기본 참여',
    ],
  },
  {
    tier: 'openwater',
    titleKo: '오픈워터 (기본플랜)',
    subtitleKo: '컴퓨터 연동과 전세계 도감·지형도를 본격 활용하는 다이버 추천',
    monthlyPlanId: 'openwater_monthly',
    annualPlanId: 'openwater_annual',
    monthlyPriceKrw: 4900,
    annualPriceKrw: 39000,
    accent: '#14C7AB',
    features: [
      '무료 플랜 전체 혜택 포함',
      '다이브 컴퓨터 자동 연동 (페르딕스 · 순토 · 가민)',
      '16권 전세계 해양생물 도감 & 종별 상세 생태/수심 무제한',
      '전세계 다이브사이트 수중 지형도 전체 열람 · 사진 월 300장',
    ],
  },
  {
    tier: 'advanced',
    titleKo: '어드밴스드 (고급플랜)',
    subtitleKo: '테크니컬 · 프리다이빙 선수 · 전세계 투어 다이버를 위한 올인원',
    monthlyPlanId: 'advanced_monthly',
    annualPlanId: 'advanced_annual',
    monthlyPriceKrw: 9900,
    annualPriceKrw: 79000,
    accent: '#7B4FD6',
    features: [
      '오픈워터 플랜 전체 혜택 포함',
      '테크니컬 다이빙(트라이믹스·CCR·GF·TTS) & 프리다이빙 심화 분석',
      '오프라인 다이브맵/지형도 팩 다운로드 & 연간 매거진 PDF 출력',
      '무제한 클라우드 사진 아카이브 & 레전드 Bubu 코스메틱 무료 해제',
    ],
  },
];

export function getPlanTier(plan: SubscriptionPlan | undefined): SubscriptionTier {
  if (!plan || plan === 'free') return 'free';
  if (plan.startsWith('openwater')) return 'openwater';
  return 'advanced';
}

export function getPlanCycle(plan: SubscriptionPlan | undefined): BillingCycle | null {
  if (!plan || plan === 'free') return null;
  return plan.endsWith('annual') ? 'annual' : 'monthly';
}

export function getPlanLabelKo(plan: SubscriptionPlan | undefined): string {
  switch (plan) {
    case 'openwater_monthly':
      return '오픈워터 (월구독)';
    case 'openwater_annual':
      return '오픈워터 (연구독)';
    case 'advanced_monthly':
      return '어드밴스드 (월구독)';
    case 'advanced_annual':
      return '어드밴스드 (연구독)';
    default:
      return '무료 (프리)';
  }
}

export function getPlanEntitlements(plan: SubscriptionPlan | undefined): PlanEntitlements {
  const tier = getPlanTier(plan);
  const cycle = getPlanCycle(plan);

  if (tier === 'advanced') {
    return {
      tier,
      cycle,
      tierNameKo: '어드밴스드',
      badgeLabel: getPlanLabelKo(plan),
      canSyncDiveComputer: true,
      canUseTechnicalDecoLog: true,
      canViewAllMarineSpeciesDetails: true,
      canAccessOfflinePacks: true,
      canExportPdfMagazine: true,
      maxPhotoUploadsPerMonth: 9999,
      maxSpeciesDetailPerDay: 9999,
      canUnlockLegendCosmeticsFree: true,
    };
  }

  if (tier === 'openwater') {
    return {
      tier,
      cycle,
      tierNameKo: '오픈워터',
      badgeLabel: getPlanLabelKo(plan),
      canSyncDiveComputer: true,
      canUseTechnicalDecoLog: false,
      canViewAllMarineSpeciesDetails: true,
      canAccessOfflinePacks: false,
      canExportPdfMagazine: false,
      maxPhotoUploadsPerMonth: 300,
      maxSpeciesDetailPerDay: 9999,
      canUnlockLegendCosmeticsFree: false,
    };
  }

  return {
    tier: 'free',
    cycle: null,
    tierNameKo: '무료',
    badgeLabel: '무료 (프리)',
    canSyncDiveComputer: false,
    canUseTechnicalDecoLog: false,
    canViewAllMarineSpeciesDetails: false,
    canAccessOfflinePacks: false,
    canExportPdfMagazine: false,
    maxPhotoUploadsPerMonth: 20,
    maxSpeciesDetailPerDay: 10,
    canUnlockLegendCosmeticsFree: false,
  };
}
