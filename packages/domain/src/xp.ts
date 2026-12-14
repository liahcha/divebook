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
  'buddy_stamp',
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
