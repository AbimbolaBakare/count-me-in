import { z } from "zod";
import { EARLIEST_TIME_ZONE, isIsoDate, isTimeZone, todayIn } from "./dates";
import { validateDeadline } from "./deadline";
import { isCurrencyCode } from "./money";
import { uniqueIgnoringCase, validateDateWindow } from "./plan";
import { PLAN_TYPES } from "./types";

export const isoDateSchema = z.string().refine(isIsoDate, "Use a real date (YYYY-MM-DD).");

const displayName = z.string().trim().min(1, "Add your name.").max(40, "Keep it under 40 characters.");

export const createPlanInput = z
  .object({
    type: z.enum(PLAN_TYPES),
    title: z.string().trim().min(1, "Give the plan a name.").max(80),
    area: z.string().trim().max(80).default(""),
    dateWindowStart: isoDateSchema,
    dateWindowEnd: isoDateSchema,
    organiserName: displayName,
    currency: z.string().trim().toUpperCase().refine(isCurrencyCode, "Pick a currency."),
    timeZone: z.preprocess((v) => v || undefined, z.string().refine(isTimeZone, "Unknown time zone.").optional()),
    answersCloseOn: z.preprocess((v) => v || null, isoDateSchema.nullable()).default(null),
  })
  .superRefine((v, ctx) => {
    const error = validateDateWindow({ start: v.dateWindowStart, end: v.dateWindowEnd });
    if (error) ctx.addIssue({ code: "custom", path: ["dateWindowEnd"], message: error });
    const zone = v.timeZone && isTimeZone(v.timeZone) ? v.timeZone : EARLIEST_TIME_ZONE;
    if (v.dateWindowStart < todayIn(zone)) {
      ctx.addIssue({ code: "custom", path: ["dateWindowStart"], message: "Start from today or later." });
    }
    const deadlineError = v.answersCloseOn ? validateDeadline(v.answersCloseOn, v.dateWindowEnd, todayIn(zone)) : null;
    if (deadlineError) ctx.addIssue({ code: "custom", path: ["answersCloseOn"], message: deadlineError });
  })
  .transform((v) => ({ ...v, timeZone: v.timeZone ?? "UTC" }));
export type CreatePlanInput = z.infer<typeof createPlanInput>;

export const joinPlanInput = z.object({
  shareCode: z.string().trim().min(1),
  displayName,
});
export type JoinPlanInput = z.infer<typeof joinPlanInput>;

export const constraintsInput = z.object({
  availableDates: z
    .array(isoDateSchema)
    .max(366)
    .transform((dates) => [...new Set(dates)].sort()),
  budgetMinor: z.number().int().nonnegative().nullable(),
  noGos: z
    .array(z.string().trim().min(1, "A no-go can't be empty.").max(60, "Keep each no-go under 60 characters."))
    .max(20, "Keep it to 20 no-gos.")
    .transform(uniqueIgnoringCase),
  notes: z.string().trim().max(500, "Keep notes under 500 characters.").default(""),
});
export type ConstraintsInput = z.infer<typeof constraintsInput>;
