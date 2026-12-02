import type { EditorialRecord, Reference } from "@/lib/editorial";
import type { LessonCheckItem } from "@/lib/lesson-feedback";
import type { MechanicsParameters } from "@/lib/respiratory-mechanics";

const modelSource = "https://doi.org/10.1186/1475-925X-12-57";
export const ventilationLab = {
  id: "ventilation-mechanics",
  title: "Ventilation and respiratory mechanics laboratory",
  description:
    "Explore pressure, flow and volume in a passive one-compartment teaching model, compare resistance and compliance, and practice explaining the waveforms.",
  href: "/practice/ventilation",
  editorial: {
    status: "clinical_review_required",
    version: 2,
    contentClass: "clinical_education",
    author: "LungLearn editorial desk",
    reviewer: null,
    reviewedOn: null,
    publishedOn: null,
    corrections: [
      {
        on: "2026-12-02",
        note: "Added an optional continuous-breath mathematical model with volume and pressure control. Updated source references and clarified that the original experiment begins each example at equilibrium. Qualified clinical review remains pending.",
      },
    ],
  } satisfies EditorialRecord,
  references: [
    {
      title: "Respiratory mechanics in mechanically ventilated patients",
      source: "Hess DR. Respiratory Care 59(11), 1773–1794",
      url: "https://doi.org/10.4187/respcare.03410",
      published: "2014-11",
      accessed: "2026-12-02",
      note: "Discusses the equation of motion and the assumptions and limits of single-compartment respiratory mechanics. This article does not validate LungLearn's model or software.",
    },
    {
      title: "Expiratory model-based method to monitor ARDS disease state",
      source: "van Drunen EJ et al. BioMedical Engineering OnLine 12, 57",
      url: modelSource,
      published: "2013-06-26",
      accessed: "2026-12-01",
      note: "Original experimental study. Equations 1–5 give the linear equation of motion and passive expiratory model; equations 6–7 describe zero-flow pressure and resistance. Its experimental findings do not validate this educational software.",
    },
    {
      title:
        "Monitoring respiratory mechanics in mechanically ventilated patients",
      source: "Hamilton Medical",
      url: "https://www.hamilton-medical.com/en_GB/Article-page~knowledge-base~6e39d4bb-1ab7-4c46-bc18-83f3e77897f9~Monitoring-respiratory-mechanics-in-mechanically-ventilated-patients~.html",
      published: "Updated 2026-06-10",
      accessed: "2026-12-01",
      note: "Official educational technical reference for units, compliance, resistance and the time constant. No manufacturer endorsement or device-specific behavior is implied.",
    },
  ] satisfies Reference[],
};

export type VentilationComparison = {
  id: string;
  title: string;
  prediction: string;
  change: Partial<MechanicsParameters>;
  explanation: string;
  takeaway: string;
};
export const ventilationComparisons: VentilationComparison[] = [
  {
    id: "resistance",
    title: "Increase resistance",
    prediction:
      "Keep volume, inspiratory time and compliance unchanged. Predict what doubling resistance does to peak pressure and the calculated zero-flow pressure.",
    change: { resistanceCmH2OPerLPerSecond: 20 },
    explanation:
      "The resistive term R × flow rises from 5 to 10 cm H₂O. Peak pressure rises from 20 to 25 cm H₂O. The calculated pressure if flow stopped while volume was held stays at 15 cm H₂O: resistance contributes no pressure difference at zero flow.",
    takeaway:
      "In this passive model, a higher peak pressure does not necessarily mean a change in compliance.",
  },
  {
    id: "compliance",
    title: "Decrease compliance",
    prediction:
      "Keep the delivered volume, flow and resistance unchanged. Predict the pressure change when compliance falls from 50 to 25 mL/cm H₂O.",
    change: { complianceMlPerCmH2O: 25 },
    explanation:
      "The elastic term V ÷ C rises from 10 to 20 cm H₂O. Peak pressure rises from 20 to 30 cm H₂O and calculated zero-flow pressure rises from 15 to 25 cm H₂O. The resistive contribution remains 5 cm H₂O.",
    takeaway:
      "The same volume requires a larger elastic pressure difference when compliance is lower.",
  },
  {
    id: "expiration",
    title: "Shorten expiration",
    prediction:
      "Keep inspiratory time at 1 second and change the breath rate from 12 to 30 per minute. What happens to the time available for passive expiration?",
    change: { ratePerMinute: 30 },
    explanation:
      "The cycle shortens from 5 to 2 seconds, so expiration shortens from 4 to 1 second. With an unchanged 0.5-second time constant, about 13.5% of the inspired volume remains above equilibrium at the end of the shorter cycle, versus about 0.03% at the end of the starting cycle.",
    takeaway:
      "These are single breaths from equilibrium. The remaining volume is not a steady-state prediction of intrinsic PEEP or a recommendation to change a patient's rate.",
  },
];

