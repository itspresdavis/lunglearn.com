import type { QuickAbgCase } from "@/content/abg-quick";

export const quickAbgChoices = {
  "respiratory-acidosis": "Respiratory acidosis",
  "respiratory-alkalosis": "Respiratory alkalosis",
  "metabolic-acidosis": "Metabolic acidosis",
  "metabolic-alkalosis": "Metabolic alkalosis",
  "mixed-acidosis": "Mixed metabolic and respiratory acidosis",
  "mixed-alkalosis": "Mixed metabolic and respiratory alkalosis",
  "no-single-process": "In-range pH with abnormal values",
  "within-intervals": "All three within teaching intervals",
} as const;

export type QuickAbgChoice = keyof typeof quickAbgChoices;

export const quickAbgPhChoices = {
  acidemia: "Acidemia",
  alkalemia: "Alkalemia",
  "in-range-ph": "pH within the teaching interval",
} as const;

export type QuickAbgPhChoice = keyof typeof quickAbgPhChoices;
export type QuickAbgResponse = QuickAbgChoice | QuickAbgPhChoice;

type QuickAbgAttempt = {
  cases: readonly QuickAbgCase[];
  index: number;
  selected: QuickAbgResponse | null;
  answers: readonly QuickAbgResponse[];
};

type QuickAbgAction =
  | { type: "choose"; index: number; choice: QuickAbgResponse }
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
