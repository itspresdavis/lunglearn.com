import type { Lesson } from "@/content/curriculum";
import type { Reference } from "@/lib/editorial";

const mechanicsStudy: Reference = {
  title: "Expiratory model-based method to monitor ARDS disease state",
  source: "van Drunen EJ, et al. BioMedical Engineering OnLine",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3694524/",
  published: "2013",
  accessed: "2026-12-03",
  note: "Methods, equations 1–5. The experimental data are from animals. We use the stated linear model to derive fictional teaching examples.",
};

const mechanicsReview: Reference = {
  title: "Respiratory Mechanics",
  source: "Ralph Gertler. Anesthesiology Clinics",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8360707/",
  published: "2021",
  accessed: "2026-12-03",
  note: "Sections on time constants, pressure measurements, auto-PEEP and derived measurements describe what these comparisons can show and when they break down.",
};

const assessmentGuideline: Reference = {
  title: "AARC Clinical Practice Guideline: Patient-Ventilator Assessment",
  source: "Goodfellow LT, et al. Respiratory Care",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11298231/",
  published: "2024",
  accessed: "2026-12-03",
  note: "The recommendations cover assessing plateau pressure, PEEP and auto-PEEP as part of a skilled patient-ventilator assessment.",
};

export const pressureLessonExamples = {
  tidalVolumeMl: 450,
  inspiratoryTimeSeconds: 0.9,
  peepCmH2O: 5,
  rows: [
    {
      label: "Baseline",
      resistance: 12,
      compliance: 45,
      peak: 21,
      plateau: 15,
    },
    {
      label: "Higher inspiratory resistance",
      resistance: 22,
      compliance: 45,
      peak: 26,
      plateau: 15,
    },
    {
      label: "Lower respiratory-system compliance",
      resistance: 12,
      compliance: 30,
      peak: 26,
      plateau: 20,
    },
  ],
} as const;

export const pressureLessonSimulatorHref =
  "/simulator/ventilator?scenario=high-resistance&lesson=ventilation-pressure-patterns";