export type VentilationCheck = LessonCheckItem & {
  id: string;
  version: number;
  editorial: EditorialRecord;
  references: Reference[];
};
export const ventilationChecks: VentilationCheck[] = [
  {
    id: "resistive-pressure",
    version: 1,
    editorial: ventilationLab.editorial,
    references: ventilationLab.references,
    question:
      "A 500 mL model breath is delivered in 1 second, with compliance 50 mL/cm H₂O and PEEP 5 cm H₂O. Resistance doubles from 10 to 20 cm H₂O/(L/s). Which pressure change fits?",
    choices: [
      "Peak rises to 25; calculated zero-flow pressure stays at 15 cm H₂O.",
      "Both peak and calculated zero-flow pressure rise by 5 cm H₂O.",
      "Neither pressure changes because volume is unchanged.",
    ],
    answer: 0,
    choiceRationales: [
      "Flow is 0.5 L/s. The resistive contribution doubles from 5 to 10 cm H₂O; the elastic contribution stays at 10.",
      "Resistance contributes to the pressure difference while flow is present, not during the hypothetical zero-flow hold.",
      "Fixed volume preserves the elastic term here, but the pressure needed to sustain the same flow changes with resistance.",
    ],
    explanation:
      "Peak = 5 + 10 + 10 = 25 cm H₂O. At held volume with zero flow, the resistive term is zero: 5 + 10 = 15 cm H₂O.",
    objective: "Separate resistive and elastic pressure contributions.",
    related: {
      href: "/calculators/airway-resistance",
      label: "Review the airway resistance calculation",
    },
    reference: {
      href: modelSource,
      label: "Equation of motion, equations 1 and 7",
    },
  },
  {
    id: "compliance-pressure",
    version: 1,
    editorial: ventilationLab.editorial,
    references: ventilationLab.references,
    question:
      "Volume is fixed at 500 mL. Compliance falls from 50 to 25 mL/cm H₂O, while PEEP and inspiratory flow are unchanged. Why does calculated zero-flow pressure rise?",
    choices: [
      "Resistance must have doubled.",
      "The elastic pressure difference rises from 10 to 20 cm H₂O.",
      "The delivered volume automatically falls to 250 mL.",
    ],
    answer: 1,
    choiceRationales: [
      "Resistance is unchanged in this comparison and does not contribute at zero flow.",
      "500 ÷ 50 = 10 and 500 ÷ 25 = 20 cm H₂O. Add the same PEEP to both.",
      "The model controls volume; lowering compliance changes the pressure required, not the selected volume.",
    ],
    explanation:
      "Compliance expresses a volume change per pressure change. A lower compliance means the same delivered volume requires a larger elastic pressure difference in this linear model.",
    objective: "Use V ÷ C with consistent volume units.",
    related: {
      href: "/calculators/static-compliance",
      label: "Review static compliance",
    },
    reference: {
      href: modelSource,
      label: "Elastic pressure and compliance, equations 1 and 6",
    },
  },
  {
    id: "expiration-time",
    version: 1,
    editorial: ventilationLab.editorial,
    references: ventilationLab.references,
    question:
      "Rate increases from 12 to 30/min while inspiratory time stays at 1 second. Compliance and resistance are unchanged. What changes in this one-breath model?",
    choices: [
      "The inspiratory flow must increase because the rate increased.",
      "The pressure waveform proves that oxygenation improves.",
      "Expiration ends sooner, leaving more volume above the model's equilibrium.",
    ],
    answer: 2,
    choiceRationales: [
      "Inspiratory flow is volume ÷ inspiratory time, and both are unchanged.",
      "The model contains no oxygenation or gas-exchange calculation.",
      "60 ÷ 12 − 1 = 4 seconds for expiration; 60 ÷ 30 − 1 = 1 second. Less time is available for the same exponential decay.",
    ],
    explanation:
      "A fixed resistance and compliance preserve the time constant, R × C. Shortening expiration stops the displayed decay earlier. Repeated breaths and steady-state intrinsic PEEP are outside this model.",
    objective:
      "Distinguish breath-cycle timing from the expiratory time constant.",
    related: {
      href: "/academy/gases-and-ventilation/introduction-to-invasive-ventilation",
      label: "Review ventilation fundamentals",
    },
    reference: {
      href: modelSource,
      label: "Passive exponential expiration, equations 2–5",
    },
  },
  {
    id: "peep-limitations",
    version: 1,
    editorial: ventilationLab.editorial,
    references: ventilationLab.references,
    question:
      "PEEP increases from 5 to 10 cm H₂O while all other model inputs stay fixed. What can this model demonstrate?",
    choices: [
      "Recruitment of additional alveoli and an improved PaO₂.",
      "A 5 cm H₂O increase in airway-pressure baseline, without modeling recruitment or oxygenation.",
      "The person's total end-expiratory lung volume.",
    ],
    answer: 1,
    choiceRationales: [
      "Neither recruitment nor gas exchange is represented; compliance is deliberately fixed.",
      "PEEP is an additive pressure offset. The plotted volume is relative to the selected equilibrium, not total lung volume.",
      "The model starts from an abstract equilibrium at each selected PEEP and does not calculate functional residual capacity.",
    ],
    explanation:
      "A simplified model can show a mathematical relationship without predicting all effects of a real ventilator change. Do not turn this comparison into a patient setting recommendation.",
    objective:
      "Recognize the boundary between a model and a clinical inference.",
    related: {
      href: "/topics/mechanical-ventilation",
      label: "Continue the ventilation study sequence",
    },
    reference: {
      href: modelSource,
      label: "Pressure offset in the single-compartment model, equation 1",
    },
  },
];
