import { assertIsoDate, isInWindow } from "./dates";
import type { DateWindow, IsoDate, ParticipantConstraints } from "./types";

export interface DateCandidate {
  date: IsoDate;
  available: string[];
  unavailable: string[];
  count: number;
  everyone: boolean;
}

export interface FindCommonDatesOptions {
  window?: DateWindow;
  limit?: number;
}

export function findCommonDates(
  constraints: readonly ParticipantConstraints[],
  options: FindCommonDatesOptions = {},
): DateCandidate[] {
  const { window, limit } = options;
  const total = constraints.length;
  const byDate = new Map<IsoDate, string[]>();

  for (const c of constraints) {
    for (const raw of new Set(c.availableDates)) {
      const date = assertIsoDate(raw);
      if (window && !isInWindow(date, window)) continue;
      const list = byDate.get(date);
      if (list) list.push(c.participantId);
      else byDate.set(date, [c.participantId]);
    }
  }

  const ranked = [...byDate.entries()]
    .map(([date, available]) => ({
      date,
      available,
      unavailable: constraints.map((c) => c.participantId).filter((id) => !available.includes(id)),
      count: available.length,
      everyone: total > 0 && available.length === total,
    }))
    .sort((a, b) => b.count - a.count || a.date.localeCompare(b.date));

  return limit === undefined ? ranked : ranked.slice(0, Math.max(0, limit));
}

export interface RegisterGrid {
  dates: IsoDate[];
  rows: { participantId: string; responded: boolean; free: boolean[] }[];
  highlight: number | null;
  top: DateCandidate | null;
}

export function registerGrid(
  people: readonly { id: string; responded: boolean }[],
  constraints: readonly Pick<ParticipantConstraints, "participantId" | "availableDates">[],
  best: readonly DateCandidate[],
  maxDates = 4,
): RegisterGrid {
  const dates = best.slice(0, maxDates).map((d) => d.date).sort();
  const free = new Map(constraints.map((c) => [c.participantId, new Set(c.availableDates)]));
  const top = best[0] ?? null;
  return {
    dates,
    rows: people.map((p) => ({
      participantId: p.id,
      responded: p.responded,
      free: dates.map((d) => p.responded && !!free.get(p.id)?.has(d)),
    })),
    highlight: top ? dates.indexOf(top.date) : null,
    top,
  };
}
