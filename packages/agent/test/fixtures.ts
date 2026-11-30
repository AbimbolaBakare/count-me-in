import type { PlanContext } from "../src";

export function birthdayContext(viewer: "organiser" | "friend" = "organiser"): PlanContext {
  const participants = [
    { id: "p1", displayName: "Tobi", isOrganiser: true, responded: true },
    { id: "p2", displayName: "Ada", isOrganiser: false, responded: true },
    { id: "p3", displayName: "Kemi", isOrganiser: false, responded: true },
    { id: "p4", displayName: "Dami", isOrganiser: false, responded: false },
  ];
  const me = viewer === "organiser" ? participants[0]! : participants[1]!;
  return {
    plan: {
      id: "plan-1",
      title: "Tobi's 30th",
      type: "birthday",
      status: "collecting",
      area: "Lekki",
      currency: "NGN",
      timeZone: "Africa/Lagos",
      dateWindowStart: "2026-12-05",
      dateWindowEnd: "2026-12-20",
      lockedDate: null,
      lockedTime: null,
      lockedOptionId: null,
      answersCloseOn: null,
      splitCollectorId: null,
    },
    participants,
    answers: [
      { participantId: "p1", availableDates: ["2026-12-05", "2026-12-12", "2026-12-19"], budgetMinor: 5_000_000, noGos: [] },
      { participantId: "p2", availableDates: ["2026-12-12", "2026-12-19"], budgetMinor: 2_000_000, noGos: ["clubs"] },
      { participantId: "p3", availableDates: ["2026-12-05", "2026-12-12"], budgetMinor: null, noGos: [] },
    ],
    options: [],
    shares: [],
    viewer: {
      participantId: me.id,
      displayName: me.displayName,
      isOrganiser: me.isOrganiser,
      answers:
        viewer === "organiser"
          ? { availableDates: ["2026-12-05", "2026-12-12", "2026-12-19"], budgetMinor: 5_000_000, noGos: [], notes: "" }
          : { availableDates: ["2026-12-12", "2026-12-19"], budgetMinor: 2_000_000, noGos: ["clubs"], notes: "Vegetarian" },
    },
    today: "2026-11-20",
  };
}
