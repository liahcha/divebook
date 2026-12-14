import { formatCopy } from './copy';
import type { Locale } from './types';

export type StampErrorCode =
  | 'DJ-STAMP-403'
  | 'DJ-STAMP-409'
  | 'DJ-STAMP-410'
  | 'DJ-STAMP-412'
  | 'DJ-STAMP-429'
  | 'DJ-STAMP-451';

export interface StampValidationContext {
  dive: { id: string; timestampMs: number; lat?: number; lng?: number };
  issuer: { id: string; instructorVerified: boolean; approvedAtMs: number };
  recipientId: string;
  method: 'qr' | 'group_code' | 'proximity' | 'request';
  nowMs: number;
  issuerGeo?: { lat: number; lng: number };
  existingStamps: Array<{ diveId: string; issuerId: string; state: string }>;
  recentIssues: { last24h: number; last1h: number };
  pairHistory?: { mutualLast7d: number };
  fraudSignals?: {
    accountAgeDays: number;
    logCompleteness: number;
    locationMismatch: boolean;
    networkDup: boolean;
  };
  locale?: Locale;
}

export type StampValidationResult =
  | { ok: true; fraudScore: number }
  | { ok: false; code: StampErrorCode; msg: string; fraudScore?: number };

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Pure R1~R10 stamp issuance validator shared by PWA & Cloudflare Worker.
 */
export function validateStampIssue(ctx: StampValidationContext): StampValidationResult {
  const locale = ctx.locale ?? 'ko';
  const err = (code: StampErrorCode, fraudScore?: number): StampValidationResult => ({
    ok: false,
    code,
    msg: formatCopy(locale, `err.${code}`),
    ...(fraudScore !== undefined ? { fraudScore } : {}),
  });

  // Verified instructor check
  if (!ctx.issuer.instructorVerified) return err('DJ-STAMP-403');

  // R1: 72-hour window after dive
  const ageHours = (ctx.nowMs - ctx.dive.timestampMs) / 3_600_000;
  if (ageHours > 72) return err('DJ-STAMP-410');

  // R2: 50km geofence (exempt for QR or proximity)
  if (
    ctx.method !== 'qr' &&
    ctx.method !== 'proximity' &&
    ctx.issuerGeo &&
    ctx.dive.lat !== undefined &&
    ctx.dive.lng !== undefined
  ) {
    if (haversineKm(ctx.issuerGeo.lat, ctx.issuerGeo.lng, ctx.dive.lat, ctx.dive.lng) > 50) {
      return err('DJ-STAMP-412');
    }
  }

  // R3: Unique (diveId, issuerId)
  const duplicate = ctx.existingStamps.some(
    (s) => s.diveId === ctx.dive.id && s.issuerId === ctx.issuer.id && s.state !== 'revoked',
  );
  if (duplicate) return err('DJ-STAMP-409');

  // R4 & R5: Rate limits (new instructor <7d: 10/day; standard: 60/day & 25/hr)
  const approvedDays = (ctx.nowMs - ctx.issuer.approvedAtMs) / 86_400_000;
  const dailyLimit = approvedDays < 7 ? 10 : 60;
  if (ctx.recentIssues.last24h >= dailyLimit || ctx.recentIssues.last1h >= 25) {
    return err('DJ-STAMP-429');
  }

  // R6 + R7: Mutual loop + fraud score (0~100, >=70 held)
  let fraudScore = 0;
  if ((ctx.pairHistory?.mutualLast7d ?? 0) >= 3) fraudScore += 45;
  if (ctx.fraudSignals) {
    if (ctx.fraudSignals.accountAgeDays < 2) fraudScore += 25;
    if (ctx.fraudSignals.logCompleteness < 0.3) fraudScore += 20;
    if (ctx.fraudSignals.locationMismatch) fraudScore += 25;
    if (ctx.fraudSignals.networkDup) fraudScore += 30;
  }
  if (fraudScore >= 70) return err('DJ-STAMP-451', fraudScore);

  return { ok: true, fraudScore };
}
