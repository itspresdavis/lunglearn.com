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

const spontaneousBreathingTrials: Reference = {
  title:
    "AARC Clinical Practice Guideline: Spontaneous Breathing Trials for Liberation From Adult Mechanical Ventilation",
  source: "Respiratory Care",
  url: "https://doi.org/10.4187/respcare.11735",
  published: "2024",
  accessed: "2026-12-02",
};

const globalArds: Reference = {
  title: "A New Global Definition of Acute Respiratory Distress Syndrome",
  source: "American Journal of Respiratory and Critical Care Medicine",
  url: "https://doi.org/10.1164/rccm.202303-0558WS",
  published: "2024",
  accessed: "2026-12-02",
};

const alveolarEquation: Reference = {
  title:
    "Teaching an intuitive derivation of the clinical alveolar equations: mass balance as a fundamental physiological principle",
  source: "Advances in Physiology Education",
  url: "https://doi.org/10.1152/advan.00064.2019",
  published: "2019",
  accessed: "2026-12-02",
};

const calculatorSourceCheck = "2026-12-03";

function revisedFormula(
  note: string,
  { on = "2026-12-02", previous = formulaEditorial } = {},
): EditorialRecord {
  return {
    ...previous,
    version: previous.version + 1,
    corrections: [...previous.corrections, { on, note }],
  };
}

const hessMechanics: Reference = {
  title: "Respiratory mechanics during mechanical ventilation",
  source: "Hess DR. Respiratory Care",
  url: "https://doi.org/10.4187/respcare.03410",
  published: "2014",
  accessed: calculatorSourceCheck,
};

const gertlerMechanics: Reference = {
  title: "Respiratory Mechanics",
  source: "Gertler R. Anesthesiology Clinics",
  url: "https://doi.org/10.1016/j.anclin.2021.04.003",
  published: "2021",
  accessed: calculatorSourceCheck,
  note: "Explains passive measurements, why intrinsic PEEP changes the static estimate, and why compliance and resistance estimates depend on the waveform and method.",
};

const devine: Reference = {
  title: "Gentamicin therapy",
  source: "Devine BJ. Drug Intelligence and Clinical Pharmacy",
  url: "https://pubmed.ncbi.nlm.nih.gov/?term=Devine%20BJ%20Gentamicin%20therapy%201974",
  published: "1974",
  note: "Bibliographic citation: Drug Intelligence and Clinical Pharmacy. 1974;8:650-655. The link is a PubMed search, not a claim that a specific DOI was verified.",
};

const openstax: Reference = {
  title: "Anatomy and Physiology 2e",
  source: "OpenStax",
  url: "https://openstax.org/details/books/anatomy-and-physiology-2e",
  accessed: "2026-11-23",
};

export type CalculatorSpec = {
  slug: string;
  title: string;
  formula: string;
  unit: string;
  inputs: { name: string; label: string; unit: string; example?: string }[];
  limitations: string[];
  example: string;
  references: Reference[];
  editorial: EditorialRecord;
};

