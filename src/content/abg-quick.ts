import { abgCases } from "@/content/abg-lab";
import {
  abgCompensationReference,
  abgDisordersReference,
} from "@/content/abg-sources";
import type { AcidBaseInput } from "@/lib/acid-base";
import type { QuickAbgChoice } from "@/lib/abg-quick";

type QuickAbgFeedback = {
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
      answer: "metabolic-acidosis",
      interpretation:
        "Metabolic acidosis with an expected respiratory response",
      reasoning:
        "The pH of 7.29 indicates acidemia. HCO₃⁻ of 12 mEq/L is low, which supports a metabolic acidosis. The low PaCO₂ moves pH in the opposite direction.",
      response:
        "Winter’s formula gives 1.5 × 12 + 8 = 26 mm Hg, with an expected range of 24–28 mm Hg. The measured PaCO₂ of 26 mm Hg is in that range.",
    },
  ],
  [
    "mixed-response",
    {
      answer: "no-single-process",
      interpretation: "Mixed metabolic and respiratory acidosis",
      reasoning:
        "The pH of 7.10 indicates acidemia. The HCO₃⁻ of 12 mEq/L supports metabolic acidosis.",
      response:
        "Winter’s formula gives an expected PaCO₂ of 24–28 mm Hg. The measured PaCO₂ of 40 mm Hg is above that range, which supports an additional respiratory acidosis despite being within the usual teaching interval.",
    },
  ],
  [
    "normal-ph",
    {
      answer: "no-single-process",
      interpretation: "An in-range pH with two abnormal values",
      reasoning:
        "The pH of 7.40 is in range. Both PaCO₂ and HCO₃⁻ are elevated. The ratio between them keeps pH in range.",
      response:
        "If chronic respiratory acidosis were present, PaCO₂ of 60 mm Hg would give a bicarbonate estimate of 30–32 mEq/L. The measured HCO₃⁻ of 36 mEq/L is higher, so consider an additional metabolic alkalosis. Prior results and clinical context are needed to assign the primary process.",
    },
  ],
]);

const casesFromLab = abgCases.flatMap(({ id, sample }): QuickAbgCase[] => {
  const feedback = labFeedback.get(id);
  return feedback ? [{ id, sample, ...feedback }] : [];
});

// Exact worked values from the ward-round simulation and ABG framework.
const additionalCases: QuickAbgCase[] = [
  {
    id: "brief-respiratory-alkalosis",
    sample: {
      pH: 7.48,
      paCO2: 32,
      bicarbonate: 24,
      bicarbonateSource: "blood-gas",
    },
    answer: "respiratory-alkalosis",
    interpretation: "Respiratory alkalosis",
    reasoning:
      "The pH of 7.48 indicates alkalemia. The PaCO₂ of 32 mm Hg is low and explains the alkalinizing direction.",
    response:
      "HCO₃⁻ of 24 mEq/L is within the teaching interval. The values help name the acid–base pattern. Timing and cause require clinical context.",
  },
  {
    id: "within-teaching-intervals",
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
];

export const quickAbgCases = [
  ...casesFromLab.filter(({ answer }) => answer !== "no-single-process"),
  ...additionalCases,
  ...casesFromLab.filter(({ answer }) => answer === "no-single-process"),
];

export const quickAbgReferences = [
  abgDisordersReference,
  {
    ...abgCompensationReference,
    note: "Winter’s formula and approximate respiratory compensation estimates.",
  },
];
