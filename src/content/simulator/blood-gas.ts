import { abgReferences } from "@/content/abg-sources";
import type { EditorialRecord, Reference } from "@/lib/editorial";
import type { GasState } from "@/lib/simulator/gas-exchange";

export const bloodGasSimulation = {
  id: "blood-gas-simulation",
  href: "/simulator/blood-gas",
  title: "Blood gas simulator",
  description:
    "Interpret a fictional arterial blood gas, change effective ventilation and compare samples over simulated time.",
  editorial: {
    status: "clinical_review_required",
    version: 1,
    contentClass: "clinical_education",
    author: "LungLearn editorial desk",
    reviewer: null,
    reviewedOn: null,
    publishedOn: null,
    corrections: [],
  } satisfies EditorialRecord,
  references: [
    {
      title:
        "Teaching an intuitive derivation of the clinical alveolar equations: mass balance as a fundamental physiological principle",
      source: "Wang MC et al., Advances in Physiology Education",
      url: "https://doi.org/10.1152/advan.00064.2019",
      published: "2020",
      accessed: "2026-12-03",
      note: "The alveolar equations describe mass balance. The lab uses the simplified alveolar oxygen equation; it leaves out a correction that matters more at higher inspired oxygen fractions.",
    },
    {
      title:
        "Neurally adjusted ventilatory assist vs pressure support ventilation: short-term effects on shunt and dead space after cardiac surgery",
      source: "Scientific Reports",
      url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12722728/",
      published: "2025",
      accessed: "2026-12-03",
      note: "The CO₂ production methods include the clinical PaCO₂–alveolar ventilation relationship and the 0.863 unit factor. This study did not validate Lung Learn’s storage model or time course.",
    },
    ...abgReferences.filter((reference) =>
      [
        "Fundamentals of Arterial Blood Gas Interpretation",
        "Primary Changes and Compensations in Simple Acid-Base Disorders",
      ].includes(reference.title),
    ),
  ] satisfies Reference[],
};

export type GasBreathPattern = {
  exhaledTidalVolumeMl: number;
  ratePerMinute: number;
  deadSpaceMl: number;
  carbonDioxideProductionMlPerMinute: number;
  inspiredOxygenFraction: number;
};

export type BloodGasPreset = {
  id: string;
  title: string;
  history: string;
  gas: Pick<GasState, "paCo2MmHg" | "bicarbonateMmolL">;
  observedPaO2MmHg: number | null;
  breathing: GasBreathPattern;
  check: {
    question: string;
    choices: { label: string; correct: boolean; reason: string }[];
  };
};

export const bloodGasPresets: BloodGasPreset[] = [
  {
    id: "recent-co2-rise",
    title: "A recent rise in CO₂",
    history:
      "A fictional adult has recently begun breathing less effectively. Their earlier bicarbonate was near 24 mmol/L. Read this sample before changing the breath pattern.",
    gas: { paCo2MmHg: 60, bicarbonateMmolL: 26 },
    observedPaO2MmHg: 65,
    breathing: {
      exhaledTidalVolumeMl: 450,
      ratePerMinute: 10,
      deadSpaceMl: 160,
      carbonDioxideProductionMlPerMinute: 200,
      inspiredOxygenFraction: 0.21,
    },
    check: {
      question: "Which change best explains the falling pH?",
      choices: [
        {
          label: "An increase in arterial CO₂",
          correct: true,
          reason:
            "The pH is about 7.26 and PaCO₂ is 60 mm Hg. The small bicarbonate rise from the earlier value is consistent with an acute respiratory process. The reported timing and earlier value help you judge the pattern.",
        },
        {
          label: "A loss of bicarbonate",
          correct: false,
          reason:
            "Bicarbonate is slightly higher than the earlier value. The increased dissolved CO₂ drives the pH down in this sample.",
        },
        {
          label: "An isolated drop in arterial oxygen",
          correct: false,
          reason:
            "PaO₂ describes oxygenation. Read PaCO₂ and bicarbonate together to explain the pH.",
        },
      ],
    },
  },
  {
    id: "persistent-co2",
    title: "CO₂ elevated over time",
    history:
      "A fictional adult has had elevated PaCO₂ on prior samples over several weeks. Compare their bicarbonate and pH with the recent CO₂ rise.",
    gas: { paCo2MmHg: 60, bicarbonateMmolL: 31 },
    observedPaO2MmHg: 82,
    breathing: {
      exhaledTidalVolumeMl: 420,
      ratePerMinute: 12,
      deadSpaceMl: 180,
      carbonDioxideProductionMlPerMinute: 200,
      inspiredOxygenFraction: 0.25,
    },
    check: {
      question: "Why is the pH closer to 7.40 at the same PaCO₂?",
      choices: [
        {
          label: "The patient is clearing more CO₂",
          correct: false,
          reason:
            "PaCO₂ is 60 mm Hg in both samples. Look for a difference in the other side of the bicarbonate-to-dissolved-CO₂ ratio.",
        },
        {
          label: "The bicarbonate is higher",
          correct: true,
          reason:
            "Higher bicarbonate moves the ratio toward its usual value. The previous samples and the approximate compensation relationship support a longer-standing respiratory process. A single ABG cannot prove chronicity.",
        },
        {
          label: "The oxygen fraction directly corrects the pH",
          correct: false,
          reason:
            "Inspired oxygen fraction is not a term in the blood buffer equation. Read the bicarbonate and PaCO₂ to explain this pH difference.",
        },
      ],
    },
  },
  {
    id: "low-bicarbonate",
    title: "Low bicarbonate with a breathing response",
    history:
      "A fictional adult has low bicarbonate and a faster breathing pattern. Electrolytes and lactate are unavailable. Describe the acid–base pattern and identify what information you would still need.",
    gas: { paCo2MmHg: 35, bicarbonateMmolL: 18 },
    observedPaO2MmHg: 89,
    breathing: {
      exhaledTidalVolumeMl: 430,
      ratePerMinute: 18,
      deadSpaceMl: 160,
      carbonDioxideProductionMlPerMinute: 200,
      inspiredOxygenFraction: 0.21,
    },
    check: {
      question: "Which interpretation fits these values?",
      choices: [
        {
          label: "A primary respiratory alkalosis",
          correct: false,
          reason:
            "The pH is on the acid side of the adult teaching interval and bicarbonate is reduced. The lower PaCO₂ partly offsets that change.",
        },
        {
          label: "A proven high anion gap",
          correct: false,
          reason:
            "Low bicarbonate alone does not determine the anion gap. Sodium and chloride are needed to calculate it.",
        },
        {
          label: "Metabolic acidosis with PaCO₂ near the expected compensation",
          correct: true,
          reason:
            "At bicarbonate 18 mmol/L, Winter’s estimate gives PaCO₂ about 35 mm Hg (1.5 × 18 + 8, with an approximate range of ±2). This fits the sample. It does not establish a cause or exclude an additional metabolic process.",
        },
      ],
    },
  },
];