export const calculators: CalculatorSpec[] = [
  {
    slug: "predicted-body-weight",
    title: "Predicted body weight",
    formula:
      "Male: 50 + 0.91 × (height cm − 152.4). Female: 45.5 + 0.91 × (height cm − 152.4).",
    unit: "kg",
    inputs: [
      { name: "sex", label: "Sex", unit: "male or female" },
      { name: "heightCm", label: "Height", unit: "cm", example: "180" },
    ],
    limitations: [
      "Adult equation from the ARDS Network trial.",
      "Not a pediatric growth chart.",
      "Not an order for a tidal volume.",
    ],
    example: "An adult man, 180 cm: 50 + 0.91 × 27.6 = 75.1 kg.",
    references: [ardsnet],
    editorial: formulaEditorial,
  },
  {
    slug: "ideal-body-weight",
    title: "Ideal body weight (Devine)",
    formula:
      "Male: 50 kg + 2.3 kg per inch over 5 feet. Female: 45.5 kg + 2.3 kg per inch over 5 feet.",
    unit: "kg",
    inputs: [
      { name: "sex", label: "Sex", unit: "male or female" },
      { name: "heightCm", label: "Height", unit: "cm", example: "152.4" },
    ],
    limitations: [
      "This is not predicted body weight.",
      "Do not use it as the ARDS Network denominator.",
    ],
    example:
      "The calculator converts centimeters to inches and applies Devine's coefficients.",
    references: [devine],
    editorial: formulaEditorial,
  },
  {
    slug: "minute-ventilation",
    title: "Minute ventilation",
    formula: "VE = tidal volume (L) × respiratory rate.",
    unit: "L/min",
    inputs: [
      { name: "tidalVolumeMl", label: "Tidal volume", unit: "mL" },
      { name: "rate", label: "Rate", unit: "/min" },
    ],
    limitations: [
      "A set ventilator rate is not the person's minute ventilation if they are also breathing.",
    ],
    example: "500 mL at 12 breaths/min is 6 L/min.",
    references: [openstax],
    editorial: formulaEditorial,
  },
  {
    slug: "pf-ratio",
    title: "P/F ratio",
    formula: "PaO2 ÷ FiO2, with FiO2 as a fraction.",
    unit: "mm Hg",
    inputs: [
      { name: "paO2", label: "PaO2", unit: "mm Hg" },
      { name: "fiO2", label: "FiO2", unit: "fraction", example: "0.80" },
    ],
    limitations: [
      "The ratio alone cannot diagnose ARDS. The 2012 Berlin definition also requires timing, imaging, edema assessment and qualifying respiratory support.",
      "The displayed band uses the raw ratio. The Berlin definition calls for an altitude correction above 1,000 m.",
      "The 2024 global definition adds criteria for high-flow nasal oxygen and resource-limited settings. This calculator applies the Berlin oxygenation cutoffs only.",
    ],
    example: "PaO2 80 at FiO2 0.80 is 100.",
    references: [
      {
        title: "The Berlin definition of ARDS",
        source: "JAMA",
        url: "https://doi.org/10.1001/jama.2012.5669",
        published: "2012",
        accessed: calculatorSourceCheck,
        note: "Table 3 gives the inclusive oxygenation bands. Its altitude correction is outside this raw-ratio teaching comparison.",
      },
      globalArds,
    ],
    editorial: revisedFormula(
      "Corrected machine-precision ties at inclusive Berlin cutoffs and documented the altitude limitation. Qualified review is pending.",
      {
        on: calculatorSourceCheck,
        previous: revisedFormula(
          "Added the 2024 global definition as context; the ratio alone cannot diagnose ARDS. Clinical review remains required.",
        ),
      },
    ),
  },
  {
    slug: "alveolar-gas",
    title: "Alveolar gas equation",
    formula: "PAO2 = FiO2 × (PB − PH2O) − (PaCO2 / R).",
    unit: "mm Hg",
    inputs: [
      { name: "fiO2", label: "FiO2", unit: "fraction", example: "0.21" },
      { name: "paCO2", label: "PaCO2", unit: "mm Hg", example: "40" },
      {
        name: "pb",
        label: "Barometric pressure",
        unit: "mm Hg",
        example: "760",
      },
      {
        name: "r",
        label: "Respiratory exchange ratio",
        unit: "ratio",
        example: "0.8",
      },
    ],
    limitations: [
      "This is the simplified equation and assumes arterial PaCO2 approximates ideal alveolar PCO2. It omits a correction term that becomes more consequential at higher FiO2.",
      "Enter barometric pressure and respiratory exchange ratio. Barometric pressure varies with altitude. The formula uses a water vapor pressure of 47 mm Hg, approximately the value at 37 °C.",
      "The formula estimates alveolar oxygen pressure. Use an assumed R when a measured value is unavailable.",
    ],
    example:
      "With FiO2 0.21, PaCO2 40 mm Hg, barometric pressure 760 mm Hg and R 0.8, estimated PAO2 is 99.73 mm Hg.",
    references: [alveolarEquation],
    editorial: revisedFormula(
      "Clarified the simplified equation, fixed water vapor pressure, altitude and higher-FiO2 limitations. Clinical review remains required.",
    ),
  },
  {
    slug: "aa-gradient",
    title: "A–a oxygen gradient",
    formula:
      "A–a gradient = PAO2 − PaO2. Estimated PAO2 = FiO2 × (PB − 47) − PaCO2 ÷ R.",
    unit: "mm Hg",
    inputs: [
      { name: "paO2", label: "PaO2", unit: "mm Hg", example: "95" },
      { name: "fiO2", label: "FiO2", unit: "fraction", example: "0.21" },
      { name: "paCO2", label: "PaCO2", unit: "mm Hg", example: "40" },
      {
        name: "pb",
        label: "Barometric pressure",
        unit: "mm Hg",
        example: "760",
      },
      {
        name: "r",
        label: "Respiratory exchange ratio",
        unit: "ratio",
        example: "0.8",
      },
    ],
    limitations: [
      "Uses the simplified alveolar gas equation with water vapor pressure fixed at 47 mm Hg. The omitted correction term matters more at higher FiO2.",
      "Age and FiO2 affect the expected gradient. Interpret the calculated difference in that context.",
    ],
    example:
      "With FiO2 0.21, PaCO2 40 mm Hg, barometric pressure 760 mm Hg and R 0.8, estimated PAO2 is 99.73 mm Hg. Subtracting a PaO2 of 95 mm Hg gives 4.73 mm Hg.",
    references: [alveolarEquation],
    editorial: revisedFormula(
      "Explain negative differences and suppress machine-precision artifacts at exact equality. Qualified review is pending.",
      {
        on: calculatorSourceCheck,
        previous: revisedFormula(
          "Added explicit pressure and exchange-ratio inputs and clarified simplified-equation limitations. Clinical review remains required.",
        ),
      },
    ),
  },
  {
    slug: "oxygen-content",
    title: "Arterial oxygen content",
    formula: "CaO2 = (1.34 × Hb × SaO2) + (0.0031 × PaO2).",
    unit: "mL/dL",
    inputs: [
      { name: "hemoglobin", label: "Hemoglobin", unit: "g/dL" },
      {
        name: "saturation",
        label: "Arterial oxygen saturation",
        unit: "fraction",
        example: "0.95",
      },
      { name: "paO2", label: "PaO2", unit: "mm Hg" },
    ],
    limitations: [
      "This teaching convention uses 1.34 mL of oxygen per gram of hemoglobin and 0.0031 mL/dL per mm Hg for dissolved oxygen. Enter 0.95 for 95% arterial oxygen saturation.",
      "The estimate assumes negligible dyshemoglobin. Calculated arterial saturation can overestimate oxyhemoglobin saturation when carboxyhemoglobin or methemoglobin is present.",
    ],
    example: "Hb 15, saturation 1, PaO2 100: 20.1 + 0.31 = 20.41 mL/dL.",
    references: [
      {
        title:
          "Sex differences in cardiovascular function during submaximal exercise in humans",
        source: "Wheatley CM et al. SpringerPlus 3:445",
        url: "https://doi.org/10.1186/2193-1801-3-445",
        published: "2014",
        accessed: calculatorSourceCheck,
        note: "The methods use the same conventional oxygen content coefficients.",
      },
      {
        title:
          "AARC Clinical Practice Guideline: Blood Gas Analysis and Hemoximetry: 2013",
        source: "Davis MD et al. Respiratory Care",
        url: "https://doi.org/10.4187/respcare.02786",
        published: "2013",
        accessed: calculatorSourceCheck,
        note: "Describes sources of error in calculated arterial saturation.",
      },
    ],
    editorial: revisedFormula(
      "Linked formula-specific evidence and stated the dyshemoglobin assumption. Qualified review is pending.",
      { on: calculatorSourceCheck },
    ),
  },
  {
    slug: "oxygen-delivery",
    title: "Oxygen delivery",
    formula: "DO2 = CaO2 × cardiac output × 10.",
    unit: "mL/min",
    inputs: [
      { name: "caO2", label: "CaO2", unit: "mL/dL" },
      { name: "cardiacOutput", label: "Cardiac output", unit: "L/min" },
    ],
    limitations: [
      "Use arterial oxygen content in mL/dL and cardiac output in L/min. The factor 10 converts liters of blood to deciliters.",
    ],
    example: "Content 20 mL/dL and output 5 L/min: 1,000 mL/min.",
    references: [
      {
        title:
          "Impact of red blood cell transfusion on global and regional measures of oxygenation",
        source:
          "Roberson RS and Bennett-Guerrero E. Mount Sinai Journal of Medicine",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3261580/",
        published: "2012",
        accessed: calculatorSourceCheck,
        note: "The physiology section specifies oxygen delivery and the dL-to-L conversion.",
      },
    ],
    editorial: revisedFormula(
      "Identified the input units and linked a source for the equation. Qualified review is pending.",
      { on: calculatorSourceCheck },
    ),
  },
  {
    slug: "oxygen-consumption",
    title: "Oxygen consumption",
    formula: "VO2 = (CaO2 − CvO2) × cardiac output × 10.",
    unit: "mL/min",
    inputs: [
      { name: "caO2", label: "CaO2", unit: "mL/dL" },
      { name: "cvO2", label: "CvO2", unit: "mL/dL" },
      { name: "cardiacOutput", label: "Cardiac output", unit: "L/min" },
    ],
    limitations: [
      "This Fick calculation uses paired arterial and mixed venous oxygen contents and cardiac output from the same physiological state. A central venous saturation alone does not supply mixed venous oxygen content.",
    ],
    example: "A content difference of 5 mL/dL at 5 L/min is 250 mL/min.",
    references: [
      {
        title:
          "The Impact of Direct Cardiac Output Determination On Using A Widely Available Direct Continuous Oxygen Consumption Measuring Device On The Hemodynamic Assessment of Aortic Valve",
        source: "Fanari Z et al. Delaware Medical Journal",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5125626/",
        published: "2016",
        accessed: calculatorSourceCheck,
        note: "Describes the Fick relationship between flow, oxygen uptake and paired arterial and mixed venous oxygen contents.",
      },
    ],
    editorial: revisedFormula(
      "Linked the Fick relationship and clarified the required measurements. Qualified review is pending.",
      { on: calculatorSourceCheck },
    ),
  },
  {
    slug: "static-compliance",
    title: "Static compliance",
    formula: "Cstat = VT ÷ (Pplat − total PEEP).",
    unit: "mL/cm H2O",
    inputs: [
      { name: "tidalVolumeMl", label: "Tidal volume", unit: "mL" },
      { name: "plateau", label: "Plateau pressure", unit: "cm H2O" },
      { name: "peep", label: "Total PEEP", unit: "cm H2O" },
    ],
    limitations: [
      "Estimates respiratory-system compliance, including lung and chest wall, rather than isolated lung compliance.",
      "The pressure difference uses the measured plateau at zero flow at the end of inspiration and measured total PEEP at zero flow at the end of expiration. The estimate assumes a passive respiratory system and reliable tidal-volume measurement.",
      "Total PEEP includes intrinsic PEEP. Patient effort, leaks or an invalid pressure measurement can make the estimate unreliable.",
    ],
    example: "500 mL, plateau 25, PEEP 5: 25 mL/cm H2O.",
    references: [
      gertlerMechanics,
      {
        title:
          "Parameters for simulation of adult subjects during mechanical ventilation",
        source: "Arnal JM et al. Respiratory Care",
        url: "https://doi.org/10.4187/respcare.05775",
        published: "2018",
        accessed: calculatorSourceCheck,
        note: "The methods divide tidal volume by plateau pressure minus total PEEP, using end-inspiratory and end-expiratory occlusion in passive subjects.",
      },
    ],
    editorial: revisedFormula(
      "Linked primary evidence for measured total PEEP and zero-flow pressures. Qualified review is pending.",
      {
        on: calculatorSourceCheck,
        previous: revisedFormula(
          "Clarified total PEEP, respiratory-system compliance and measurement assumptions. Clinical review remains required.",
        ),
      },
    ),
  },
  {
    slug: "dynamic-compliance",
    title: "Dynamic compliance",
    formula: "Cdyn = VT ÷ (PIP − total PEEP).",
    unit: "mL/cm H2O",
    inputs: [
      { name: "tidalVolumeMl", label: "Tidal volume", unit: "mL" },
      { name: "pip", label: "Peak pressure", unit: "cm H2O" },
      { name: "peep", label: "Total PEEP", unit: "cm H2O" },
    ],
    limitations: [
      "This simplified peak-pressure estimate includes flow-related resistance as well as elastic pressure. It describes the combined respiratory system in the measured breath.",
      "Use measured total PEEP as the baseline pressure. Patient effort, leaks and differences in inspiratory flow can change the result. Other methods also use the term dynamic compliance and may give different values.",
    ],
    example: "500 mL, peak 35, PEEP 5: 16.7 mL/cm H2O.",
    references: [
      gertlerMechanics,
      {
        title:
          "Low intraoperative tidal volume ventilation with minimal PEEP is associated with increased mortality",
        source: "Levin MA et al. British Journal of Anaesthesia",
        url: "https://doi.org/10.1093/bja/aeu054",
        published: "2014",
        accessed: calculatorSourceCheck,
        note: "The methods illustrate the simplified peak-pressure convention. LungLearn uses total PEEP as the baseline and does not apply the study's clinical findings.",
      },
    ],
    editorial: revisedFormula(
      "Identified the peak-pressure convention and its method-specific limitations. Qualified review is pending.",
      {
        on: calculatorSourceCheck,
        previous: revisedFormula(
          "Clarified resistance, respiratory-system and total-PEEP assumptions. Clinical review remains required.",
        ),
      },
    ),
  },
  {
    slug: "airway-resistance",
    title: "Airway resistance",
    formula: "Raw = (PIP − Pplat) ÷ flow, with flow in L/s.",
    unit: "cm H2O/L/s",
    inputs: [
      { name: "pip", label: "Peak pressure", unit: "cm H2O" },
      { name: "plateau", label: "Plateau pressure", unit: "cm H2O" },
      { name: "flowLpm", label: "Flow", unit: "L/min" },
    ],
    limitations: [
      "Assumes constant inspiratory flow, a passive respiratory system, and a valid plateau pressure measured during an inspiratory pause.",
      "With pressure measured at the airway opening, the estimate includes resistance from the artificial airway and does not isolate the patient's airways.",
    ],
    example: "Peak 30, plateau 20, flow 60 L/min: 10 ÷ 1 = 10 cm H2O/L/s.",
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
    formula: "RSBI = respiratory rate ÷ tidal volume in liters.",
    unit: "breaths/min/L",
    inputs: [
      { name: "rate", label: "Rate", unit: "/min" },
      { name: "tidalVolumeMl", label: "Tidal volume", unit: "mL" },
    ],
    limitations: [
      "The original index has historical value, but a cutoff alone does not determine readiness for a breathing trial, liberation or extubation.",
      "The 2024 AARC adult guideline suggests that RSBI is not needed to determine readiness for a spontaneous breathing trial (conditional recommendation, moderate certainty).",
    ],
    example: "Rate 30 and tidal volume 300 mL: 100.",
    references: [yang, spontaneousBreathingTrials],
    editorial: revisedFormula(
      "Corrected machine-precision ties at the historical 105 landmark. Qualified review is pending.",
      {
        on: calculatorSourceCheck,
        previous: revisedFormula(
          "Added the 2024 adult AARC guideline and distinguished breathing-trial readiness from extubation. Clinical review remains required.",
        ),
      },
    ),
  },
  {
    slug: "anion-gap",
    title: "Anion gap",
    formula: "Na − (Cl + HCO3). Potassium is not included.",
    unit: "mEq/L",
    inputs: [
      { name: "sodium", label: "Sodium", unit: "mEq/L" },
      { name: "chloride", label: "Chloride", unit: "mEq/L" },
      { name: "bicarbonate", label: "Bicarbonate", unit: "mEq/L" },
    ],
    limitations: [
      "The result is an unadjusted gap without potassium. Low serum albumin can lower the gap and obscure an increase in unmeasured anions.",
      "Interpret the gap using the laboratory's reference interval for this convention and the specimen's clinical context.",
    ],
    example: "140 − (104 + 24) = 12.",
    references: [
      {
        title: "Anion gap and hypoalbuminemia",
        source: "Figge J et al. Critical Care Medicine",
        url: "https://pubmed.ncbi.nlm.nih.gov/9824071/",
        published: "1998",
        accessed: calculatorSourceCheck,
      },
      {
        title: "Acid-Base Disorders",
        source: "Merck Manual Professional Edition",
        url: "https://www.merckmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/acid-base-disorders",
        accessed: calculatorSourceCheck,
      },
    ],
    editorial: revisedFormula(
      "Added evidence for interpreting an unadjusted gap without potassium. Qualified review is pending.",
      { on: calculatorSourceCheck },
    ),
  },
  {
    slug: "winters-formula",
    title: "Winter's formula",
    formula:
      "Expected PaCO2 = 1.5 × HCO3 + 8. The expected range extends 2 mm Hg to either side.",
    unit: "mm Hg",
    inputs: [{ name: "bicarbonate", label: "Bicarbonate", unit: "mEq/L" }],
    limitations: [
      "This approximate compensation range applies after identifying primary metabolic acidosis. A bicarbonate value alone cannot establish the primary disorder.",
      "The range describes an expected respiratory response in a simple disorder. It does not prescribe an arterial CO2 target.",
    ],
    example: "Bicarbonate 12: expected PaCO2 26, band 24 to 28.",
    references: [
      {
        title:
          "Primary Changes and Compensations in Simple Acid-Base Disorders",
        source: "Merck Manual Professional Edition",
        url: "https://www.merckmanuals.com/professional/multimedia/table/primary-changes-and-compensations-in-simple-acid-base-disorders",
        accessed: calculatorSourceCheck,
        note: "Lists the rounded teaching equation and its approximate range for metabolic acidosis.",
      },
      {
        title:
          "Quantitative displacement of acid-base equilibrium in metabolic acidosis",
        source:
          "Albert MS, Dell RB and Winters RW. Annals of Internal Medicine",
        url: "https://doi.org/10.7326/0003-4819-66-2-312",
        published: "1967",
        accessed: calculatorSourceCheck,
        note: "Original study citation. The calculator follows the later rounded teaching convention above.",
      },
    ],
    editorial: revisedFormula(
      "Linked the historical study and the current rounded teaching formula. Qualified review is pending.",
      { on: calculatorSourceCheck },
    ),
  },
  {
    slug: "acid-base",
    title: "Acid-base compensation check",
    formula:
      "Consistency: pH ≈ 6.1 + log10[HCO3 ÷ (0.03 × PaCO2)]. Pattern-specific compensation estimates follow only after this check.",
    unit: "interpretation",
    inputs: [
      { name: "pH", label: "pH", unit: "" },
      { name: "paCO2", label: "PaCO2", unit: "mm Hg" },
      { name: "bicarbonate", label: "Bicarbonate", unit: "mEq/L" },
      { name: "bicarbonateSource", label: "Bicarbonate source", unit: "" },
    ],
    limitations: [
      "Adult arterial teaching intervals only; no treatment is produced.",
      "A pH discrepancy above 0.03 pauses classification. This educational tolerance is not a validated diagnostic threshold.",
      "Pattern and compensation estimates require bicarbonate from the same arterial blood gas as pH and PaCO2. Chemistry total CO2 is a separate measurement.",
    ],
    example:
      "Same arterial sample: pH 7.26, PaCO2 60, bicarbonate 26. The values fit a respiratory acidosis pattern.",
    references: abgReferences,
    editorial: {
      ...formulaEditorial,
      version: 5,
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
          on: "2026-12-02",
          note: "Use unrounded Winter's compensation limits for the comparison and explain display rounding. Human review remains required.",
        },
        {
          on: "2026-12-03",
          note: "Require same-sample arterial bicarbonate for classification and compensation. Preserve arithmetic while flagging an unconfirmed source and clarify indeterminate pH results. Human review remains required.",
        },
      ],
    },
  },
  {
    slug: "oxygenation-index",
    title: "Oxygenation index",
    formula: "OI = (mean airway pressure × FiO2 as a percent) ÷ PaO2.",
    unit: "index",
    inputs: [
      { name: "map", label: "Mean airway pressure", unit: "cm H2O" },
      { name: "fiO2", label: "FiO2", unit: "fraction" },
      { name: "paO2", label: "PaO2", unit: "mm Hg" },
    ],
    limitations: [
      "Used most often in neonatal and pediatric teaching. An index is not a referral criterion by itself.",
    ],
    example: "MAP 15, FiO2 0.60, PaO2 60: 15 × 60 ÷ 60 = 15.",
    references: [
      {
        title:
          "Executive Summary of the Second International Guidelines for the Diagnosis and Management of Pediatric Acute Respiratory Distress Syndrome (PALICC-2)",
        source: "Pediatric Critical Care Medicine",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9848214/",
        published: "2023",
        accessed: "2026-12-02",
      },
    ],
    editorial: revisedFormula(
      "Linked the pediatric consensus guidance for the oxygenation index. Clinical review remains required.",
    ),
  },
  {
    slug: "mean-airway-pressure",
    title: "Approximate mean airway pressure",
    formula: "PEEP + (PIP − PEEP) × inspiratory fraction of the cycle.",
    unit: "cm H2O",
    inputs: [
      { name: "peep", label: "PEEP", unit: "cm H2O" },
      { name: "pip", label: "Peak pressure", unit: "cm H2O" },
      {
        name: "fraction",
        label: "Inspiratory fraction of the cycle",
        unit: "fraction",
        example: "0.33",
      },
    ],
    limitations: [
      "This teaching estimate treats pressure as a square waveform at peak pressure during inspiration and at PEEP during expiration. The actual mean is the area under the pressure waveform divided by the cycle duration.",
    ],
    example: "PEEP 5, peak 25, inspiratory fraction 0.33: about 11.6 cm H2O.",
    references: [hessMechanics],
    editorial: revisedFormula(
      "Clarified the square-wave assumption and linked the waveform-specific reference. Qualified review is pending.",
      { on: calculatorSourceCheck },
    ),
  },
  {
    slug: "cylinder-duration",
    title: "Cylinder duration estimate",
    formula:
      "Estimated minutes = (gauge pressure − reserve pressure) × cylinder factor ÷ flow. The oxygen cylinder factors used here are 0.28 L/psi for size E and 3.14 L/psi for size H.",
    unit: "minutes",
    inputs: [
      { name: "psi", label: "Gauge pressure", unit: "psi", example: "2000" },
      {
        name: "reservePsi",
        label: "Reserve pressure",
        unit: "psi",
        example: "200",
      },
      {
        name: "flow",
        label: "Continuous oxygen flow",
        unit: "L/min",
        example: "2",
      },
      { name: "cylinder", label: "Cylinder", unit: "E or H" },
    ],
    limitations: [
      "For a depletion example, enter a zero reserve. For any entered reserve, the result estimates time to that pressure. Use the cylinder's specifications and local policy for transport planning.",
      "Conventional factors may not match a specific cylinder. Verify its specifications and consider regulator behavior, actual flow, cylinder conditions and local reserve policy.",
    ],
    example:
      "E cylinder, 2,000 psi with a 200 psi reserve at 2 L/min: approximately 252 minutes.",
    references: [
      {
        title: "Storage and Delivery of Medical Gases",
        source:
          "Egan’s Fundamentals of Respiratory Care, reproduced by Clinical Gate",
        url: "https://clinicalgate.com/2015/06/01/storage-and-delivery-of-medical-gases/",
        accessed: "2026-12-02",
      },
    ],
    editorial: revisedFormula(
      "Added explicit reserve pressure and clarified the estimate's operational limitations. Clinical review remains required.",
    ),
  },
  {
    slug: "time-constant",
    title: "Time constant",
    formula: "Resistance (cm H2O/L/s) × compliance (L/cm H2O).",
    unit: "seconds",
    inputs: [
      { name: "resistance", label: "Resistance", unit: "cm H2O/L/s" },
      { name: "complianceMl", label: "Compliance", unit: "mL/cm H2O" },
    ],
    limitations: [
      "Uses a passive single compartment with constant resistance and compliance. Lung regions can have different time constants.",
    ],
    example: "Resistance 10 and compliance 50 mL/cm H2O: 0.5 s.",
    references: [hessMechanics],
    editorial: revisedFormula(
      "Linked the respiratory mechanics source and stated the model assumptions. Qualified review is pending.",
      { on: calculatorSourceCheck },
    ),
  },
  {
    slug: "corrected-minute-ventilation",
    title: "Corrected minute ventilation",
    formula: "VE × PaCO2 ÷ 40.",
    unit: "L/min",
    inputs: [
      { name: "minuteVentilation", label: "Minute ventilation", unit: "L/min" },
      { name: "paCO2", label: "PaCO2", unit: "mm Hg" },
    ],
    limitations: [
      "This educational normalization assumes carbon dioxide production and the relationship between total and alveolar ventilation remain unchanged. Those assumptions may not hold.",
      "It normalizes to a PaCO2 of 40 mm Hg; the result is not a prescribed minute ventilation or a patient-specific prediction.",
    ],
    example: "10 L/min at PaCO2 60 is 15 L/min when normalized.",
    references: [
      alveolarEquation,
      {
        title:
          "Mechanical power normalisation methods to predict ICU mortality: a retrospective cohort study",
        source: "Khorasanee R et al. Annals of Intensive Care",
        url: "https://doi.org/10.1186/s13613-025-01562-9",
        published: "2025",
        accessed: calculatorSourceCheck,
        note: "The methods define corrected minute ventilation using the 40 mm Hg reference. The study used it for normalization.",
      },
    ],
    editorial: revisedFormula(
      "Linked the example normalization and the physiological derivation. Qualified review is pending.",
      {
        on: calculatorSourceCheck,
        previous: revisedFormula(
          "Added assumptions of the inverse ventilation–PaCO2 relationship and clarified that this is not a prescription. Clinical review remains required.",
        ),
      },
    ),
  },
  {
    slug: "dead-space",
    title: "Physiologic dead-space fraction",
    formula: "VD/VT = (PaCO2 − PECO2) ÷ PaCO2.",
    unit: "fraction",
    inputs: [
      { name: "paCO2", label: "PaCO2", unit: "mm Hg" },
      { name: "peCO2", label: "Mixed expired PCO2", unit: "mm Hg" },
    ],
    limitations: [
      "Enghoff modification, using arterial rather than ideal alveolar PCO2.",
      "End-tidal PCO2 is not mixed expired PCO2.",
      "Unlike Bohr's original formulation, the Enghoff estimate is also affected by shunt and other ventilation-perfusion mismatch; it does not isolate anatomic or alveolar dead space.",
    ],
    example: "PaCO2 40 and mixed expired 20: 0.50.",
    references: [
      {
        title:
          "Monitoring Expired CO2 Kinetics to Individualize Lung-Protective Ventilation in Patients With the Acute Respiratory Distress Syndrome",
        source: "Frontiers in Physiology",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8724128/",
        published: "2021",
        accessed: "2026-12-02",
      },
    ],
    editorial: revisedFormula(
      "Explained how the Enghoff estimate differs from Bohr dead space. Clinical review remains required.",
    ),
  },
  {
    slug: "mean-arterial-pressure",
    title: "Mean arterial pressure",
    formula: "DBP + (SBP − DBP) ÷ 3.",
    unit: "mm Hg",
    inputs: [
      { name: "systolic", label: "Systolic", unit: "mm Hg" },
      { name: "diastolic", label: "Diastolic", unit: "mm Hg" },
    ],
    limitations: [
      "This approximation assigns one-third of pulse pressure to the mean. Actual mean arterial pressure depends on the shape and timing of the pressure waveform across the heartbeat.",
    ],
    example: "Systolic 120 and diastolic 80 gives about 93.33 mm Hg.",
    references: [
      {
        title:
          "Mean arterial pressure estimated by brachial pulse wave analysis and comparison with currently used algorithms",
        source: "Grillo A et al. Journal of Hypertension",
        url: "https://pubmed.ncbi.nlm.nih.gov/32694334/",
        published: "2020",
        accessed: calculatorSourceCheck,
        note: "Compared the one-third approximation with waveform-derived mean pressures.",
      },
    ],
    editorial: revisedFormula(
      "Clarified the approximation and linked a comparison with waveform-derived values. Qualified review is pending.",
      { on: calculatorSourceCheck },
    ),
  },
  {
    slug: "svr",
    title: "Systemic vascular resistance",
    formula: "(MAP − CVP) ÷ cardiac output × 80.",
    unit: "dyn·s·cm−5",
    inputs: [
      { name: "map", label: "MAP", unit: "mm Hg" },
      { name: "cvp", label: "CVP", unit: "mm Hg" },
      { name: "cardiacOutput", label: "Cardiac output", unit: "L/min" },
    ],
    limitations: [
      "The factor 80 converts Wood units to dyn·s·cm−5. The estimate depends on the quality and timing of the pressure and cardiac-output measurements.",
    ],
    example: "MAP 80, CVP 8, output 5: 1,152.",
    references: [openstax],
    editorial: revisedFormula(
      "Clarified dependence on measured inputs. Clinical review remains required.",
    ),
  },
  {
    slug: "pvr",
    title: "Pulmonary vascular resistance",
    formula: "(mean PAP − PAWP) ÷ cardiac output × 80.",
    unit: "dyn·s·cm−5",
    inputs: [
      { name: "mpap", label: "Mean PAP", unit: "mm Hg" },
      { name: "pawp", label: "Wedge pressure", unit: "mm Hg" },
      { name: "cardiacOutput", label: "Cardiac output", unit: "L/min" },
    ],
    limitations: [
      "This calculation uses right-heart catheterization measurements. The pressure gradient divided by cardiac output gives Wood units. Multiplying by 80 converts the result to dyn·s·cm−5.",
    ],
    example: "Mean PAP 30, wedge 10, output 5: 320.",
    references: [
      {
        title:
          "2022 ESC/ERS Guidelines for the diagnosis and treatment of pulmonary hypertension",
        source: "European Respiratory Journal",
        url: "https://doi.org/10.1183/13993003.00879-2022",
        published: "2023",
        accessed: "2026-12-02",
      },
      {
        title: "Calculation of Pulmonary and Systemic Vascular Resistance",
        source: "OpenAnesthesia",
        url: "https://www.openanesthesia.org/keywords/calculation-of-pulmonary-and-systemic-vascular-resistance/",
        accessed: "2026-12-02",
      },
    ],
    editorial: revisedFormula(
      "Linked the catheter-based equation and clarified the conversion from Wood units. Clinical review remains required.",
    ),
  },
  {
    slug: "stroke-volume",
    title: "Stroke volume",
    formula: "Cardiac output ÷ heart rate × 1000.",
    unit: "mL",
    inputs: [
      { name: "cardiacOutput", label: "Cardiac output", unit: "L/min" },
      { name: "heartRate", label: "Heart rate", unit: "/min" },
    ],
    limitations: ["An average over a minute, not the next beat."],
    example: "Output 5 L/min at 80 beats/min: 62.5 mL.",
    references: [openstax],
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
    title: "Ventilator modes, as ideas",
    description:
      "What volume-targeted, pressure-targeted, and spontaneous breaths are trying to do.",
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
    description:
      "Pressure, flow, and volume, and the two questions worth asking first.",
    editorial: clinical,
    references: [openstax],
    blocks: [
      {
        type: "p",
        text: "Ask what is controlled and what is variable. In a constant-flow volume breath, flow is a square and pressure rises. In a pressure breath, pressure is the square and flow decelerates as the lung fills. Volume is the area under the flow curve in either case.",
      },
      {
        type: "p",
        text: "Then ask whether flow returned to zero before the next breath. If expiratory flow is still going when inspiration starts, gas is trapped. A scoop or a beak on a pressure-volume loop is a teaching picture of overdistension, and it is easier to misread than the textbooks admit. When the picture and the person disagree, look at the person and the circuit.",
      },
    ],
  },
  {
    slug: "oxygen-devices",
    title: "Oxygen devices compared",
    description:
      "A comparison of what each device can and cannot promise about FiO2.",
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
    title: "Teaching intervals, not a laboratory handbook",
    description:
      "The adult intervals this site uses, and the reasons not to tattoo them on a protocol.",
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
