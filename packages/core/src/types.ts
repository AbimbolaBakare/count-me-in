export const PLAN_TYPES = ["hangout", "birthday", "trip"] as const;
export type PlanType = (typeof PLAN_TYPES)[number];

export const PLAN_STATUSES = ["collecting", "voting", "locked"] as const;
export type PlanStatus = (typeof PLAN_STATUSES)[number];

export type IsoDate = string;

export type MinorUnits = number;

export type CurrencyCode = string;

export interface ParticipantConstraints {
  participantId: string;
  availableDates: IsoDate[];
  budgetMinor: MinorUnits | null;
  noGos: string[];
}

export interface DateWindow {
  start: IsoDate;
  end: IsoDate;
}