export const ventilationPressureLesson: Lesson = {
  slug: "ventilation-pressure-patterns",
  course: "gases-and-ventilation",
  title: "Read a ventilator breath",
  level: "intermediate",
  minutes: 16,
  access: "free",
  prerequisites: [
    "mechanics-of-breathing",
    "introduction-to-invasive-ventilation",
  ],
  objectives: [
    "Find the same moment in the pressure, flow and volume traces.",
    "Compare peak and plateau pressure when flow, tidal volume and total PEEP stay fixed.",
    "Explain what a fixed-pressure breath and the expiratory flow trace can tell you about mechanics.",
  ],
  blocks: [
    {
      type: "p",
      text: "Two fictional adult ventilator breaths reach the same higher peak pressure. In one, pushing air through the airway takes more pressure. In the other, expanding the respiratory system takes more pressure. The distinction is easier to see when you read the pressure trace beside flow and volume.",
    },
    { type: "h", text: "Find your place in the breath" },
    {
      type: "process",
      title: "Read across the three waveforms",
      items: [
        {
          title: "Find when gas moves in.",
          text: "Follow flow. In this simulator, positive flow moves toward the lung and negative flow moves out. Find the segment above zero during inspiration.",
        },
        {
          title: "Check how much gas entered.",
          text: "Follow volume. The increase from the start to the end of inspiration is the inspired tidal volume in this leak-free model. It is a change in volume, independent of where the volume plot starts.",
        },
        {
          title: "Read pressure at two different moments.",
          text: "Peak is the highest airway pressure during inspiration. During a valid end-inspiratory hold, flow is zero while the volume is held. Once pressure settles, the airway pressure during the hold is the plateau.",
        },
      ],
    },
    {
      type: "p",
      text: `For the examples below, assume the patient is passive, the system is sealed and the hold reaches a stable pressure. In a real patient, an apparent hold can be unreliable. See the [waveform example and pressure measurement sections in Gertler’s review](${mechanicsReview.url}).`,
    },
    { type: "h", text: "What changes when flow and volume stay fixed?" },
    {
      type: "equation",
      title: "Pressure in a passive, linear one-compartment model",
      text: "Airway pressure = baseline pressure + volume ÷ compliance + resistance × flow",
      caption:
        "Volume is the increase above the equilibrium volume at the set PEEP. Volume is in L, compliance in L/cm H₂O, flow in L/s, and resistance in cm H₂O/(L/s). Here each example starts at equilibrium, so the baseline pressure is the set PEEP.",
    },
    {
      type: "p",
      text: `The elastic term can also be written as elastance times volume. Elastance is the reciprocal of compliance. At zero flow the resistive term drops out. The elastic pressure reflects the lung and chest wall together in this model. [Equation-of-motion study](${mechanicsStudy.url})`,
    },
    {
      type: "worked",
      id: "constant-flow-example",
      title: "Work through a 450 mL breath",
      steps: [
        "Baseline. Deliver 450 mL over 0.9 s, so flow is 0.45 ÷ 0.9 = 0.50 L/s. At compliance 0.045 L/cm H₂O, the elastic term is 0.45 ÷ 0.045 = 10 cm H₂O. Inspiratory resistance of 12 adds 12 × 0.50 = 6 cm H₂O while flow continues. With PEEP 5, peak pressure is 21 and plateau is 15 cm H₂O.",
        "Raise inspiratory resistance to 22 cm H₂O/(L/s). It now takes 11 cm H₂O to maintain the same flow. Peak rises to 26 cm H₂O. With flow stopped, plateau stays at 15 because volume, compliance and PEEP stayed fixed.",
        "Start over and lower respiratory-system compliance to 0.030 L/cm H₂O. The same volume now takes 0.45 ÷ 0.030 = 15 cm H₂O of elastic pressure. Peak rises to 26 and plateau rises to 20 cm H₂O. The gap between them stays 6 cm H₂O.",
      ],
    },
    {
      type: "p",
      text: `For a passive, leak-free constant-flow breath, the pressure difference between peak and plateau divided by inspiratory flow estimates inspiratory resistance. For static respiratory-system compliance, divide tidal volume by plateau minus total PEEP. Total PEEP includes any intrinsic PEEP. Check the [derived measurement conditions](${mechanicsReview.url}) before using either comparison.`,
    },
    { type: "h", text: "Now hold the pressure instead" },
    {
      type: "p",
      text: `In an ideal pressure-controlled breath, flow is greatest immediately after a pressure step in a passive lung. As filling raises elastic recoil, the pressure difference driving flow falls. Increasing inspiratory resistance slows filling. A finite inspiratory time may then deliver less volume at the same target pressure. In a real ventilator, rise time and patient effort can change the shape. See [time constants and pressure-controlled filling](${mechanicsReview.url}).`,
    },
    {
      type: "worked",
      title: "Compare two ideal pressure steps",
      steps: [
        "Start each breath at equilibrium. Apply 15 cm H₂O above PEEP for 0.9 s with no rise time, at a respiratory-system compliance of 0.045 L/cm H₂O.",
        "Use the model relation V(t) = C × ΔP × (1 − exp(−t ÷ τ)), where τ = inspiratory resistance × compliance. Both breaths would approach the same volume increase of 0.045 × 15 = 0.675 L if the pressure were held indefinitely.",
        "At resistance 12, τ is 0.54 s and the breath reaches about 548 mL at 0.9 s. At resistance 22, τ is 0.99 s and the breath reaches about 403 mL in the same time. The higher-resistance breath fills more slowly, even though the applied pressure is identical.",
      ],
    },
    { type: "h", text: "Give the expiratory trace a second look" },
    {
      type: "p",
      text: `In passive expiration, the model time constant is expiratory resistance times respiratory-system compliance. After one time constant, about 37% of the initial volume above equilibrium remains. If the next breath starts first, residual volume can accumulate over consecutive breaths. The [experimental paper’s passive-expiration model](${mechanicsStudy.url}) explains the exponential relation.`,
    },
    {
      type: "p",
      text: `If expiratory flow is still negative as the next breath starts, consider incomplete emptying. That trace alone cannot quantify intrinsic PEEP or tell you what caused it. In a suitable passive patient, a valid end-expiratory hold can estimate total PEEP. Intrinsic PEEP is the measured total minus the set external PEEP. Patient effort and airway closure can limit the measurement. See [auto-PEEP in Gertler’s review](${mechanicsReview.url}) and the [AARC patient-ventilator assessment guideline](${assessmentGuideline.url}).`,
    },
    { type: "h", id: "practice", text: "Try the comparison in the simulator" },
    {
      type: "p",
      text: `[Open the higher-resistance scenario](${pressureLessonSimulatorHref}) and run several breaths. Compare how much of the pressure appears while flow is moving. Switch to the baseline scenario and compare again. Look at expiratory flow just before the next breath and check whether the monitor has a valid plateau reading. The simulator presets use their own starting values, so compare the pattern.`,
    },
    {
      type: "note",
      text: "These are fictional examples to help you explain a pattern. A single pressure or waveform does not identify a diagnosis or determine a real patient’s ventilator settings.",
    },
  ],
  terms: [
    {
      term: "Respiratory-system compliance",
      definition:
        "The change in volume per change in elastic pressure of the lung and chest wall together.",
    },
    {
      term: "Inspiratory resistance",
      definition:
        "Pressure lost to resistance per unit of inspiratory gas flow in the linear model.",
    },
    {
      term: "Plateau pressure",
      definition:
        "Airway pressure after stabilization during an appropriate end-inspiratory hold at zero flow.",
    },
    {
      term: "Intrinsic PEEP",
      definition:
        "Additional end-expiratory pressure above external PEEP, which may develop when expiration is incomplete.",
    },
  ],
  clinical: [
    "When a pressure trend changes, start by checking whether mode, flow, delivered volume, total PEEP or measurement conditions changed with it.",
    "Increased resistance can reflect an airway, tube or circuit problem. Changed compliance can reflect lung or chest-wall mechanics. Waveforms alone cannot locate the problem.",
    "The clinical assessment includes the patient, the airway and the ventilator. These fictional comparisons illustrate one part of that assessment.",
  ],
  example: null,
  misconceptions: [
    {
      myth: "If peak pressure rises, the lungs must be stiffer.",
      correction:
        "Pressure while gas is moving includes a resistive contribution. Compare against a valid plateau and account for volume and total PEEP.",
    },
    {
      myth: "The pressure target shown in pressure control is always the plateau pressure.",
      correction:
        "If inspiratory flow is still moving, airway pressure includes a flow-related pressure difference. A target number does not establish a zero-flow measurement.",
    },
    {
      myth: "The expiratory flow trace can tell me the exact amount of intrinsic PEEP.",
      correction:
        "The trace can prompt a closer assessment. The pressure estimate requires a suitable patient and measurement, with known limitations.",
    },
  ],
  takeaways: [
    "Read pressure, flow and volume at the same moment. They describe different sides of the same breath.",
    "With constant flow and unchanged volume and total PEEP, a wider peak-to-plateau gap points toward more resistive pressure. A higher plateau points toward a greater elastic pressure at that volume.",
    "With fixed inspiratory pressure, the change may appear in flow and delivered volume. Check expiration before drawing conclusions about the next breath.",
  ],
  checks: [
    {
      question:
        "A passive breath has the same constant inspiratory flow, delivered volume and total PEEP as before. Peak rises from 21 to 26 cm H₂O. A valid plateau stays at 15. What increased in the model?",
      choices: ["Elastic pressure", "Resistive pressure", "Total PEEP"],
      answer: 1,
      explanation:
        "The peak-to-plateau gap widens from 6 to 11 cm H₂O. With unchanged flow, the model attributes that extra pressure to resistance.",
      choiceRationales: [
        "With stable total PEEP, a rise in elastic pressure would also raise the valid plateau reading.",
        "The additional pressure disappears once flow stops during the hold.",
        "Total PEEP is unchanged in this comparison.",
      ],
      reference: {
        href: mechanicsReview.url,
        label: "Peak and plateau pressure measurements",
      },
    },
    {
      question:
        "During a passive breath, delivered volume is 450 mL, plateau is 20 cm H₂O and measured total PEEP is 8 cm H₂O. The external PEEP is set to 5. What is the static respiratory-system compliance in this example?",
      choices: ["37.5 mL/cm H₂O", "30 mL/cm H₂O", "22.5 mL/cm H₂O"],
      answer: 0,
      explanation:
        "Use the elastic pressure difference, 20 − 8 = 12 cm H₂O. Divide 450 mL by 12 cm H₂O to get 37.5 mL/cm H₂O.",
      choiceRationales: [
        "This calculation uses the measured total PEEP.",
        "Using external PEEP alone treats pressure already present at the start as part of the pressure that delivered this breath.",
        "Dividing by plateau alone would omit all end-expiratory pressure.",
      ],
      related: {
        href: "/calculators/static-compliance",
        label: "Practice the compliance calculation",
      },
      reference: {
        href: assessmentGuideline.url,
        label: "Driving pressure uses total PEEP",
      },
    },
    {
      question:
        "Two passive pressure-controlled breaths start at equilibrium and use the same ideal pressure step, inspiratory time and compliance. One has greater inspiratory resistance. What will you see at the end of that breath?",
      choices: [
        "Equal inspired volume",
        "A higher applied pressure",
        "Less inspired volume",
      ],
      answer: 2,
      explanation:
        "The higher resistance lengthens the filling time constant, so less gas has moved in by the same finite time. The shared pressure target constrains airway pressure in both breaths.",
      choiceRationales: [
        "The two volumes approach the same value with sustained pressure. Their progress toward it at a finite time differs.",
        "The model holds the pressure step fixed. Flow and volume respond to the different resistance.",
        "The higher-resistance breath fills more slowly at the same pressure and compliance.",
      ],
      reference: {
        href: mechanicsReview.url,
        label: "Time constants and pressure-controlled filling",
      },
    },
    {
      question:
        "Expiratory flow is still negative as the next breath starts. What is the most defensible observation?",
      choices: [
        "Intrinsic PEEP is zero",
        "There is a clue that expiration may be incomplete",
        "The trace proves the person has COPD",
      ],
      answer: 1,
      explanation:
        "Gas is still moving out at the transition. This can prompt assessment of incomplete emptying. The trace alone cannot quantify intrinsic PEEP or diagnose a cause.",
      choiceRationales: [
        "The transition does not establish the end-expiratory pressure in the lung.",
        "Read the flow pattern in context and look for corroborating measurements.",
        "This pattern can occur with several combinations of mechanics, timing and circuit conditions.",
      ],
      reference: {
        href: mechanicsReview.url,
        label: "Auto-PEEP and expiratory flow",
      },
    },
  ],
  related: ["arterial-blood-gas-framework", "mechanics-of-breathing"],
  anatomy: ["text-lung", "fma-13295"],
  tools: [
    { href: "/calculators/static-compliance", label: "Static compliance" },
    { href: "/calculators/airway-resistance", label: "Airway resistance" },
  ],
  references: [mechanicsStudy, mechanicsReview, assessmentGuideline],
  editorial: {
    status: "clinical_review_required",
    version: 1,
    contentClass: "clinical_education",
    author: "Lung Learn editorial desk",
    reviewer: null,
    reviewedOn: null,
    publishedOn: null,
    corrections: [],
  },
};
