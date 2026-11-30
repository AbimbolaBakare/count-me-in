import { formatOptionCost, type IsoDate, type MinorUnits, type PlanType } from "@countmein/core";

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


function dateParts(date: IsoDate, locale: string, options: Intl.DateTimeFormatOptions) {
  const parts = dtf(locale, options).formatToParts(utc(date));
  return (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value.replace(/\.$/, "") ?? "";
}

export function formatColumn(date: IsoDate, locale: string, withMonth = false): string {
  const get = dateParts(date, locale, { weekday: "short", day: "numeric", ...(withMonth ? { month: "short" } : {}) });
  const day = `${get("weekday")} ${get("day")}`;
  return withMonth ? `${day}\n${get("month")}` : day;
}

export function startedBy(organiser: string | null | undefined, ...details: (string | null | undefined | false)[]): string {
  return [organiser && `${organiser} started this`, ...details].filter(Boolean).join(" · ");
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

export function formatTime(time: string, locale: string): string {
  return dtf(locale, { hour: "numeric", minute: "2-digit" }).format(new Date(`1970-01-01T${time.slice(0, 5)}:00Z`));
}

export function formatWhen(date: IsoDate, time: string | null, locale: string): string {
  return time ? `${formatDayLabel(date, locale)} · ${formatTime(time, locale)}` : formatDayLabel(date, locale);
}

export function optionMeta(
  option: { date: IsoDate | null; venue: string | null; costPerPersonMinor: MinorUnits | null },
  currency: string,
  locale: string,
): string {
  return [option.date && formatDate(option.date, locale), option.venue, formatOptionCost(option.costPerPersonMinor, currency)]
    .filter(Boolean)
    .join(" · ");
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
  birthday: "With a bill split",
  trip: "Deposits and a cost split",
};
