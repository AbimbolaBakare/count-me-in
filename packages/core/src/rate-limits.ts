export const RATE_LIMITS = {
  chatPerParticipant: { limit: 30, windowSeconds: 60 * 60 },
  chatPerPlan: { limit: 300, windowSeconds: 24 * 60 * 60 },
  chatPerIp: { limit: 100, windowSeconds: 60 * 60 },
  chatEverywhere: { limit: 5_000, windowSeconds: 24 * 60 * 60 },
  savePerParticipant: { limit: 60, windowSeconds: 60 * 60 },
  optionPerParticipant: { limit: 30, windowSeconds: 60 * 60 },
  votePerParticipant: { limit: 120, windowSeconds: 60 * 60 },
  splitPerParticipant: { limit: 20, windowSeconds: 60 * 60 },
  paidPerParticipant: { limit: 60, windowSeconds: 60 * 60 },
  deadlinePerParticipant: { limit: 20, windowSeconds: 60 * 60 },
  lockPerParticipant: { limit: 10, windowSeconds: 60 * 60 },
  rememberPerIp: { limit: 60, windowSeconds: 60 * 60 },
  joinPerIp: { limit: 20, windowSeconds: 60 * 60 },
  createPerIp: { limit: 10, windowSeconds: 60 * 60 },
} as const;

export type RateLimitName = keyof typeof RATE_LIMITS;

export function rateWindowStart(now: Date, windowSeconds: number): Date {
  const ms = windowSeconds * 1000;
  return new Date(Math.floor(now.getTime() / ms) * ms);
}
