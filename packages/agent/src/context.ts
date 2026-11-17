import {
  todayIn,
  visibleAnswers,
  type ConstraintsInput,
  type CurrencyCode,
  type IsoDate,
  type ParticipantConstraints,
  type PlanStatus,
  type PlanType,
} from "@countmein/core";

export interface PlanContext {
  plan: {
    id: string;
    title: string;
    type: PlanType;
    status: PlanStatus;
    area: string;
    currency: CurrencyCode;
    timeZone: string;
    dateWindowStart: IsoDate;
    dateWindowEnd: IsoDate;
  };
  participants: { id: string; displayName: string; isOrganiser: boolean; responded: boolean }[];
  answers: ParticipantConstraints[];
  viewer: { participantId: string; displayName: string; isOrganiser: boolean; answers: ConstraintsInput | null };
  today: IsoDate;
}

export interface PlanView {
  plan: PlanContext["plan"];
  participants: PlanContext["participants"];
  answers: (ParticipantConstraints & { notes: string })[];
}

export function buildPlanContext(view: PlanView, viewerId: string, now: Date = new Date()): PlanContext | null {
  const me = view.participants.find((p) => p.id === viewerId);
  if (!me) return null;
  const mine = view.answers.find((a) => a.participantId === viewerId);
  const viewer = {
    participantId: me.id,
    displayName: me.displayName,
    isOrganiser: me.isOrganiser,
    answers: mine
      ? { availableDates: mine.availableDates, budgetMinor: mine.budgetMinor, noGos: mine.noGos, notes: mine.notes }
      : null,
  };
  return {
    plan: view.plan,
    participants: view.participants,
    answers: visibleAnswers(view.answers, viewer),
    viewer,
    today: todayIn(view.plan.timeZone, now),
  };
}
