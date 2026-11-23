import type { IsoDate, PlanType } from "@countmein/core";

const utc = (date: IsoDate) => new Date(`${date}T00:00:00Z`);

const formatters = new Map<string, Intl.DateTimeFormat>();

function dtf(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
    formatters.set(key, f);
  }
  return f;
}

const SHORT: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

export function formatDate(date: IsoDate, locale: string): string {
  return dtf(locale, SHORT).format(utc(date));
}

export function formatDateParts(date: IsoDate, locale: string) {
  const parts = dtf(locale, SHORT).formatToParts(utc(date));
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return { weekday: get("weekday"), day: get("day"), month: get("month") };
}

export function formatRange(start: IsoDate, end: IsoDate, locale: string): string {
  return start === end ? formatDate(start, locale) : `${formatDate(start, locale)} – ${formatDate(end, locale)}`;
}

export function formatMonth(date: IsoDate, locale: string): string {
  return dtf(locale, { month: "long", year: "numeric" }).format(utc(date));
}

export function formatDayLabel(date: IsoDate, locale: string): string {
  return dtf(locale, { weekday: "long", day: "numeric", month: "long" }).format(utc(date));
}

export function isoWeekday(date: IsoDate): number {
  return utc(date).getUTCDay() || 7;
}

export function weekdayLabels(firstDay: number, locale: string): string[] {
  const f = dtf(locale, { weekday: "narrow" });
  return Array.from({ length: 7 }, (_, i) => f.format(utc(`2024-01-0${((firstDay - 1 + i) % 7) + 1}`)));
}

export function weekOffset(date: IsoDate, firstDay: number): number {
  return (isoWeekday(date) - firstDay + 7) % 7;
}

export const PLAN_TYPE_LABEL: Record<PlanType, string> = {
  hangout: "Hangout",
  birthday: "Birthday",
  trip: "Trip",
};

export function appUrl(path: string): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const base = process.env.NEXT_PUBLIC_APP_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3000");
  return new URL(path, base).toString();
}

export const PLAN_TYPE_BLURB: Record<PlanType, string> = {
  hangout: "An evening or a day out",
  birthday: "Someone's big day",
  trip: "A few days away",
};
