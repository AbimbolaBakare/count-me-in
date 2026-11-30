import {
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { PLAN_STATUSES, PLAN_TYPES } from "@countmein/core";

export const planType = pgEnum("plan_type", PLAN_TYPES);
export const planStatus = pgEnum("plan_status", PLAN_STATUSES);

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const money = (name: string) => bigint(name, { mode: "number" });

export const groups = pgTable("groups", {
  id: id(),
  name: text("name").notNull(),
  createdAt: createdAt(),
}).enableRLS();

export const plans = pgTable(
  "plans",
  {
    id: id(),
    groupId: uuid("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
    type: planType("type").notNull(),
    title: text("title").notNull(),
    status: planStatus("status").notNull().default("collecting"),
    area: text("area").notNull().default(""),
    currency: text("currency").notNull(),
    timeZone: text("time_zone").notNull(),
    dateWindowStart: date("date_window_start", { mode: "string" }).notNull(),
    dateWindowEnd: date("date_window_end", { mode: "string" }).notNull(),
    shareCode: text("share_code").notNull().unique(),
    lockedDate: date("locked_date", { mode: "string" }),
    lockedTime: text("locked_time"),
    lockedOptionId: uuid("locked_option_id"),
    lockedAt: timestamp("locked_at", { withTimezone: true }),
    answersCloseOn: date("answers_close_on", { mode: "string" }),
    splitCollectorId: uuid("split_collector_id"),
    createdAt: createdAt(),
  },
  (t) => [
    index("plans_group_id_idx").on(t.groupId),
    check("plans_locked_check", sql`(${t.status} = 'locked') = (${t.lockedDate} IS NOT NULL)`),
    check("plans_date_window_check", sql`${t.dateWindowEnd} >= ${t.dateWindowStart}`),
  ],
).enableRLS();

export const participants = pgTable(
  "participants",
  {
    id: id(),
    planId: uuid("plan_id").notNull().references(() => plans.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull(),
    linkToken: text("link_token").notNull().unique(),
    isOrganiser: boolean("is_organiser").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("participants_plan_id_idx").on(t.planId)],
).enableRLS();

export const constraints = pgTable(
  "constraints",
  {
    id: id(),
    planId: uuid("plan_id").notNull().references(() => plans.id, { onDelete: "cascade" }),
    participantId: uuid("participant_id")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    availableDates: date("available_dates", { mode: "string" }).array().notNull().default(sql`'{}'`),
    budgetMinor: money("budget_minor"),
    noGos: text("no_gos").array().notNull().default(sql`'{}'`),
    notes: text("notes").notNull().default(""),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique("constraints_plan_participant_unique").on(t.planId, t.participantId),
    check("constraints_budget_check", sql`${t.budgetMinor} IS NULL OR ${t.budgetMinor} >= 0`),
  ],
).enableRLS();

export const options = pgTable(
  "options",
  {
    id: id(),
    planId: uuid("plan_id").notNull().references(() => plans.id, { onDelete: "cascade" }),
    round: integer("round").notNull().default(1),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    date: date("date", { mode: "string" }),
    venue: text("venue"),
    costPerPersonMinor: money("cost_per_person_minor"),
    createdAt: createdAt(),
  },
  (t) => [
    index("options_plan_id_idx").on(t.planId),
    check("options_cost_check", sql`${t.costPerPersonMinor} IS NULL OR ${t.costPerPersonMinor} >= 0`),
  ],
).enableRLS();

export const votes = pgTable(
  "votes",
  {
    id: id(),
    optionId: uuid("option_id").notNull().references(() => options.id, { onDelete: "cascade" }),
    participantId: uuid("participant_id")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [unique("votes_option_participant_unique").on(t.optionId, t.participantId)],
).enableRLS();

export const expenses = pgTable(
  "expenses",
  {
    id: id(),
    planId: uuid("plan_id").notNull().references(() => plans.id, { onDelete: "cascade" }),
    payerParticipantId: uuid("payer_participant_id")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    description: text("description").notNull(),
    amountMinor: money("amount_minor").notNull(),
    splitParticipantIds: uuid("split_participant_ids").array().notNull().default(sql`'{}'`),
    createdAt: createdAt(),
  },
  (t) => [
    index("expenses_plan_id_idx").on(t.planId),
    check("expenses_amount_check", sql`${t.amountMinor} >= 0`),
  ],
).enableRLS();

export const itineraryItems = pgTable(
  "itinerary_items",
  {
    id: id(),
    planId: uuid("plan_id").notNull().references(() => plans.id, { onDelete: "cascade" }),
    day: date("day", { mode: "string" }).notNull(),
    time: text("time"),
    place: text("place").notNull(),
    costMinor: money("cost_minor"),
    notes: text("notes").notNull().default(""),
    createdAt: createdAt(),
  },
  (t) => [index("itinerary_items_plan_id_idx").on(t.planId)],
).enableRLS();

export const shares = pgTable(
  "shares",
  {
    planId: uuid("plan_id").notNull().references(() => plans.id, { onDelete: "cascade" }),
    participantId: uuid("participant_id")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    amountMinor: money("amount_minor").notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.planId, t.participantId] }),
    check("shares_amount_check", sql`${t.amountMinor} >= 0`),
  ],
).enableRLS();

export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] })],
).enableRLS();
