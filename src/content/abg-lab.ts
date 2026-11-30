import type { AcidBaseInput } from "@/lib/acid-base";
import type { LessonCheckItem } from "@/lib/lesson-feedback";
import { abgEditorial, abgReferences } from "@/content/abg-sources";

export type AbgStep = LessonCheckItem & {
  id: string;
  hint: string;
  choiceRationales: string[];
};
export type AbgCase = {
  id: string;
  version: number;
  title: string;
  objective: string;
  context: string;
  sample: AcidBaseInput;
  steps: AbgStep[];
  takeaway: string;
};

// Authored answers are independent of the interpretation engine. This is a small
// teaching collection, not a diagnostic dataset or a reviewed examination bank.
export const abgCases: AbgCase[] = [
  {
    id: "respiratory-pattern",
    version: 1,
    title: "Start with direction",
    objective: "Separate the pH finding from the process explaining it.",
    context:
      "Fictional adult arterial sample. Timing, medical history and oxygenation values are not supplied. Bicarbonate is reported as calculated from this sample; values are rounded.",
    sample: {
      pH: 7.26,
      paCO2: 60,
      bicarbonate: 26,
      bicarbonateSource: "blood-gas",
    },
    steps: [
      {
        id: "ph",
        question: "How would you describe the pH?",
        hint: "Compare 7.26 with the lower boundary, 7.35.",
        choices: ["Acidemia", "Alkalemia", "Inside the teaching interval"],
        answer: 0,
        choiceRationales: [
          "7.26 is below 7.35.",
          "Alkalemia requires a pH above the upper boundary, 7.45.",
          "7.26 is below the displayed interval.",
        ],
        explanation:
          "Name the finding first. Acidemia describes pH; it does not yet identify the cause.",
      },
      {
        id: "process",
        question: "Which change helps explain this direction?",
        hint: "An increase in CO2 lowers the bicarbonate-to-dissolved-CO2 ratio when bicarbonate is held constant.",
        choices: [
          "High PaCO2: a respiratory acidosis pattern",
          "High bicarbonate: metabolic acidosis",
          "Low PaCO2: respiratory alkalosis",
        ],
        answer: 0,
        choiceRationales: [
          "PaCO2 is 60 mm Hg, above 45, and its direction agrees with acidemia.",
          "Bicarbonate is at the upper teaching boundary; a decrease, not an increase, favors metabolic acidosis.",
          "The sample's PaCO2 is high, not low.",
        ],
        explanation:
          "pH and PaCO2 support a respiratory acidosis pattern. This identifies a process, not its underlying cause.",
      },
      {
        id: "compensation",
        question:
          "Using a baseline of 40 mm Hg and 24 mEq/L, which acute estimate matches a 20 mm Hg CO2 rise?",
        hint: "Use an increase of 1–2 mEq/L bicarbonate per 10 mm Hg CO2 rise.",
        choices: ["26–28 mEq/L", "44–64 mEq/L", "20–22 mEq/L"],
        answer: 0,
        choiceRationales: [
          "Two increments of 10 produce a 2–4 mEq/L rise above 24.",
          "The coefficient is per 10 mm Hg, not per 1 mm Hg.",
          "This subtracts bicarbonate despite a rise in CO2.",
        ],
        explanation:
          "26 lies in the acute teaching band. The chronic estimate is 30–32. A numerical fit alone does not establish how long the process has been present.",
      },
      {
        id: "limits",
        question: "What can you conclude about oxygen delivery?",
        hint: "No PaO2, saturation, hemoglobin or cardiac output is provided.",
        choices: [
          "It is normal because bicarbonate is 26",
          "These values are insufficient to assess it",
          "It must be low because pH is low",
        ],
        answer: 1,
        choiceRationales: [
          "Bicarbonate does not measure oxygen transport.",
          "Oxygen delivery requires additional oxygen-content and flow information.",
          "An acid-base finding alone does not quantify oxygen delivery.",
        ],
        explanation:
          "Keep acid-base interpretation separate from oxygenation and oxygen delivery. Continue with the connected oxygenation lesson.",
      },
    ],
    takeaway:
      "Describe acidemia, identify the respiratory direction, compare compensation, then state what remains unknown.",
  },
  {
    id: "expected-response",
    version: 1,
    title: "Check the expected response",
    objective:
      "Use Winter's formula without confusing compensation with a second primary disorder.",
    context:
      "Fictional adult arterial sample for arithmetic practice. No cause of bicarbonate loss or acid accumulation is specified. Electrolytes are unavailable.",
    sample: {
      pH: 7.29,
      paCO2: 26,
      bicarbonate: 12,
      bicarbonateSource: "blood-gas",
    },
    steps: [
      {
        id: "ph",
        question: "What does pH 7.29 describe?",
        hint: "Use the stated adult arterial teaching interval.",
        choices: ["Acidemia", "Alkalemia", "A normal sample"],
        answer: 0,
        choiceRationales: [
          "7.29 is below 7.35.",
          "This pH is below, not above, the interval.",
          "Neither this pH nor the other values is within all the intervals.",
        ],
        explanation:
          "Acidemia is the starting observation, not a diagnosis of the underlying illness.",
      },
      {
        id: "process",
        question: "Which component moves in the acidifying direction?",
        hint: "Bicarbonate is 12; PaCO2 is 26.",
        choices: [
          "The lower bicarbonate",
          "The lower PaCO2",
          "Both values necessarily represent primary disorders",
        ],
        answer: 0,
        choiceRationales: [
          "Reduced bicarbonate favors a lower pH.",
          "Lower CO2 tends to move pH upward and may be a response to the metabolic process.",
          "Two abnormal values do not by themselves establish two primary disorders.",
        ],
        explanation:
          "This is a metabolic acidosis teaching pattern. Test the respiratory response before labeling the low CO2 as an additional disorder.",
      },
      {
        id: "compensation",
        question: "What PaCO2 band does Winter's formula predict?",
        hint: "Calculate 1.5 × 12 + 8, then apply ±2 mm Hg.",
        choices: ["24–28 mm Hg", "16–20 mm Hg", "35–45 mm Hg"],
        answer: 0,
        choiceRationales: [
          "18 + 8 = 26; subtract and add 2.",
          "This omits the +8 term.",
          "The usual reference interval is not the expected compensation band for this sample.",
        ],
        explanation:
          "PaCO2 of 26 is within 24–28. That fits the expected response; it does not prove that every other acid-base process is absent.",
      },
      {
        id: "limits",
        question: "Can you determine the anion gap from this sample?",
        hint: "Consider the additional inputs needed for sodium − (chloride + bicarbonate).",
        choices: [
          "Yes, it equals the pH",
          "No; sodium and chloride are missing",
          "Yes, it equals 26 − 12",
        ],
        answer: 1,
        choiceRationales: [
          "pH is not an electrolyte gap.",
          "The necessary electrolyte values were not supplied.",
          "Subtracting bicarbonate from PaCO2 mixes different quantities and units.",
        ],
        explanation:
          "Do not invent missing context. This exercise supports a compensation comparison, not an anion-gap classification or treatment choice.",
      },
    ],
    takeaway:
      "The expected response is sample-specific. A low CO2 can fit compensation; use the numerical band before adding another label.",
  },
  {
    id: "mixed-response",
    version: 1,
    title: "Notice a second process",
    objective:
      "Recognize when the respiratory response falls outside the expected band.",
    context:
      "Fictional adult arterial sample. Bicarbonate is again 12 mEq/L, but PaCO2 is now 40 mm Hg. No patient history, time course or treatment information is supplied.",
    sample: {
      pH: 7.1,
      paCO2: 40,
      bicarbonate: 12,
      bicarbonateSource: "blood-gas",
    },
    steps: [
      {
        id: "ph",
        question: "What does pH 7.10 describe?",
        hint: "The pH interval is 7.35–7.45.",
        choices: ["Alkalemia", "Acidemia", "Normal acid-base status"],
        answer: 1,
        choiceRationales: [
          "Alkalemia is above 7.45.",
          "7.10 is below 7.35.",
          "The pH is outside the interval.",
        ],
        explanation:
          "The sample is acidemic. The low bicarbonate supports a metabolic acidosis process.",
      },
      {
        id: "process",
        question:
          "PaCO2 is 40. Is the ordinary CO2 interval enough to assess compensation?",
        hint: "Use bicarbonate 12 in Winter's formula.",
        choices: [
          "Yes; 40 rules out a respiratory contribution",
          "No; compare it with the sample-specific 24–28 band",
          "No; compare it with the bicarbonate unit",
        ],
        answer: 1,
        choiceRationales: [
          "A reference-interval CO2 can still be inappropriately high for metabolic acidosis.",
          "1.5 × 12 + 8 ±2 gives 24–28 mm Hg.",
          "PaCO2 and bicarbonate have different units; their raw numbers are not interchangeable.",
        ],
        explanation:
          "The expected response here is a lower PaCO2 than 40. Reference-interval reasoning alone misses this distinction.",
      },
      {
        id: "compensation",
        question: "Which interpretation best fits this comparison?",
        hint: "40 is above the upper limit of 28.",
        choices: [
          "Expected respiratory compensation alone",
          "Possible additional respiratory acidosis",
          "Possible additional respiratory alkalosis",
        ],
        answer: 1,
        choiceRationales: [
          "40 is outside the expected 24–28 band.",
          "PaCO2 above Winter's band suggests an additional acidifying respiratory process.",
          "An additional respiratory alkalosis would move PaCO2 below the expected band.",
        ],
        explanation:
          "Consider mixed metabolic and respiratory acidosis. The arithmetic does not identify why the respiratory response differs.",
      },
      {
        id: "limits",
        question: "What is the appropriate next learning step?",
        hint: "An educational pattern is not a patient-specific order.",
        choices: [
          "Choose a ventilator setting from these three values",
          "Review the calculation and identify missing clinical context",
          "Assume the same treatment for every similar sample",
        ],
        answer: 1,
        choiceRationales: [
          "These values cannot select individualized settings.",
          "Explain the mismatch and separate it from the unknown cause and management.",
          "Similar numbers can occur in different clinical circumstances.",
        ],
        explanation:
          "This lab assesses reasoning about a fictional sample. It does not assess clinical competence or recommend treatment.",
      },
    ],
    takeaway:
      "A value can be inside its usual interval yet outside the expected response to another disturbance.",
  },
  {
    id: "normal-ph",
    version: 1,
    title: "Look beyond a normal-range pH",
    objective:
      "Recognize the limits of assigning a primary process without context.",
    context:
      "Fictional adult arterial sample, rounded. No previous results or time course are available. Both PaCO2 and bicarbonate differ from the usual teaching intervals.",
    sample: {
      pH: 7.4,
      paCO2: 60,
      bicarbonate: 36,
      bicarbonateSource: "blood-gas",
    },
    steps: [
      {
        id: "ph",
        question: "How would you describe pH 7.40?",
        hint: "Describe only the pH before considering the other values.",
        choices: [
          "Inside the teaching interval",
          "Proof that all values are normal",
          "Alkalemia",
        ],
        answer: 0,
        choiceRationales: [
          "7.40 lies between 7.35 and 7.45.",
          "The pH alone cannot describe every component of the sample.",
          "7.40 does not exceed 7.45.",
        ],
        explanation:
          "Use precise language: pH is within the interval, while PaCO2 and bicarbonate are elevated.",
      },
      {
        id: "process",
        question: "Why can these elevated values coexist with pH 7.40?",
        hint: "The Henderson–Hasselbalch relationship depends on a ratio.",
        choices: [
          "The values cancel because their units are identical",
          "Bicarbonate and dissolved CO2 rise in a similar proportion",
          "High PaCO2 always raises pH",
        ],
        answer: 1,
        choiceRationales: [
          "The units are different; this is a ratio with a CO2 conversion coefficient.",
          "36 ÷ (0.03 × 60) = 20, close to the usual teaching ratio.",
          "At fixed bicarbonate, higher PaCO2 lowers pH.",
        ],
        explanation:
          "6.1 + log10(20) is approximately 7.40. Mathematical consistency does not prove a single uncomplicated process.",
      },
      {
        id: "compensation",
        question:
          "If you consider chronic respiratory acidosis, which bicarbonate estimate follows from a 20 mm Hg rise?",
        hint: "Use 3–4 mEq/L per 10 mm Hg above a baseline bicarbonate of 24.",
        choices: ["30–32 mEq/L", "36–40 mEq/L", "22–26 mEq/L"],
        answer: 0,
        choiceRationales: [
          "Two increments give 6–8 above 24.",
          "This overstates the stated compensation relationship.",
          "This is the ordinary interval, not the chronic compensation estimate.",
        ],
        explanation:
          "36 is above this estimate. A concurrent metabolic alkalosis is one consideration, but history is needed; pH alone cannot establish the primary process.",
      },
      {
        id: "limits",
        question: "Which conclusion is most defensible?",
        hint: "Distinguish a hypothesis from a confirmed time course.",
        choices: [
          "A normal pH proves full compensation",
          "There is no acid-base disturbance",
          "The pattern needs context and consideration of mixed processes",
        ],
        answer: 2,
        choiceRationales: [
          "That label would assume a primary process and timeline that were not supplied.",
          "Both PaCO2 and bicarbonate are outside the intervals.",
          "This keeps the observed findings separate from unproven causes.",
        ],
        explanation:
          "Do not force a single label. Review prior samples, electrolytes and clinical context in real assessment; this fictional exercise supplies none of them.",
      },
    ],
    takeaway:
      "Describe the values, check their relationship, and preserve uncertainty when the available information cannot resolve it.",
  },
];

export const abgLab = {
  title: "ABG reasoning laboratory",
  href: "/practice/abg",
  description:
    "Work through four fictional samples, compare your reasoning and learn from each decision. Free guided and independent practice; clinical review pending.",
  editorial: abgEditorial,
  references: abgReferences,
};
