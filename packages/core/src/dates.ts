import type { DateWindow, IsoDate } from "./types";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string): value is IsoDate {
  if (!ISO_DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function assertIsoDate(value: string): IsoDate {
  if (!isIsoDate(value)) throw new RangeError(`Invalid date: ${value}`);
  return value;
}

export function daysInWindow(window: DateWindow): number {
  const start = Date.parse(`${assertIsoDate(window.start)}T00:00:00Z`);
  const end = Date.parse(`${assertIsoDate(window.end)}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000) + 1;
}

export function enumerateDates(window: DateWindow): IsoDate[] {
  const count = daysInWindow(window);
  const out: IsoDate[] = [];
  const start = new Date(`${window.start}T00:00:00Z`);
  for (let i = 0; i < count; i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

export function addDays(date: IsoDate, days: number): IsoDate {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isInWindow(date: IsoDate, window: DateWindow): boolean {
  return date >= window.start && date <= window.end;
}

export function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export const EARLIEST_TIME_ZONE = "Etc/GMT+12";

const dayFormatters = new Map<string, Intl.DateTimeFormat>();

export function todayIn(timeZone: string, now: Date = new Date()): IsoDate {
  let f = dayFormatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
    dayFormatters.set(timeZone, f);
  }
  const parts = f.formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export const DATE_PRESETS = ["this-weekend", "next-weekend", "two-weeks"] as const;
export type DatePreset = (typeof DATE_PRESETS)[number];

export function presetWindow(preset: DatePreset, today: IsoDate): DateWindow {
  if (preset === "two-weeks") return { start: today, end: addDays(today, 13) };
  const day = new Date(`${today}T00:00:00Z`).getUTCDay();
  const saturday = day === 0 ? addDays(today, -1) : addDays(today, 6 - day);
  if (preset === "this-weekend") return { start: saturday < today ? today : saturday, end: addDays(saturday, 1) };
  return { start: addDays(saturday, 7), end: addDays(saturday, 8) };
}
