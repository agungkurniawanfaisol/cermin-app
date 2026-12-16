/** Urutan kanonik fase sesi hub (string literal — aman dari stale Prisma enum). */
export const SESSION_PHASE_ORDER = [
  "PRETEST",
  "DOMAIN",
  "QUIZ",
  "POSTTEST",
  "NOTES",
  "DONE",
] as const;

export type SessionPhaseName = (typeof SESSION_PHASE_ORDER)[number];

export function canAdvanceSessionPhase(from: string, to: string): boolean {
  if (from === to) return true;
  const fi = (SESSION_PHASE_ORDER as readonly string[]).indexOf(from);
  const ti = (SESSION_PHASE_ORDER as readonly string[]).indexOf(to);
  return fi >= 0 && ti === fi + 1;
}
