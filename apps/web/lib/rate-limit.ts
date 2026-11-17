import "server-only";
import { headers } from "next/headers";
import { after } from "next/server";
import { RATE_LIMITS, rateWindowStart, type RateLimitName } from "@countmein/core";
import { getDb, hitRateLimit, pruneRateLimits } from "@countmein/db";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function overLimit(name: RateLimitName, id: string): Promise<boolean> {
  const { limit, windowSeconds } = RATE_LIMITS[name];
  const db = getDb();
  const now = new Date();
  const count = await hitRateLimit(db, `${name}:${id}`, rateWindowStart(now, windowSeconds));
  if (Math.random() < 0.01) after(() => pruneRateLimits(db, new Date(now.getTime() - 2 * DAY_MS)));
  return count > limit;
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}
