import type { IsoDate, PlanType } from "@countmein/core";

const SHORT = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function formatDate(date: IsoDate): string {
  return SHORT.format(new Date(`${date}T00:00:00Z`));
}

export function formatDateParts(date: IsoDate) {
  const parts = SHORT.formatToParts(new Date(`${date}T00:00:00Z`));
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return { weekday: get("weekday"), day: get("day"), month: get("month") };
}

export const PLAN_TYPE_LABEL: Record<PlanType, string> = {
  hangout: "Hangout",
  birthday: "Birthday",
  trip: "Trip",
};

export function appUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return new URL(path, base).toString();
}
