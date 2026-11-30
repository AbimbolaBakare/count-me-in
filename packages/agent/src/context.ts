import {
  tallyVotes,
  todayIn,
  visibleAnswers,
  type ConstraintsInput,
  type CurrencyCode,
  type IsoDate,
  type OptionTally,
  type ParticipantConstraints,
  type PlanOption,
  type PlanStatus,
  type PlanType,
  type ShareRow,
  type Vote,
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
    lockedDate: IsoDate | null;
    lockedTime: string | null;
    lockedOptionId: string | null;
    answersCloseOn: IsoDate | null;
    splitCollectorId: string | null;
  };
  participants: { id: string; displayName: string; isOrganiser: boolean; responded: boolean }[];
  answers: ParticipantConstraints[];
  options: OptionTally[];
  shares: ShareRow[];
  viewer: { participantId: string; displayName: string; isOrganiser: boolean; answers: ConstraintsInput | null };
  today: IsoDate;
}

export interface PlanView {
  plan: PlanContext["plan"];
  participants: PlanContext["participants"];
  answers: (ParticipantConstraints & { notes: string })[];
  options: PlanOption[];
  votes: Vote[];
  shares: ShareRow[];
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
    options: tallyVotes(view.options, view.votes),
    shares: view.shares,
    viewer,
    today: todayIn(view.plan.timeZone, now),
  };
}
