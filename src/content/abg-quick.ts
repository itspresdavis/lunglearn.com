import { abgCases } from "@/content/abg-lab";
import {
  abgBicarbonateReference,
  abgCompensationReference,
  abgDisordersReference,
  abgEditorial,
} from "@/content/abg-sources";
import type { EditorialRecord } from "@/lib/editorial";
import type { AcidBaseInput } from "@/lib/acid-base";
import type { QuickAbgChoice } from "@/lib/abg-quick";

type QuickAbgFeedback = {
  category: "primary" | "compensation" | "mixed";
  answer: QuickAbgChoice;
  interpretation: string;
  reasoning: string;
  response?: string;
};

export type QuickAbgCase = QuickAbgFeedback & {
  id: string;
  sample: AcidBaseInput;
};

const labFeedback = new Map<string, QuickAbgFeedback>([
  [
    "respiratory-pattern",
    {
      category: "primary",
      answer: "respiratory-acidosis",
      interpretation: "Respiratory acidosis",
      reasoning:
        "The pH of 7.26 indicates acidemia. The PaCO₂ of 60 mm Hg is elevated and explains the acidifying direction.",
      response:
        "HCO₃⁻ of 26 mEq/L fits the acute teaching estimate of 26–28 mEq/L. The chronic estimate is 30–32 mEq/L. One sample cannot establish timing.",
    },
  ],
  [
    "expected-response",
    {
      category: "compensation",
      answer: "metabolic-acidosis",
      interpretation:
        "Metabolic acidosis with an expected respiratory response",
      reasoning:
        "The pH of 7.29 indicates acidemia. HCO₃⁻ of 12 mEq/L is low, which supports a metabolic acidosis. The low PaCO₂ moves pH in the opposite direction.",
      response:
        "Winter’s formula gives 1.5 × 12 + 8 = 26 mm Hg, with an expected range of 24–28 mm Hg. PaCO₂ of 26 mm Hg fits the expected response. Other disturbances can still coexist.",
    },
  ],
  [
    "mixed-response",
    {
      category: "mixed",
      answer: "mixed-acidosis",
      interpretation:
        "Pattern suggests mixed metabolic and respiratory acidosis",
      reasoning:
        "The pH of 7.10 indicates acidemia. The HCO₃⁻ of 12 mEq/L supports metabolic acidosis.",
      response:
        "Winter’s formula gives an expected PaCO₂ of 24–28 mm Hg. The measured PaCO₂ of 40 mm Hg is above that range, which supports an additional respiratory acidosis despite being within the usual teaching interval.",
    },
  ],
  [
    "normal-ph",
    {
      category: "mixed",
      answer: "no-single-process",
      interpretation: "An in-range pH with two abnormal values",
      reasoning:
        "The pH of 7.40 is in range. Both PaCO₂ and HCO₃⁻ are elevated. The ratio between them keeps pH in range.",
      response:
        "If chronic respiratory acidosis were the only process, PaCO₂ of 60 mm Hg would give an HCO₃⁻ estimate of 30–32 mEq/L. The reported, calculated HCO₃⁻ of 36 mEq/L is higher, which raises the possibility of a concurrent metabolic alkalosis. Use prior results and clinical context to interpret the pattern.",
    },
  ],
]);

const casesFromLab = abgCases.flatMap(({ id, sample }): QuickAbgCase[] => {
  const feedback = labFeedback.get(id);
  return feedback ? [{ id, sample, ...feedback }] : [];
});

const additionalCases: QuickAbgCase[] = [
  {
    id: "brief-respiratory-alkalosis",
    category: "primary",
    sample: {
      pH: 7.48,
      paCO2: 32,
      bicarbonate: 23,
      bicarbonateSource: "blood-gas",
    },
    answer: "respiratory-alkalosis",
    interpretation: "Respiratory alkalosis",
    reasoning:
      "The pH of 7.48 indicates alkalemia. The PaCO₂ of 32 mm Hg is low and explains the alkalinizing direction.",
    response:
      "The 8 mm Hg drop from a teaching baseline of 40 gives an acute HCO₃⁻ estimate of 22.4–23.2 mEq/L. The reported HCO₃⁻ of 23 fits that estimate. Timing and cause require clinical context.",
  },
  {
    id: "within-teaching-intervals",
    category: "primary",
    sample: {
      pH: 7.4,
      paCO2: 40,
      bicarbonate: 24,
      bicarbonateSource: "blood-gas",
    },
    answer: "within-intervals",
    interpretation: "All three values are within their teaching intervals",
    reasoning:
      "pH is 7.40, PaCO₂ is 40 mm Hg, and HCO₃⁻ is 24 mEq/L. Each is within the adult arterial teaching interval shown in this drill.",
    response:
      "These three values address acid–base status. There is no PaO₂ or saturation here to assess oxygenation.",
  },
  {
    id: "metabolic-alkalosis",
    category: "compensation",
    sample: {
      pH: 7.5,
      paCO2: 48,
      bicarbonate: 36,
      bicarbonateSource: "blood-gas",
    },
    answer: "metabolic-alkalosis",
    interpretation: "Metabolic alkalosis with an expected respiratory response",
    reasoning:
      "The pH of 7.50 indicates alkalemia, and the HCO₃⁻ of 36 mEq/L moves pH upward. The higher PaCO₂ moves pH in the opposite direction.",
    response:
      "HCO₃⁻ is 12 mEq/L above the teaching baseline of 24. Using a rise of 0.6–0.75 mm Hg in PaCO₂ for each 1 mEq/L rise in HCO₃⁻ gives an approximate PaCO₂ estimate of 47.2–49 mm Hg from a baseline of 40. The measured PaCO₂ of 48 mm Hg fits that estimate.",
  },
  {
    id: "mixed-alkalosis",
    category: "mixed",
    sample: {
      pH: 7.62,
      paCO2: 30,
      bicarbonate: 30,
      bicarbonateSource: "blood-gas",
    },
    answer: "mixed-alkalosis",
    interpretation:
      "Pattern suggests mixed metabolic and respiratory alkalosis",
    reasoning:
      "The pH of 7.62 indicates alkalemia. High HCO₃⁻ and low PaCO₂ both move pH upward.",
    response:
      "Using metabolic alkalosis alone as a starting hypothesis, an HCO₃⁻ of 30 mEq/L gives an approximate PaCO₂ estimate of 43.6–44.5 mm Hg. The measured PaCO₂ of 30 mm Hg is substantially lower, which supports an additional respiratory alkalosis.",
  },
];

const authoredCases = [...casesFromLab, ...additionalCases];
export const quickAbgCases = [
  ...authoredCases.filter(({ category }) => category !== "mixed"),
  ...authoredCases.filter(({ category }) => category === "mixed"),
];

export const quickAbgReferences = [
  abgDisordersReference,
  {
    ...abgCompensationReference,
    note: "Winter’s formula and approximate respiratory compensation estimates.",
  },
  abgBicarbonateReference,
];

export const quickAbgEditorial: EditorialRecord = {
  ...abgEditorial,
  version: 2,
  corrections: [
    {
      on: "2026-12-04",
      note: "Distinguished mixed disorders from an in-range pH with abnormal values and checked the samples against their compensation estimates.",
    },
  ],
};
