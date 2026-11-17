import "server-only";
import { cookies } from "next/headers";
import { getDb, getParticipantInPlan } from "@countmein/db";

const COOKIE = "cmi";
const MAX_PLANS = 50;
const ONE_YEAR = 60 * 60 * 24 * 365;

const planKey = (planId: string) => planId.replaceAll("-", "");

function readEntries(value: string | undefined): [string, string][] {
  if (!value) return [];
  return value
    .split("~")
    .map((entry) => entry.split("."))
    .filter((parts): parts is [string, string] => parts.length === 2 && !!parts[0] && !!parts[1]);
}

export async function rememberParticipant(planId: string, linkToken: string) {
  const jar = await cookies();
  const key = planKey(planId);
  const entries = readEntries(jar.get(COOKIE)?.value).filter(([k]) => k !== key);
  entries.unshift([key, linkToken]);
  jar.set(COOKIE, entries.slice(0, MAX_PLANS).map(([k, t]) => `${k}.${t}`).join("~"), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR,
  });
}

export async function getRememberedToken(planId: string): Promise<string | undefined> {
  const jar = await cookies();
  const key = planKey(planId);
  return readEntries(jar.get(COOKIE)?.value).find(([k]) => k === key)?.[1];
}

export async function currentParticipant(planId: string) {
  const token = await getRememberedToken(planId);
  if (!token) return undefined;
  const participant = await getParticipantInPlan(getDb(), planId, token);
  return participant && { participant, token };
}
