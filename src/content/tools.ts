import { abgReferences } from "@/content/abg-sources";
import type { EditorialRecord, Reference } from "@/lib/editorial";
import type { Block } from "@/content/career";

const formulaEditorial: EditorialRecord = {
  status: "clinical_review_required",
  version: 1,
  contentClass: "educational_formula",
  author: "Lung Learn editorial desk",
  reviewer: null,
  reviewedOn: null,
  publishedOn: null,
  formulaVerified: true,
  corrections: [],
};

const clinical: EditorialRecord = {
  status: "clinical_review_required",
  version: 1,
  contentClass: "clinical_education",
  author: "Lung Learn editorial desk",
  reviewer: null,
  reviewedOn: null,
  publishedOn: null,
  corrections: [],
};

const ardsnet: Reference = {
  title: "Ventilation with lower tidal volumes for acute lung injury and ARDS",
  source:
    "Acute Respiratory Distress Syndrome Network. New England Journal of Medicine",
  url: "https://doi.org/10.1056/NEJM200005043421801",
  published: "2000",
};

const yang: Reference = {
  title:
    "A prospective study of indexes predicting the outcome of trials of weaning from mechanical ventilation",
  source: "Yang KL, Tobin MJ. New England Journal of Medicine",
  url: "https://doi.org/10.1056/NEJM199105233242101",
  published: "1991",
};

const devine: Reference = {
  title: "Clinical Pharmacy: Case Studies (Gentamicin Therapy)",
  source: "McCarron MM and Devine BJ. Drug Intelligence & Clinical Pharmacy",
  url: "https://journals.sagepub.com/doi/10.1177/106002807400801104",
  published: "1974",
};

const openstax: Reference = {
  title: "Anatomy and Physiology 2e",
  source: "OpenStax",
  url: "https://openstax.org/details/books/anatomy-and-physiology-2e",
  accessed: "2026-11-23",
};

const breathing: Reference = {
  title: "Physiology, lung dead space",
  source: "StatPearls, NCBI Bookshelf",
  url: "https://www.ncbi.nlm.nih.gov/books/NBK482501/",
  note: "The minute ventilation equation multiplies tidal volume by respiratory rate.",
};

const alveolarEquation: Reference = {
  title: "Gas exchange and ventilation–perfusion relationships in the lung",
  source: "European Respiratory Journal",
  url: "https://publications.ersnet.org/content/erj/44/4/1023.full",
  note: "Box 1 shows both equations and defines their inputs.",
};

const alveolarDerivation: Reference = {
  title: "The alveolar gas equation",
  source:
    "Cruickshank S and Hirschauer N, Continuing Education in Anaesthesia, Critical Care & Pain",
  url: "https://e-safe-anaesthesia.org/e_library/02/The_alveolar_gas_equation_CEACCP_2004.pdf#page=3",
  published: "2004",
  note: "Page 26 derives the full equation and explains when the inspiratory oxygen correction matters.",
};

const oxygenTransport: Reference = {
  title: "Oxygen transport in normal and pathological situations",
  source: "Regulation of Tissue Oxygenation, NCBI Bookshelf",
  url: "https://www.ncbi.nlm.nih.gov/books/NBK54113/",
  note: "Worked oxygen delivery and consumption examples illustrate the Fick principle.",
};

const oxygenContentSource: Reference = {
  title:
    "Physiology, monitoring, and optimisation of perioperative tissue oxygenation",
  source: "British Journal of Anaesthesia",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13197960/",
  note: "The arterial oxygen content equation uses 1.34 and 0.0031, the two teaching coefficients used here.",
};

const respiratoryMechanics: Reference = {
  title: "Respiratory mechanics",
  source: "Gertler R, Anesthesiology Clinics",
  url: "https://pubmed.ncbi.nlm.nih.gov/34392877/",
  note: "The equation of motion relates pressure, flow, volume, resistance, compliance and total PEEP.",
};

const squareWavePressure: Reference = {
  title: "Fundamentals of mechanical ventilation",
  source: "Chatburn RL, Dräger Medical",
  url: "https://my.clevelandclinic.org/-/scassets/files/org/respiratory/fundamentals-of-mechanical-ventilation.pdf",
  note: "The pressure waveform section explains how mean airway pressure relates to the area under the pressure-time curve.",
};

const acidBaseRegulation: Reference = {
  title: "Acid-base regulation and expected compensation",
  source: "Merck Manual Professional Edition",
  url: "https://www.merckmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/acid-base-regulation",
};

const rightHeartCath: Reference = {
  title: "Right heart catheterization",
  source: "StatPearls, NCBI Bookshelf",
  url: "https://www.ncbi.nlm.nih.gov/books/NBK557404/",
  note: "The systemic and pulmonary vascular resistance section shows both equations and the unit conversion factor of 80.",
};

const ventilatoryEfficiency: Reference = {
  title:
    "Physiologic Analysis and Clinical Performance of the Ventilatory Ratio in Acute Respiratory Distress Syndrome",
  source:
    "Sinha P et al., American Journal of Respiratory and Critical Care Medicine",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6363976/",
  note: "The study methods specify the calculations for corrected minute ventilation and oxygenation index.",
};

export type CalculatorSpec = {
  slug: string;
  title: string;
  whenToUse: string;
  searchTerms?: string;
  formula: string;
  unit: string;
  inputs: {
    name: string;
    label: string;
    unit: string;
    defaultValue?: string;
    hint?: string;
  }[];
  limitations: string[];
  example: { values: Record<string, string>; takeaway: string };
  references: Reference[];
  editorial: EditorialRecord;
};

