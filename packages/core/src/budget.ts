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

export type SpendTier = "cheap" | "middle" | "treat";

export function spendTiers(costs: readonly (MinorUnits | null)[]): { tier: SpendTier; minor: MinorUnits }[] {
  const sorted = [...new Set(costs.filter((c): c is MinorUnits => c !== null && c > 0))].sort((a, b) => a - b);
  if (sorted.length < 2) return [];
  if (sorted.length === 2) return [{ tier: "cheap", minor: sorted[0]! }, { tier: "treat", minor: sorted[1]! }];
  return [
    { tier: "cheap", minor: sorted[0]! },
    { tier: "middle", minor: sorted[Math.floor(sorted.length / 2)]! },
    { tier: "treat", minor: sorted.at(-1)! },
  ];
}
