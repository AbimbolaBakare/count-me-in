import { assertMinorUnits } from "./money";
import type { MinorUnits, ParticipantConstraints } from "./types";

export interface BudgetFit {
  fits: boolean;
  within: string[];
  over: { participantId: string; budgetMinor: MinorUnits; shortByMinor: MinorUnits }[];
}

export function checkBudgetFit(
  optionCostMinor: MinorUnits,
  constraints: readonly ParticipantConstraints[],
): BudgetFit {
  assertMinorUnits(optionCostMinor, "optionCostMinor");
  const within: string[] = [];
  const over: BudgetFit["over"] = [];

  for (const c of constraints) {
    if (c.budgetMinor === null || c.budgetMinor >= optionCostMinor) {
      within.push(c.participantId);
    } else {
      over.push({
        participantId: c.participantId,
        budgetMinor: c.budgetMinor,
        shortByMinor: optionCostMinor - c.budgetMinor,
      });
    }
  }

  return { fits: over.length === 0, within, over };
}