const inspiredOxygen = {
  name: "fiO2",
  label: "Inspired oxygen (FiO₂)",
  unit: "fraction",
  hint: "Use 0.40 for 40%.",
};
const arterialCO2 = {
  name: "paCO2",
  label: "Arterial CO₂ (PaCO₂)",
  unit: "mm Hg",
};
const arterialOxygen = {
  name: "paO2",
  label: "Arterial oxygen (PaO₂)",
  unit: "mm Hg",
};
const barometricPressure = {
  name: "pb",
  label: "Barometric pressure",
  unit: "mm Hg",
  defaultValue: "760",
  hint: "Defaults to 760 at sea level.",
};
const respiratoryExchangeRatio = {
  name: "r",
  label: "Respiratory exchange ratio (R)",
  unit: "",
  defaultValue: "0.8",
  hint: "The default is 0.8.",
};

export const calculators: CalculatorSpec[] = [
  {
    slug: "predicted-body-weight",
    title: "Predicted body weight",
    whenToUse:
      "Use height and the ARDS Network equation to find the adult reference weight used in lung-protective ventilation exercises.",
    searchTerms: "PBW ARDS tidal volume height low tidal volume",
    formula:
      "Male: 50 + 0.91 × (height cm − 152.4). Female: 45.5 + 0.91 × (height cm − 152.4).",
    unit: "kg",
    inputs: [
      { name: "sex", label: "Equation coefficients", unit: "" },
      { name: "heightCm", label: "Height", unit: "cm" },
    ],
    limitations: [
      "The adult ARDS Network equation uses height and the original male/female coefficients. This teaching tool accepts 140–220 cm.",
    ],
    example: {
      values: { sex: "male", heightCm: "180" },
      takeaway:
        "The height-based weight is the denominator in the ARDS Network tidal-volume calculation. The person’s scale weight is a separate measurement.",
    },
    references: [ardsnet],
    editorial: formulaEditorial,
  },
  {
    slug: "ideal-body-weight",
    title: "Ideal body weight (Devine)",
    whenToUse:
      "Reproduce the adult Devine weight estimate when a worksheet or published protocol explicitly names that equation.",
    searchTerms: "IBW Devine dosing height inches",
    formula:
      "Male: 50 kg + 2.3 kg per inch over 5 feet. Female: 45.5 kg + 2.3 kg per inch over 5 feet.",
    unit: "kg",
    inputs: [
      { name: "sex", label: "Equation coefficients", unit: "" },
      { name: "heightCm", label: "Height", unit: "cm" },
    ],
    limitations: [
      "Devine is a historical weight estimate. The ARDS Network equation is used for predicted body weight in ventilation exercises.",
      "The calculator uses the linear equation across 140–220 cm for arithmetic practice. The source was not a study of adults under 5 ft.",
    ],
    example: {
      values: { sex: "female", heightCm: "165.1" },
      takeaway:
        "For the female Devine equation at 165.1 cm (65 in), add five inches of adjustment to the 45.5 kg base.",
    },
    references: [devine],
    editorial: formulaEditorial,
  },
  {
    slug: "minute-ventilation",
    title: "Minute ventilation",
    whenToUse:
      "Find how many liters of air move in a minute from the breath size and the total breathing rate.",
    searchTerms: "VE minute volume tidal volume total respiratory rate breaths",
    formula: "VE = tidal volume (L) × respiratory rate.",
    unit: "L/min",
    inputs: [
      { name: "tidalVolumeMl", label: "Tidal volume", unit: "mL" },
      { name: "rate", label: "Total respiratory rate", unit: "/min" },
    ],
    limitations: [
      "Use the measured total rate and a representative average tidal volume. The set ventilator rate can miss breaths triggered by the patient.",
    ],
    example: {
      values: { tidalVolumeMl: "500", rate: "12" },
      takeaway:
        "Half a liter per breath, twelve times a minute, gives 6 L/min. Some of that air remains in dead space.",
    },
    references: [breathing],
    editorial: formulaEditorial,
  },
  {
    slug: "pf-ratio",
    title: "P/F ratio",
    whenToUse:
      "Compare arterial oxygen pressure with the amount of oxygen the person was receiving when the blood gas was drawn.",
    searchTerms: "PaO2 FiO2 P/F PF hypoxemia ARDS inspired oxygen Berlin",
    formula: "PaO2 ÷ FiO2, with FiO2 as a fraction.",
    unit: "mm Hg",
    inputs: [arterialOxygen, inspiredOxygen],
    limitations: [
      "Use a PaO₂ and known FiO₂ from the same time. Berlin oxygenation bands are shown for teaching. The newer Global Definition expands the eligible settings and respiratory support.",
    ],
    example: {
      values: { paO2: "80", fiO2: "0.80" },
      takeaway:
        "An arterial PaO₂ of 80 mm Hg at 80% inspired oxygen gives a P/F ratio of 100 mm Hg. FiO₂ enters the equation as 0.80.",
    },
    references: [
      {
        title: "The Berlin definition of ARDS",
        source: "JAMA",
        url: "https://doi.org/10.1001/jama.2012.5669",
        published: "2012",
      },
      {
        title: "A New Global Definition of Acute Respiratory Distress Syndrome",
        source:
          "Matthay MA et al., American Journal of Respiratory and Critical Care Medicine",
        url: "https://pubmed.ncbi.nlm.nih.gov/37487152/",
        published: "2024",
      },
    ],
    editorial: formulaEditorial,
  },
  {
    slug: "alveolar-gas",
    title: "Alveolar gas equation",
    whenToUse:
      "Estimate oxygen pressure inside the alveoli from inspired oxygen, arterial CO₂, and barometric pressure.",
    searchTerms:
      "PAO2 alveolar oxygen respiratory quotient exchange ratio altitude barometric pressure",
    formula: "PAO₂ = FiO₂ × (PB − PH₂O) − PaCO₂ × [FiO₂ + (1 − FiO₂) ÷ R].",
    unit: "mm Hg",
    inputs: [
      inspiredOxygen,
      arterialCO2,
      barometricPressure,
      respiratoryExchangeRatio,
    ],
    limitations: [
      "Set barometric pressure for the altitude of the exercise. The defaults are 760 mm Hg at sea level, water vapor pressure of 47 mm Hg at 37 °C, and respiratory exchange ratio (R) of 0.8.",
      "The equation assumes steady state and uses PaCO₂ as an estimate of alveolar PCO₂. The correction omitted by the simplified equation matters more as FiO₂ rises.",
    ],
    example: {
      values: { fiO2: "0.21", paCO2: "40", pb: "760", r: "0.8" },
      takeaway:
        "For room air at standard sea-level pressure, the full equation gives about 102 mm Hg. The common simplified equation gives about 100 mm Hg with the same inputs.",
    },
    references: [alveolarEquation, alveolarDerivation],
    editorial: {
      ...formulaEditorial,
      version: 2,
      corrections: [
        {
          on: "2026-12-04",
          note: "Uses the full alveolar gas equation and labels the assumptions for barometric pressure and respiratory exchange ratio.",
        },
      ],
    },
  },
  {
    slug: "aa-gradient",
    title: "A–a oxygen gradient",
    whenToUse:
      "Compare estimated alveolar oxygen pressure with PaO₂ measured on an arterial blood gas.",
    searchTerms:
      "alveolar arterial oxygen difference A-a hypoxemia altitude gas exchange transfer",
    formula:
      "A–a gradient = estimated PAO₂ − measured PaO₂. PAO₂ is found with the full alveolar gas equation.",
    unit: "mm Hg",
    inputs: [
      arterialOxygen,
      inspiredOxygen,
      arterialCO2,
      barometricPressure,
      respiratoryExchangeRatio,
    ],
    limitations: [
      "Use the actual inspired oxygen fraction and local barometric pressure. Expected gradients vary with age and FiO₂.",
      "The calculation assumes water vapor pressure of 47 mm Hg at 37 °C. A negative result can occur when inputs or assumptions do not match the sample.",
    ],
    example: {
      values: { paO2: "95", fiO2: "0.21", paCO2: "40", pb: "760", r: "0.8" },
      takeaway:
        "Subtract the measured arterial value from the estimated alveolar value. Interpret the gap in the context of age and inspired oxygen.",
    },
    references: [alveolarEquation, alveolarDerivation],
    editorial: {
      ...formulaEditorial,
      version: 2,
      corrections: [
        {
          on: "2026-12-04",
          note: "Uses the full alveolar gas equation, accepts local barometric pressure and rounds only after subtracting measured PaO₂.",
        },
      ],
    },
  },
  {
    slug: "oxygen-content",
    title: "Arterial oxygen content",
    whenToUse:
      "Estimate how much oxygen arterial blood carries based on hemoglobin, arterial saturation, and PaO₂.",
    searchTerms:
      "CaO2 arterial oxygen content hemoglobin anaemia anemia dissolved bound saturation",
    formula: "CaO₂ = (1.34 × Hb × SaO₂) + (0.0031 × PaO₂).",
    unit: "mL/dL",
    inputs: [
      { name: "hemoglobin", label: "Hemoglobin", unit: "g/dL" },
      {
        name: "saturation",
        label: "Arterial saturation (SaO₂)",
        unit: "fraction",
        hint: "Enter 0.95 for 95% saturation.",
      },
      arterialOxygen,
    ],
    limitations: [
      "Enter arterial SaO₂ as a fraction. This two-term estimate uses conventional constants and does not account for dyshemoglobins.",
    ],
    example: {
      values: { hemoglobin: "15", saturation: "1", paO2: "100" },
      takeaway:
        "At 100% arterial saturation in this example, 20.10 mL/dL is bound to hemoglobin and 0.31 mL/dL is dissolved.",
    },
    references: [oxygenContentSource],
    editorial: formulaEditorial,
  },
  {
    slug: "oxygen-delivery",
    title: "Oxygen delivery",
    whenToUse:
      "Estimate how much oxygen reaches the systemic circulation per minute using arterial oxygen content and cardiac output.",
    searchTerms: "DO2 systemic delivery oxygen transport perfusion",
    formula: "DO₂ = CaO₂ × cardiac output × 10.",
    unit: "mL/min",
    inputs: [
      { name: "caO2", label: "Arterial oxygen content", unit: "mL/dL" },
      { name: "cardiacOutput", label: "Cardiac output", unit: "L/min" },
    ],
    limitations: [
      "Use arterial oxygen content in mL O₂/dL. The factor of 10 converts cardiac output from L/min to dL/min.",
    ],
    example: {
      values: { caO2: "20", cardiacOutput: "5" },
      takeaway:
        "Five liters of blood is 50 deciliters. Each deciliter carries 20 mL of oxygen, for 1,000 mL of oxygen per minute.",
    },
    references: [oxygenTransport],
    editorial: formulaEditorial,
  },
  {
    slug: "oxygen-consumption",
    title: "Oxygen consumption",
    whenToUse:
      "Estimate whole-body oxygen use from the difference between arterial and mixed venous oxygen content and the cardiac output.",
    searchTerms: "VO2 Fick uptake extraction mixed venous metabolic demand",
    formula: "VO₂ = (CaO₂ − CvO₂) × cardiac output × 10.",
    unit: "mL/min",
    inputs: [
      { name: "caO2", label: "Arterial oxygen content", unit: "mL/dL" },
      { name: "cvO2", label: "Mixed venous oxygen content", unit: "mL/dL" },
      { name: "cardiacOutput", label: "Cardiac output", unit: "L/min" },
    ],
    limitations: [
      "Use oxygen contents from paired arterial and mixed venous samples with a contemporaneous cardiac output. A central venous saturation alone cannot supply mixed venous oxygen content.",
    ],
    example: {
      values: { caO2: "20", cvO2: "15", cardiacOutput: "5" },
      takeaway:
        "Each deciliter loses 5 mL of oxygen as it passes through the tissues. At 50 dL/min, that is 250 mL/min.",
    },
    references: [oxygenTransport],
    editorial: formulaEditorial,
  },
  {
    slug: "static-compliance",
    title: "Static compliance",
    whenToUse:
      "Estimate how readily the lungs and chest wall expand by comparing tidal volume with the pressure measured during a no-flow pause.",
    searchTerms:
      "Cstat lung stiffness inspiratory hold plateau total PEEP driving pressure",
    formula: "Cstat = tidal volume ÷ (plateau pressure − total PEEP).",
    unit: "mL/cm H2O",
    inputs: [
      { name: "tidalVolumeMl", label: "Tidal volume", unit: "mL" },
      { name: "plateau", label: "Plateau pressure", unit: "cm H2O" },
      { name: "peep", label: "Total PEEP", unit: "cm H2O" },
    ],
    limitations: [
      "Use a valid no-flow plateau and total PEEP, including intrinsic PEEP when present. Patient effort during the pause can distort the measurement.",
    ],
    example: {
      values: { tidalVolumeMl: "500", plateau: "25", peep: "5" },
      takeaway:
        "Subtract total PEEP from plateau pressure first. A driving pressure of 20 cm H₂O produces 500 mL of volume, or 25 mL per cm H₂O.",
    },
    references: [
      respiratoryMechanics,
      {
        title:
          "The effect of intrinsic PEEP on measurement of static compliance",
        source: "Rossi A et al., American Review of Respiratory Disease",
        url: "https://pubmed.ncbi.nlm.nih.gov/4003913/",
        published: "1985",
      },
    ],
    editorial: formulaEditorial,
  },
  {
    slug: "dynamic-compliance",
    title: "Dynamic compliance",
    whenToUse:
      "See how much volume a breath delivers per unit of peak driving pressure while gas is flowing.",
    searchTerms:
      "Cdyn lung stiffness peak inspiratory pressure PIP total PEEP airflow bronchospasm",
    formula: "Cdyn = tidal volume ÷ (peak inspiratory pressure − total PEEP).",
    unit: "mL/cm H2O",
    inputs: [
      { name: "tidalVolumeMl", label: "Tidal volume", unit: "mL" },
      { name: "pip", label: "Peak inspiratory pressure", unit: "cm H2O" },
      { name: "peep", label: "Total PEEP", unit: "cm H2O" },
    ],
    limitations: [
      "Peak pressure includes the pressure needed to overcome resistance. Compare results under similar flow, ventilator mode, and patient effort.",
    ],
    example: {
      values: { tidalVolumeMl: "500", pip: "35", peep: "5" },
      takeaway:
        "Peak pressure includes the pressure needed to move gas. For this breath, divide 500 mL by 30 cm H₂O.",
    },
    references: [
      respiratoryMechanics,
      {
        title:
          "Static and Dynamic Measurements of Compliance and Driving Pressure: A Pilot Study",
        source: "Frontiers in Physiology",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8854783/",
      },
    ],
    editorial: formulaEditorial,
  },
  {
    slug: "airway-resistance",
    title: "Airway resistance",
    whenToUse:
      "Use the peak-to-plateau pressure difference at a known constant inspiratory flow to estimate resistive pressure losses.",
    searchTerms:
      "Raw bronchospasm peak plateau flow endotracheal tube ET tube constant flow",
    formula:
      "Raw = (peak pressure − plateau pressure) ÷ inspiratory flow in L/s.",
    unit: "cm H₂O/(L/s)",
    inputs: [
      { name: "pip", label: "Peak inspiratory pressure", unit: "cm H2O" },
      { name: "plateau", label: "Plateau pressure", unit: "cm H2O" },
      { name: "flowLpm", label: "Inspiratory flow", unit: "L/min" },
    ],
    limitations: [
      "Assumes constant inspiratory flow, a passive respiratory system, and a valid plateau pressure measured during an inspiratory pause.",
      "With pressure measured at the airway opening, the estimate includes resistance from the artificial airway and does not isolate the patient's airways.",
    ],
    example: {
      values: { pip: "30", plateau: "20", flowLpm: "60" },
      takeaway:
        "Convert 60 L/min to 1 L/s before dividing the 10 cm H₂O pressure difference by the flow.",
    },
    references: [
      {
        title:
          "Measurement of pressure-volume curves in patients on mechanical ventilation: methods and significance",
        source: "Lu and Rouby, Critical Care",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC137332/",
        published: "2000",
        accessed: "2026-12-02",
        note: "Discusses resistance, the contribution of the endotracheal tube, and measurement assumptions.",
      },
    ],
    editorial: { ...formulaEditorial, version: 2 },
  },
  {
    slug: "rsbi",
    title: "Rapid shallow breathing index",
    whenToUse:
      "Quantify how rapid and shallow spontaneous breathing is during a ventilator liberation assessment.",
    searchTerms: "RSBI weaning extubation spontaneous breathing trial SBT",
    formula: "RSBI = respiratory rate ÷ tidal volume in liters.",
    unit: "breaths/min/L",
    inputs: [
      { name: "rate", label: "Spontaneous respiratory rate", unit: "/min" },
      { name: "tidalVolumeMl", label: "Tidal volume", unit: "mL" },
    ],
    limitations: [
      "Use spontaneous breathing measurements and note the level of ventilator support. The AARC guideline does not require this index to decide readiness for a spontaneous breathing trial.",
    ],
    example: {
      values: { rate: "30", tidalVolumeMl: "300" },
      takeaway:
        "Divide 30 breaths per minute by 0.3 L per breath. The result describes the breathing pattern under the conditions measured.",
    },
    references: [
      yang,
      {
        title:
          "AARC Clinical Practice Guideline: Spontaneous Breathing Trials for Liberation From Adult Mechanical Ventilation",
        source: "Respiratory Care",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11285503/",
        published: "2024",
      },
    ],
    editorial: formulaEditorial,
  },
  {
    slug: "anion-gap",
    title: "Anion gap",
    whenToUse:
      "Use a chemistry panel to check whether unmeasured anions may help explain a metabolic acidosis.",
    searchTerms:
      "AG high gap normal gap anions albumin sodium chloride bicarbonate electrolytes total CO2",
    formula: "Anion gap = Na⁺ − (Cl⁻ + HCO₃⁻). Potassium is excluded.",
    unit: "mEq/L",
    inputs: [
      { name: "sodium", label: "Sodium", unit: "mEq/L" },
      { name: "chloride", label: "Chloride", unit: "mEq/L" },
      {
        name: "bicarbonate",
        label: "Bicarbonate or chemistry total CO₂",
        unit: "mEq/L",
      },
    ],
    limitations: [
      "This is the anion gap without potassium or albumin adjustment. Compare it with the reporting lab’s interval and consider the albumin level.",
    ],
    example: {
      values: { sodium: "140", chloride: "104", bicarbonate: "24" },
      takeaway:
        "Add chloride to the chemistry-panel bicarbonate or total CO₂, then subtract the sum from sodium.",
    },
    references: [
      acidBaseRegulation,
      {
        title: "Anion gap and hypoalbuminemia",
        source: "Figge J et al., Critical Care Medicine",
        url: "https://pubmed.ncbi.nlm.nih.gov/9824071/",
        published: "1998",
      },
    ],
    editorial: formulaEditorial,
  },
  {
    slug: "winters-formula",
    title: "Winter's formula",
    whenToUse:
      "Estimate the expected PaCO₂ range in metabolic acidosis and compare it with the measured PaCO₂.",
    searchTerms:
      "Winter metabolic acidosis expected respiratory compensation bicarbonate mixed disorders",
    formula: "Expected PaCO₂ = 1.5 × HCO₃⁻ + 8, with a band of ±2 mm Hg.",
    unit: "mm Hg",
    inputs: [{ name: "bicarbonate", label: "Bicarbonate", unit: "mEq/L" }],
    limitations: [
      "Apply this teaching range when the primary process is metabolic acidosis. Compare with the measured PaCO₂ in context.",
    ],
    example: {
      values: { bicarbonate: "12" },
      takeaway:
        "The center of the expected range is 26 mm Hg. The ±2 mm Hg band runs from 24 to 28 mm Hg.",
    },
    references: [acidBaseRegulation],
    editorial: formulaEditorial,
  },
  {
    slug: "acid-base",
    title: "Acid-base compensation check",
    whenToUse:
      "Check whether an arterial pH, PaCO₂, and bicarbonate fit together, then explore the likely primary disturbance and expected compensation.",
    searchTerms:
      "ABG respiratory acidosis alkalosis mixed disorder Henderson Hasselbalch",
    formula:
      "Consistency: pH ≈ 6.1 + log10[HCO3 ÷ (0.03 × PaCO2)]. Pattern-specific compensation estimates follow only after this check.",
    unit: "interpretation",
    inputs: [
      { name: "pH", label: "pH", unit: "" },
      arterialCO2,
      { name: "bicarbonate", label: "Bicarbonate", unit: "mEq/L" },
    ],
    limitations: [
      "This exercise uses adult arterial teaching intervals and approximate compensation ranges.",
      "A pH discrepancy above 0.03 pauses classification. This is a teaching tolerance.",
      "Confirm the sample and timing. Chemistry total CO₂ and calculated blood-gas bicarbonate are different measurements.",
    ],
    example: {
      values: { pH: "7.25", paCO2: "60", bicarbonate: "26" },
      takeaway:
        "An arterial sample has pH 7.25, PaCO₂ 60 mm Hg, and bicarbonate 26 mEq/L. Low pH with elevated PaCO₂ points to respiratory acidosis. First check that the three values fit together.",
    },
    references: abgReferences,
    editorial: {
      ...formulaEditorial,
      version: 4,
      corrections: [
        {
          on: "2026-11-30",
          note: "Added consistency assessment, explicit mixed-pattern handling and source-linked compensation ranges. Human review remains required.",
        },
        {
          on: "2026-12-01",
          note: "Withheld extrapolated metabolic alkalosis estimates beyond the tool's conservative teaching range and clarified that estimates are not diagnostic cutoffs. Human review remains required.",
        },
        {
          on: "2026-12-04",
          note: "Compared PaCO2 with unrounded Winter’s formula limits and clarified feedback for indeterminate values outside the pH teaching interval.",
        },
      ],
    },
  },
  {
    slug: "oxygenation-index",
    title: "Oxygenation index",
    whenToUse:
      "Compare oxygenation with the amount of ventilator pressure and oxygen required, a measure used in pediatric ARDS assessment.",
    searchTerms:
      "OI PARDS pediatric neonatal mean airway pressure MAP FiO2 PaO2 mechanical ventilation",
    formula:
      "OI = (mean airway pressure × FiO₂ × 100) ÷ PaO₂, with FiO₂ as a fraction.",
    unit: "index",
    inputs: [
      { name: "map", label: "Mean airway pressure", unit: "cm H2O" },
      inspiredOxygen,
      arterialOxygen,
    ],
    limitations: [
      "Use mean airway pressure, FiO₂, and PaO₂ measured under the same support conditions. Pediatric severity criteria require clinical context and timing.",
    ],
    example: {
      values: { map: "15", fiO2: "0.60", paO2: "60" },
      takeaway:
        "Enter FiO₂ as 0.60. The equation multiplies by 100, so the calculation uses 60 in the numerator.",
    },
    references: [
      ventilatoryEfficiency,
      {
        title:
          "Second International Guidelines for the Diagnosis and Management of Pediatric Acute Respiratory Distress Syndrome (PALICC-2)",
        source: "Pediatric Critical Care Medicine",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9848214/",
        published: "2023",
      },
    ],
    editorial: formulaEditorial,
  },
  {
    slug: "mean-airway-pressure",
    title: "Approximate mean airway pressure",
    whenToUse:
      "Explore how PEEP, inspiratory pressure, and inspiratory time affect average pressure in a square-wave model.",
    searchTerms:
      "Pmean Paw MAP pressure control square waveform inspiratory time I E ratio",
    formula:
      "Mean airway pressure ≈ PEEP + (peak pressure − PEEP) × (inspiratory time ÷ total cycle time).",
    unit: "cm H2O",
    inputs: [
      { name: "peep", label: "PEEP", unit: "cm H2O" },
      { name: "pip", label: "Peak inspiratory pressure", unit: "cm H2O" },
      {
        name: "fraction",
        label: "Inspiratory fraction of the cycle",
        unit: "0 to 1",
      },
    ],
    limitations: [
      "Assumes an ideal square pressure waveform. A gradual rise, flow-dependent pressure change, or a different waveform changes the mean. Prefer the measured value when available.",
    ],
    example: {
      values: { peep: "5", pip: "25", fraction: "0.33" },
      takeaway:
        "Pressure is modeled at 25 cm H₂O for 33% of the cycle and at 5 cm H₂O for the rest.",
    },
    references: [squareWavePressure],
    editorial: formulaEditorial,
  },
  {
    slug: "cylinder-duration",
    title: "Oxygen cylinder duration",
    whenToUse:
      "Practice estimating how long an oxygen cylinder can supply a fixed flow before its pressure reaches a specified reserve.",
    searchTerms:
      "tank portable oxygen transport E cylinder H cylinder duration oxygen remaining psi",
    formula:
      "Minutes = (gauge pressure − reserve pressure) × cylinder factor ÷ flow. E = 0.28 L/psi. H = 3.14 L/psi.",
    unit: "minutes",
    inputs: [
      { name: "psi", label: "Gauge pressure", unit: "psi" },
      {
        name: "reservePsi",
        label: "Reserve pressure",
        unit: "psi",
        hint: "Pressure to set aside in the exercise.",
      },
      { name: "flow", label: "Continuous oxygen flow", unit: "L/min" },
      { name: "cylinder", label: "Cylinder size", unit: "" },
    ],
    limitations: [
      "This estimate assumes a constant continuous flow and approximate cylinder factors. Use the manufacturer’s specifications, actual equipment demands, and local reserve policy for transport planning.",
    ],
    example: {
      values: { psi: "2000", reservePsi: "200", flow: "2", cylinder: "E" },
      takeaway:
        "The exercise reserves 200 psi, leaving 1,800 psi for the estimate. Actual transport planning depends on the cylinder, device, and local policy.",
    },
    references: [
      {
        title: "Oxygen management",
        source:
          "Loyola Medicine, Region VIII EMS Procedure Manual, section B-1",
        url: "https://www.loyolamedicine.org/sites/default/files/ems-procedure-manual-2025.pdf#page=43",
        published: "2025",
        note: "The capacity table gives the E and H factors. The worked exercise uses only the pressure above the entered reserve.",
      },
    ],
    editorial: {
      ...formulaEditorial,
      version: 2,
      corrections: [
        {
          on: "2026-12-04",
          note: "Requires an explicit reserve pressure and uses only gas above it to estimate duration at constant flow.",
        },
      ],
    },
  },
  {
    slug: "time-constant",
    title: "Time constant",
    whenToUse:
      "Estimate how quickly a simple lung unit fills or empties from its resistance and compliance.",
    searchTerms:
      "tau RC expiratory time air trapping auto PEEP exhalation emptying filling",
    formula:
      "Time constant = resistance in cm H₂O/(L/s) × compliance in L/cm H₂O.",
    unit: "seconds",
    inputs: [
      { name: "resistance", label: "Resistance", unit: "cm H₂O/(L/s)" },
      { name: "complianceMl", label: "Compliance", unit: "mL/cm H2O" },
    ],
    limitations: [
      "The equation describes one compartment with constant resistance and compliance. Different lung regions can fill or empty at different rates.",
    ],
    example: {
      values: { resistance: "10", complianceMl: "50" },
      takeaway:
        "Convert 50 mL/cm H₂O to 0.05 L/cm H₂O first. In the single-compartment model, one time constant is about 63% of the way to the final volume.",
    },
    references: [
      {
        title:
          "Six methods to determine expiratory time constants in mechanically ventilated patients",
        source: "Intensive Care Medicine Experimental",
        url: "https://doi.org/10.1186/s40635-024-00612-z",
        published: "2024",
      },
    ],
    editorial: formulaEditorial,
  },
  {
    slug: "corrected-minute-ventilation",
    title: "Corrected minute ventilation",
    whenToUse:
      "Compare two minute-ventilation measurements on the same PaCO₂ scale in a physiology exercise.",
    searchTerms:
      "corrected VE normalize ventilation carbon dioxide PaCO2 40 ventilation efficiency",
    formula:
      "Corrected minute ventilation = measured minute ventilation × (PaCO₂ ÷ 40 mm Hg).",
    unit: "L/min",
    inputs: [
      { name: "minuteVentilation", label: "Minute ventilation", unit: "L/min" },
      arterialCO2,
    ],
    limitations: [
      "The comparison assumes CO₂ production and the dead-space fraction stay the same. The result is a normalized estimate for teaching.",
    ],
    example: {
      values: { minuteVentilation: "10", paCO2: "60" },
      takeaway:
        "At 10 L/min and PaCO₂ 60 mm Hg, the estimate scales ventilation by 60 ÷ 40. This assumes stable CO₂ production and dead-space fraction.",
    },
    references: [ventilatoryEfficiency],
    editorial: formulaEditorial,
  },
  {
    slug: "dead-space",
    title: "Physiologic dead-space fraction",
    whenToUse:
      "Compare arterial and mixed expired CO₂ to estimate gas-exchange inefficiency as a fraction of tidal volume.",
    searchTerms:
      "Enghoff Bohr VD VT volumetric capnography mixed expired CO2 shunt ventilation perfusion",
    formula: "Enghoff VD/VT = (PaCO₂ − mixed expired PCO₂) ÷ PaCO₂.",
    unit: "fraction",
    inputs: [
      arterialCO2,
      { name: "peCO2", label: "Mixed expired PCO2", unit: "mm Hg" },
    ],
    limitations: [
      "Enter mean CO₂ pressure across the whole exhaled breath. End-tidal PCO₂ is a different measurement.",
      "Enghoff uses arterial rather than alveolar CO₂, so shunt and ventilation–perfusion mismatch affect the result.",
    ],
    example: {
      values: { paCO2: "40", peCO2: "20" },
      takeaway:
        "With mixed expired CO₂ at half the arterial value, the Enghoff fraction is 0.50. The mixed expired sample averages the whole breath.",
    },
    references: [
      {
        title: "Rationale of dead space measurement by volumetric capnography",
        source: "Tusman G et al., Anesthesia & Analgesia",
        url: "https://pubmed.ncbi.nlm.nih.gov/22383673/",
      },
      {
        title:
          "Assessment of dead-space ventilation in patients with acute respiratory distress syndrome",
        source: "Intensive Care Medicine",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4857382/",
      },
    ],
    editorial: formulaEditorial,
  },
  {
    slug: "mean-arterial-pressure",
    title: "Mean arterial pressure",
    whenToUse:
      "Estimate average arterial blood pressure across a heartbeat from the systolic and diastolic readings.",
    searchTerms:
      "MAP blood pressure BP pulse pressure systolic diastolic arterial pressure",
    formula:
      "MAP ≈ diastolic pressure + (systolic pressure − diastolic pressure) ÷ 3.",
    unit: "mm Hg",
    inputs: [
      { name: "systolic", label: "Systolic pressure", unit: "mm Hg" },
      { name: "diastolic", label: "Diastolic pressure", unit: "mm Hg" },
    ],
    limitations: [
      "The one-third pulse-pressure rule assumes a typical resting cardiac cycle. Unusual heart rates and waveforms can make it less accurate.",
    ],
    example: {
      values: { systolic: "120", diastolic: "80" },
      takeaway:
        "The pulse pressure is 40 mm Hg. Add one third of that to the diastolic pressure of 80 mm Hg.",
    },
    references: [
      {
        title: "Blood flow, blood pressure, and resistance",
        source: "OpenStax, Anatomy and Physiology 2e, section 20.2",
        url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance",
      },
    ],
    editorial: formulaEditorial,
  },
  {
    slug: "svr",
    title: "Systemic vascular resistance",
    whenToUse:
      "Estimate resistance to blood flow through the systemic circulation using mean arterial pressure, central venous pressure, and cardiac output.",
    searchTerms:
      "SVR afterload right atrial pressure CVP hemodynamics resistance",
    formula: "(MAP − CVP) ÷ cardiac output × 80.",
    unit: "dyn·s·cm⁻⁵",
    inputs: [
      { name: "map", label: "Mean arterial pressure", unit: "mm Hg" },
      { name: "cvp", label: "Central venous pressure", unit: "mm Hg" },
      { name: "cardiacOutput", label: "Cardiac output", unit: "L/min" },
    ],
    limitations: [
      "Use pressures and cardiac output from the same hemodynamic state. The result depends on the quality of each measurement.",
    ],
    example: {
      values: { map: "80", cvp: "8", cardiacOutput: "5" },
      takeaway:
        "Subtract CVP from MAP before dividing by flow. Multiplying by 80 converts the pressure-to-flow ratio to dyn·s·cm⁻⁵.",
    },
    references: [rightHeartCath],
    editorial: formulaEditorial,
  },
  {
    slug: "pvr",
    title: "Pulmonary vascular resistance",
    whenToUse:
      "Estimate resistance to blood flow through the pulmonary circulation using pressures and cardiac output from right heart catheterization.",
    searchTerms:
      "PVR Wood units pulmonary hypertension mean PAP mPAP wedge PAWP PCWP catheter",
    formula: "(mean PAP − PAWP) ÷ cardiac output × 80.",
    unit: "dyn·s·cm⁻⁵",
    inputs: [
      { name: "mpap", label: "Mean pulmonary artery pressure", unit: "mm Hg" },
      {
        name: "pawp",
        label: "Pulmonary arterial wedge pressure",
        unit: "mm Hg",
      },
      { name: "cardiacOutput", label: "Cardiac output", unit: "L/min" },
    ],
    limitations: [
      "Use mean pulmonary artery pressure, pulmonary arterial wedge pressure, and cardiac output from right heart catheterization. The equation gives 1 Wood unit per mm Hg/(L/min).",
    ],
    example: {
      values: { mpap: "30", pawp: "10", cardiacOutput: "5" },
      takeaway:
        "A pressure difference of 20 mm Hg divided by 5 L/min is 4 Wood units, equivalent to 320 dyn·s·cm⁻⁵.",
    },
    references: [
      {
        title:
          "ESC/ERS Guidelines for the diagnosis and treatment of pulmonary hypertension",
        source: "European Respiratory Journal",
        url: "https://doi.org/10.1183/13993003.00879-2022",
        published: "2022",
        note: "Table 11 defines PVR in Wood units.",
      },
      rightHeartCath,
    ],
    editorial: formulaEditorial,
  },
  {
    slug: "stroke-volume",
    title: "Stroke volume",
    whenToUse:
      "Find how much blood is ejected per heartbeat when cardiac output and heart rate are known.",
    searchTerms: "SV cardiac output heart rate mL beat hemodynamics",
    formula: "Cardiac output ÷ heart rate × 1000.",
    unit: "mL/beat",
    inputs: [
      { name: "cardiacOutput", label: "Cardiac output", unit: "L/min" },
      { name: "heartRate", label: "Heart rate", unit: "/min" },
    ],
    limitations: [
      "Use cardiac output and heart rate measured over the same period. The result is an average across those beats.",
    ],
    example: {
      values: { cardiacOutput: "5", heartRate: "80" },
      takeaway: "Convert 5 L/min to 5,000 mL/min, then divide by 80 beats/min.",
    },
    references: [
      {
        title: "Cardiac physiology",
        source: "OpenStax, Anatomy and Physiology 2e, section 19.4",
        url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology",
      },
    ],
    editorial: formulaEditorial,
  },
];

