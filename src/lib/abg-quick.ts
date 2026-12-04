import type { QuickAbgCase } from "@/content/abg-quick";

export const quickAbgChoices = {
  "respiratory-acidosis": "Respiratory acidosis",
  "respiratory-alkalosis": "Respiratory alkalosis",
  "metabolic-acidosis": "Metabolic acidosis",
  "metabolic-alkalosis": "Metabolic alkalosis",
  "no-single-process": "No single primary process fits",
  "within-intervals": "All three within teaching intervals",
} as const;

export type QuickAbgChoice = keyof typeof quickAbgChoices;

type QuickAbgAttempt = {
  cases: readonly QuickAbgCase[];
  index: number;
  selected: QuickAbgChoice | null;
  answers: readonly QuickAbgChoice[];
};

type QuickAbgAction =
  | { type: "choose"; index: number; choice: QuickAbgChoice }
  | { type: "check" | "next"; index: number }
  | { type: "start"; cases: readonly QuickAbgCase[] };

export function startQuickAbg(cases: readonly QuickAbgCase[]): QuickAbgAttempt {
  return { cases, index: 0, selected: null, answers: [] };
}

export function advanceQuickAbg(
  attempt: QuickAbgAttempt,
  action: QuickAbgAction,
): QuickAbgAttempt {
  if (action.type === "start")
    return action.cases.length ? startQuickAbg(action.cases) : attempt;
  if (action.index !== attempt.index || attempt.index >= attempt.cases.length)
    return attempt;

  const checked = attempt.answers.length > attempt.index;
  switch (action.type) {
    case "choose":
      return checked ? attempt : { ...attempt, selected: action.choice };
    case "check":
      return checked || attempt.selected === null
        ? attempt
        : { ...attempt, answers: [...attempt.answers, attempt.selected] };
    case "next":
      return checked
        ? { ...attempt, index: attempt.index + 1, selected: null }
        : attempt;
  }
}
