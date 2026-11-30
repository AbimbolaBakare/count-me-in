import { tool } from "ai";
import { z } from "zod";
import {
  checkBudgetFit,
  checkOption,
  formatOptionCost,
  answerState,
  isLocked,
  lockedDetails,
  splitSummary,
  findCommonDates,
  formatMoney,
  majorToMinor,
  mergeAnswers,
  nonVoters,
  openWindow,
  type MinorUnits,
} from "@countmein/core";
import type { PlanContext } from "./context";

export function createPlanTools(ctx: PlanContext) {
  const nameOf = new Map(ctx.participants.map((p) => [p.id, p.displayName]));
  const names = (ids: readonly string[]) => ids.map((id) => nameOf.get(id) ?? "Someone");
  const waiting = ctx.participants.filter((p) => !p.responded).map((p) => p.displayName);
  const { currency } = ctx.plan;
  const money = (minor: MinorUnits) => formatMoney(minor, currency);
  const toMinor = (amount: number): MinorUnits | null => {
    try {
      return majorToMinor(amount, currency);
    } catch {
      return null;
    }
  };
  const badAmount = (amount: number) => ({ ok: false as const, error: `${amount} isn't a valid ${currency} amount.` });

  const get_plan_status = tool({
    description:
      "Get the plan's details and who has or hasn't answered yet. Call this before summarising the plan.",
    inputSchema: z.object({}),
    execute: async () => {
      const split = splitSummary(ctx.shares, ctx.plan.splitCollectorId, ctx.viewer.participantId);
      return {
      title: ctx.plan.title,
      type: ctx.plan.type,
      status: ctx.plan.status,
      area: ctx.plan.area || null,
      currency,
      dateWindow: { start: ctx.plan.dateWindowStart, end: ctx.plan.dateWindowEnd },
      locked: lockedDetails(ctx.plan, ctx.options.map((t) => t.option)),
      answersCloseOn: ctx.plan.answersCloseOn,
      costSplit: split && {
        collector: split.collectorId ? (nameOf.get(split.collectorId) ?? null) : null,
        paid: names(split.paidIds),
        notPaidYet: names(split.unpaidIds),
      },
      answered: ctx.participants.filter((p) => p.responded).map((p) => p.displayName),
      waiting,
      };
    },
  });

  const find_common_dates = tool({
    description:
      "Rank dates in the plan window by how many people who answered can make them. " +
      "Always use this instead of working out overlaps yourself. " +
      "`everyoneFree` lists every date in the window that all who answered can make (complete, not limited). " +
      "`dates` is the top `limit` dates with who can and can't come.",
    inputSchema: z.object({
      limit: z.number().int().min(1).max(10).default(5).describe("How many dates to return"),
    }),
    execute: async ({ limit }) => {
      const open = openWindow(ctx.plan, ctx.today);
      if (!open) return { answeredCount: ctx.answers.length, waiting, windowPassed: true, everyoneFree: [], dates: [] };
      const all = findCommonDates(ctx.answers, { window: open });
      return {
        answeredCount: ctx.answers.length,
        waiting,
        everyoneFree: all.filter((d) => d.everyone).map((d) => d.date),
        dates: all.slice(0, limit).map((d) => ({
          date: d.date,
          count: d.count,
          everyone: d.everyone,
          available: names(d.available),
          unavailable: names(d.unavailable),
        })),
      };
    },
  });

  const propose_my_answers = tool({
    description:
      "Draft a change to the viewer's own answers for them to confirm. This does NOT save anything: " +
      "the viewer taps Save on the draft. Only send the fields they changed; omitted fields keep their saved values. " +
      "availableDates replaces the saved list, so include saved dates they still want. " +
      "Resolve relative dates (\"weekends\", \"next Friday\") against today's date and the plan window.",
    inputSchema: z.object({
      availableDates: z
        .array(z.string().describe("YYYY-MM-DD"))
        .optional()
        .describe("Every date the viewer can make, from today to the end of the plan window"),
      budget: z
        .number()
        .nonnegative()
        .nullable()
        .optional()
        .describe(`Max spend per person in ${currency}, as a plain number; null clears it`),
      noGos: z.array(z.string()).optional().describe("Full list of things they won't do or places they won't go"),
      notes: z.string().optional().describe("Anything else worth passing on, briefly"),
    }),
    execute: async ({ budget, ...patch }) => {
      const budgetMinor = budget == null ? budget : toMinor(budget);
      if (budget != null && budgetMinor == null) return badAmount(budget);
      const checked = mergeAnswers(ctx.viewer.answers, { ...patch, budgetMinor }, ctx.plan, ctx.today);
      if (!checked.ok) return { ok: false as const, error: checked.message };
      return { ok: true as const, draft: checked.answers };
    },
  });

  const get_options = tool({
    description:
      "List the options the group is voting on, most votes first, with who voted for each and who hasn't voted yet. " +
      "People can vote for every option they'd be happy with.",
    inputSchema: z.object({}),
    execute: async () => ({
      options: ctx.options.map(({ option, voterIds, leading }) => ({
        title: option.title,
        details: option.description || null,
        date: option.date,
        venue: option.venue,
        cost: formatOptionCost(option.costPerPersonMinor, currency),
        votes: voterIds.length,
        voters: names(voterIds),
        leading,
      })),
      notVotedYet: names(nonVoters(ctx.options, ctx.participants.map((p) => p.id))),
    }),
  });

  const propose_option = tool({
    description:
      "Draft an option for the group to vote on, for the organiser to confirm. Organiser only. This does NOT add it: " +
      "the organiser taps Add on the draft. Use find_common_dates first if you pick a date, and check_budget_fit if there's a cost.",
    inputSchema: z.object({
      title: z.string().describe("Short name, e.g. \"Dinner at a rooftop place\""),
      description: z.string().optional().describe("One line of detail"),
      date: z.string().nullable().optional().describe("YYYY-MM-DD inside the plan window, or null if undecided"),
      venue: z.string().nullable().optional().describe("Place or area, if known"),
      costPerPerson: z.number().nonnegative().nullable().optional().describe(`Estimated cost per person in ${currency}`),
    }),
    execute: async ({ costPerPerson, ...rest }) => {
      const costPerPersonMinor = costPerPerson == null ? null : toMinor(costPerPerson);
      if (costPerPerson != null && costPerPersonMinor == null) return badAmount(costPerPerson);
      const checked = checkOption({ ...rest, costPerPersonMinor }, ctx.plan, ctx.viewer, ctx.today, ctx.options.length);
      if (!checked.ok) return { ok: false as const, error: checked.message };
      return { ok: true as const, draft: checked.option };
    },
  });

  const check_budget_fit = tool({
    description:
      "Check a per-person cost against everyone's private budget. Organiser only. " +
      "Say who is over budget only to the organiser, never quote anyone's exact budget.",
    inputSchema: z.object({
      costPerPerson: z.number().nonnegative().describe(`Cost per person in ${currency}, as a plain number`),
    }),
    execute: async ({ costPerPerson }) => {
      if (!ctx.viewer.isOrganiser) {
        return { ok: false as const, error: "Only the organiser can check budgets." };
      }
      const cost = toMinor(costPerPerson);
      if (cost === null) return badAmount(costPerPerson);
      const fit = checkBudgetFit(cost, ctx.answers);
      return {
        ok: true as const,
        cost: money(cost),
        fits: fit.fits,
        withinCount: fit.within.length,
        over: fit.over.map((o) => ({
          name: names([o.participantId])[0],
          shortBy: money(o.shortByMinor),
        })),
        noBudgetGiven: names(
          ctx.answers.filter((a) => a.budgetMinor === null).map((a) => a.participantId),
        ),
      };
    },
  });

  return { get_plan_status, find_common_dates, propose_my_answers, get_options, propose_option, check_budget_fit };
}

export type PlanTools = ReturnType<typeof createPlanTools>;
export type PlanToolName = keyof PlanTools;

export function activePlanTools(ctx: PlanContext): PlanToolName[] {
  const open = !isLocked(ctx.plan);
  const answering = answerState(ctx.plan, ctx.today).kind === "open";
  const tools: PlanToolName[] = ["get_plan_status", "find_common_dates", "get_options"];
  if (answering) tools.push("propose_my_answers");
  if (ctx.viewer.isOrganiser) tools.push("check_budget_fit");
  if (ctx.viewer.isOrganiser && open) tools.push("propose_option");
  return tools;
}