export type ReferenceArticle = {
  slug: string;
  title: string;
  description: string;
  blocks: Block[];
  references: Reference[];
  editorial: EditorialRecord;
};

export const referenceArticles: ReferenceArticle[] = [
  {
    slug: "ventilator-modes",
    title: "Ventilator modes",
    description:
      "Volume-targeted and pressure-targeted ventilation and support for spontaneous breaths.",
    editorial: clinical,
    references: [ardsnet, openstax],
    blocks: [
      {
        type: "p",
        text: "A mode is a pattern of promises. A volume-targeted breath promises a volume and lets pressure vary. A pressure-targeted breath promises a pressure and lets volume vary. A spontaneous mode promises support for breaths the person starts, and it gives nothing useful if the person has stopped starting them.",
      },
      {
        type: "p",
        text: "Manufacturers rename these promises. Read the manual for the machine in front of you before you trust a classroom synonym. SIMV mixes mandatory breaths with spontaneous ones. Pressure support is a spontaneous mode with a set assist. None of the names chooses the tidal volume for you.",
      },
      {
        type: "note",
        text: "This is an orientation. It is not a mode card for a named ventilator, and it is not a protocol.",
      },
    ],
  },
  {
    slug: "waveforms",
    title: "Reading a ventilator waveform",
    description: "How to read pressure, flow, and volume waveforms over time.",
    editorial: clinical,
    references: [
      {
        title: "The Basics of Ventilator Waveforms",
        source: "Elizabeth Emrath, Current Pediatrics Reports",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7782574/",
        published: "2021-01-05",
        accessed: "2026-12-04",
        note: "Figure 2b shows incomplete exhalation on the flow-time graph. Figure 4b shows end-inspiratory beaking on the pressure–volume loop.",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "Ask what is controlled and what is variable. In a constant-flow volume breath, flow is a square and pressure rises. In a pressure breath, pressure is the square and flow decelerates as the lung fills. Volume is the area under the flow curve in either case.",
      },
      {
        type: "p",
        text: "On the flow-time graph, check whether expiratory flow returns to zero before the next breath. If air is still flowing out when inspiration starts, that suggests incomplete exhalation and air trapping. Near the end of inspiration, a beak can form on the pressure–volume loop when more pressure adds little volume. This is a clue to overdistension. Interpret the tracing in the context of the patient and ventilator circuit.",
      },
    ],
  },
  {
    slug: "oxygen-devices",
    title: "Oxygen delivery devices",
    description:
      "How oxygen delivery varies by device, from low-flow cannulas to reservoir masks.",
    editorial: clinical,
    references: [openstax],
    blocks: [
      {
        type: "p",
        text: "A nasal cannula at low flow raises FiO2 modestly, and the result depends on how much room air the person entrains. The faster they breathe, the more room air dilutes the oxygen. A simple mask does the same thing with a larger reservoir of oxygen near the face. A reservoir mask, used with enough flow to keep the bag from collapsing, can deliver a higher FiO2. An air-entrainment mask sacrifices peak FiO2 in order to hold FiO2 steadier.",
      },
      {
        type: "p",
        text: "High-flow nasal cannula heats and humidifies a high flow and can wash out upper-airway carbon dioxide. It is not a ventilator. Noninvasive ventilation is a ventilator attached to a mask, with its own failure mode: the person vomits, or the mask leaks, or the person needed a tube. No device on this list has a single FiO2 that is true for every face and every rate.",
      },
      {
        type: "note",
        text: "Device choice in the simulation is authored for that case. It is not a ladder you must climb for every saturation.",
      },
    ],
  },
  {
    slug: "reference-intervals",
    title: "ABG teaching intervals for adults",
    description:
      "The pH, PaCO₂, and bicarbonate intervals used in Lung Learn exercises.",
    editorial: clinical,
    references: [openstax],
    blocks: [
      {
        type: "p",
        text: "For blood-gas teaching, Lung Learn uses pH 7.35–7.45, PaCO2 35–45 mm Hg, and bicarbonate 22–26 mEq/L. These are common adult arterial intervals in textbooks. A laboratory prints its own. A person with chronic lung disease may live outside them with a normal pH. Altitude changes the expected PaO2. Venous blood is not arterial blood.",
      },
      {
        type: "p",
        text: "Hemoglobin, electrolytes, and cell counts are deliberately not given a fake universal range here. Use the laboratory that ran the sample. A range copied from memory is how an education site becomes a bad protocol.",
      },
    ],
  },
];

export function getCalculator(slug: string) {
  return calculators.find((calculator) => calculator.slug === slug);
}

export function getReferenceArticle(slug: string) {
  return referenceArticles.find((article) => article.slug === slug);
}
