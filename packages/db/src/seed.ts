import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import postgres from "postgres";
import { eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { addDays, generateLinkToken, generateShareCode, todayIn, type PlanType } from "@countmein/core";
import config from "../drizzle.config";
import * as schema from "./schema";

const { constraints, groups, options, participants, plans, shares, votes } = schema;

const DEMO_FILE = resolve(import.meta.dirname, "../../../apps/web/e2e/.demo.json");

interface DemoEntry {
  id: string;
  tokens: Record<string, string>;
}

function previousIds(): string[] {
  if (!existsSync(DEMO_FILE)) return [];
  try {
    const saved = JSON.parse(readFileSync(DEMO_FILE, "utf8")) as Record<string, string | DemoEntry>;
    return Object.values(saved).map((v) => (typeof v === "string" ? v : v.id));
  } catch {
    return [];
  }
}

interface Person {
  name: string;
  free: number[] | null;
  budget: number | null;
  noGos?: string[];
}

interface DemoPlan {
  key: "lagos" | "london" | "lisbon";
  type: PlanType;
  title: string;
  area: string;
  currency: string;
  timeZone: string;
  window: [number, number];
  people: Person[];
  options: { title: string; day: number | null; venue: string; cost: number | null; voters: string[] }[];
  lock?: { option: number; time: string };
  closesIn?: number;
  split?: { collector: string; eachMinor: number; paid: string[] };
}

const DEMO: DemoPlan[] = [
  {
    key: "lagos",
    type: "hangout",
    title: "Beach day",
    area: "Lagos",
    currency: "NGN",
    timeZone: "Africa/Lagos",
    window: [2, 12],
    closesIn: 2,
    people: [
      { name: "Tolu", free: [2, 4, 5, 9], budget: 2_000_000 },
      { name: "Maya", free: [4, 5, 11], budget: 1_200_000, noGos: ["clubs"] },
      { name: "Dami", free: [2, 4, 9], budget: null },
      { name: "Jonas", free: [2, 3, 4], budget: 1_500_000 },
      { name: "Priya", free: null, budget: null },
    ],
    options: [
      { title: "Tarkwa Bay", day: 4, venue: "Tarkwa Bay", cost: 1_000_000, voters: ["Tolu", "Maya", "Jonas"] },
      { title: "Game night at Dami's", day: null, venue: "Dami's place", cost: 0, voters: ["Dami"] },
    ],
  },
  {
    key: "london",
    closesIn: -1,
    type: "birthday",
    title: "Maya's 30th",
    area: "London",
    currency: "GBP",
    timeZone: "Europe/London",
    window: [5, 19],
    people: [
      { name: "Maya", free: [6, 13, 14], budget: 8_000 },
      { name: "Tolu", free: [6, 13], budget: 6_000 },
      { name: "Jonas", free: [13, 14], budget: null },
      { name: "Femi", free: [6, 13], budget: 5_000, noGos: ["karaoke"] },
    ],
    options: [{ title: "Dinner in Soho", day: 13, venue: "Soho", cost: 4_500, voters: ["Maya", "Tolu", "Femi"] }],
  },
  {
    key: "lisbon",
    type: "trip",
    title: "Lisbon, 3 nights",
    area: "Lisbon",
    currency: "EUR",
    timeZone: "Europe/Lisbon",
    window: [14, 30],
    people: [
      { name: "Jonas", free: [20, 21, 22], budget: 60_000 },
      { name: "Tolu", free: [20, 21, 22], budget: 50_000 },
      { name: "Maya", free: [20, 21], budget: 45_000 },
      { name: "Dami", free: [20, 21, 22], budget: null },
      { name: "Priya", free: [20, 22], budget: 55_000 },
      { name: "Femi", free: [20, 21, 22], budget: 40_000 },
    ],
    options: [{ title: "Flat in Alfama", day: 20, venue: "Alfama, Lisbon", cost: 32_000, voters: ["Jonas", "Tolu", "Maya", "Femi"] }],
    lock: { option: 0, time: "11:00" },
    split: { collector: "Maya", eachMinor: 32_000, paid: ["Jonas", "Maya", "Tolu", "Femi"] },
  },
];

async function seed() {
  if (!process.argv.includes("--yes-this-db")) {
    console.error("This writes demo plans to the database db:migrate uses. Re-run with: pnpm db:seed --yes-this-db");
    process.exit(1);
  }
  const url = (config as { dbCredentials: { url: string } }).dbCredentials.url;
  if (!url) throw new Error("No database URL found. Run this the same way you run pnpm db:migrate.");
  const client = postgres(url, { prepare: false, max: 1 });
  const db = drizzle({ client, schema });

  const stale = previousIds();
  const existing = stale.length ? await db.select({ groupId: plans.groupId }).from(plans).where(inArray(plans.id, stale)) : [];
  if (existing.length) await db.delete(groups).where(inArray(groups.id, existing.map((e) => e.groupId)));

  const created: Record<string, DemoEntry> = {};
  for (const demo of DEMO) {
    const today = todayIn(demo.timeZone);
    const day = (n: number) => addDays(today, n);
    const lockedOption = demo.lock ? demo.options[demo.lock.option]! : null;

    await db.transaction(async (tx) => {
      const [group] = await tx.insert(groups).values({ name: demo.title }).returning();
      const [plan] = await tx
        .insert(plans)
        .values({
        groupId: group!.id,
        type: demo.type,
        title: demo.title,
        area: demo.area,
        currency: demo.currency,
        timeZone: demo.timeZone,
        dateWindowStart: day(demo.window[0]),
        dateWindowEnd: day(demo.window[1]),
        shareCode: generateShareCode(),
        status: demo.lock ? "locked" : demo.options.length ? "voting" : "collecting",
        lockedDate: lockedOption?.day != null ? day(lockedOption.day) : null,
        lockedTime: demo.lock?.time ?? null,
        lockedAt: demo.lock ? new Date() : null,
        answersCloseOn: demo.closesIn === undefined ? null : day(demo.closesIn),
        })
        .returning();
      const planId = plan!.id;

      const people = await tx
        .insert(participants)
        .values(demo.people.map((p, i) => ({ planId, displayName: p.name, linkToken: generateLinkToken(), isOrganiser: i === 0 })))
        .returning();
      const idOf = new Map(people.map((p) => [p.displayName, p.id]));
      created[demo.key] = { id: planId, tokens: Object.fromEntries(people.map((p) => [p.displayName, p.linkToken])) };
      const answered = demo.people.filter((p) => p.free);
      if (answered.length) {
        await tx.insert(constraints).values(
          answered.map((p) => ({
            planId,
            participantId: idOf.get(p.name)!,
            availableDates: p.free!.map(day),
            budgetMinor: p.budget,
            noGos: p.noGos ?? [],
          })),
        );
      }
      const optionRows = await tx
        .insert(options)
        .values(
          demo.options.map((o) => ({
            planId,
            title: o.title,
            date: o.day == null ? null : day(o.day),
            venue: o.venue,
            costPerPersonMinor: o.cost,
          })),
        )
        .returning();
      const voteRows = demo.options.flatMap((o, i) => o.voters.map((name) => ({ optionId: optionRows[i]!.id, participantId: idOf.get(name)! })));
      if (voteRows.length) await tx.insert(votes).values(voteRows);
      if (demo.lock) {
        await tx.update(plans).set({ lockedOptionId: optionRows[demo.lock.option]!.id }).where(eq(plans.id, planId));
      }

      if (demo.split) {
        const { collector, eachMinor, paid } = demo.split;
        await tx.insert(shares).values(
          people.map((p) => ({ planId, participantId: p.id, amountMinor: eachMinor, paidAt: paid.includes(p.displayName) ? new Date() : null })),
        );
        await tx.update(plans).set({ splitCollectorId: idOf.get(collector)! }).where(eq(plans.id, planId));
      }

      const organiser = people.find((p) => p.isOrganiser)!;
      console.log(`${demo.title.padEnd(18)} /plan/${planId}   organiser link: /me/${organiser.linkToken}`);
    });
  }
  writeFileSync(DEMO_FILE, JSON.stringify(created, null, 2) + "\n");
  await client.end();
}

seed().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
