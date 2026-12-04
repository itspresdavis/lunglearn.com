import type { EditorialRecord, Reference } from "@/lib/editorial";
import { isPubliclyReadable } from "@/lib/editorial";

const editorial: EditorialRecord = {
  status: "clinical_review_required",
  version: 1,
  contentClass: "clinical_education",
  author: "Lung Learn editorial desk",
  reviewer: null,
  reviewedOn: null,
  publishedOn: null,
  corrections: [],
};

const nbrc: Reference = {
  title: "Respiratory Therapy Examination",
  source: "National Board for Respiratory Care",
  url: "https://www.nbrc.org/rt/",
  accessed: "2026-11-23",
  note: "Cited for the public description of the examination. These questions are not NBRC items.",
};

export type Question = {
  id: string;
  stem: string;
  choices: string[];
  answer: number;
  explanation: string;
  whyWrong: string[];
  topic: string;
  difficulty: "basic" | "intermediate" | "advanced";
  access: "free" | "premium";
  references: Reference[];
  editorial: EditorialRecord;
};

function revisedQuestion(note: string): EditorialRecord {
  return {
    ...editorial,
    version: 2,
    corrections: [{ on: "2026-12-04", note }],
  };
}

const airwayAnatomy: Reference = {
  title: "Anatomy, Airway",
  source: "StatPearls, hosted by the National Library of Medicine",
  url: "https://www.ncbi.nlm.nih.gov/books/NBK459258/",
  accessed: "2026-12-04",
};

const acidBaseCompensation: Reference = {
  title: "Primary Changes and Compensations in Simple Acid-Base Disorders",
  source: "Merck Manual Professional Edition",
  url: "https://www.merckmanuals.com/professional/multimedia/table/primary-changes-and-compensations-in-simple-acid-base-disorders",
  accessed: "2026-12-04",
};

const ventilatorPressures: Reference = {
  title:
    "Go with the flow—clinical importance of flow curves during mechanical ventilation",
  source: "Hamahata, Sato and Daoud, Canadian Journal of Respiratory Therapy",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7427988/",
  published: "2020",
  accessed: "2026-12-04",
  note: "Describes the equation of motion and the contribution of intrinsic PEEP.",
};

const pulmonaryCirculation: Reference = {
  title: "Circulatory Pathways: Pulmonary Circulation",
  source: "OpenStax, Anatomy and Physiology 2e, section 20.5",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways",
  accessed: "2026-12-01",
};

const cardiacOutput: Reference = {
  title: "Cardiac Physiology: Resting Cardiac Output",
  source: "OpenStax, Anatomy and Physiology 2e, section 19.4",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology",
  accessed: "2026-12-01",
};

const oxygenDelivery: Reference = {
  title:
    "Impact of red blood cell transfusion on global and regional measures of oxygenation",
  source: "Roberson and Bennett-Guerrero, Mount Sinai Journal of Medicine",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3261580/",
  published: "2012",
  accessed: "2026-12-01",
  note: "The paper describes oxygen delivery as cardiac output multiplied by arterial oxygen content, with a unit-conversion factor of 10.",
};

const oxygenTransport: Reference = {
  title: "22.5 Transport of Gases",
  source: "OpenStax, Anatomy and Physiology 2e",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases",
  accessed: "2026-12-04",
};

const pulmonaryResistance: Reference = {
  title:
    "2022 ESC/ERS Guidelines for the diagnosis and treatment of pulmonary hypertension",
  source: "European Society of Cardiology and European Respiratory Society",
  url: "https://www.ishlt.org/docs/default-source/standards-guidelines/2022_endorsement_esc_ers_phguidelines.pdf",
  published: "2022",
  accessed: "2026-12-01",
  note: "Table 11 defines pulmonary vascular resistance from mean pulmonary arterial pressure, wedge pressure and cardiac output.",
};

const breathingMechanics: Reference = {
  title: "The Process of Breathing",
  source: "OpenStax, Anatomy and Physiology 2e, section 22.3",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing",
  accessed: "2026-12-02",
};

const respiratoryMechanics: Reference = {
  title:
    "A novel method to calculate compliance and airway resistance in ventilated patients",
  source: "Gutierrez, Intensive Care Medicine Experimental",
  url: "https://pubmed.ncbi.nlm.nih.gov/36581716/",
  published: "2022",
  accessed: "2026-12-02",
  note: "Describes respiratory-system compliance and resistance measurements under stated conditions.",
};

export const questions: Question[] = [
  {
    id: "q1",
    stem: "During a quiet breath in, which pressure change causes air to flow toward the alveoli?",
    choices: [
      "Alveolar pressure rises above atmospheric pressure.",
      "Alveolar pressure falls slightly below atmospheric pressure.",
      "Pleural pressure becomes positive and pushes air in.",
      "Atmospheric pressure falls.",
    ],
    answer: 1,
    explanation:
      "Diaphragm descent increases thoracic volume. Alveolar pressure falls a little below atmospheric pressure, and air flows in.",
    whyWrong: [
      "A rise in alveolar pressure would push air out.",
      "Pleural pressure becomes more negative in ordinary inspiration, not positive.",
      "In this example atmospheric pressure remains steady. Alveolar pressure falls below it.",
    ],
    topic: "Mechanics",
    difficulty: "basic",
    access: "free",
    references: [breathingMechanics],
    editorial,
  },
  {
    id: "q2",
    stem: "In usual adult anatomy, what distinguishes the right main bronchus from the left?",
    choices: [
      "It is narrower and more horizontal.",
      "It is shorter, wider, and more vertical.",
      "It is wider but longer and more horizontal.",
      "It leaves the trachea at the same angle and has the same width.",
    ],
    answer: 1,
    explanation:
      "The right main bronchus takes a more direct path from the trachea. An aspirated object is more likely to enter the right bronchial tree.",
    whyWrong: [
      "The right main bronchus is wider and more vertical. This choice describes features of the left side.",
      "The right main bronchus is wider, shorter and more vertical.",
      "The right main bronchus is wider and branches at a more vertical angle.",
    ],
    topic: "Airway",
    difficulty: "basic",
    access: "free",
    references: [airwayAnatomy],
    editorial: revisedQuestion(
      "Separated overlapping choices and linked the section on tracheal branching.",
    ),
  },
  {
    id: "q3",
    stem: "Predicted body weight in the ARDS Network tidal-volume trial is calculated from which inputs?",
    choices: [
      "Actual body weight only",
      "Height and sex",
      "Ideal body weight from a visual estimate",
      "Body mass index",
    ],
    answer: 1,
    explanation:
      "The trial estimated predicted body weight from height in centimeters and sex, then used that weight to scale tidal volume.",
    whyWrong: [
      "Actual weight is the quantity the trial avoided as the denominator.",
      "A visual estimate is not the equation.",
      "BMI is not an input.",
    ],
    topic: "Ventilation",
    difficulty: "intermediate",
    access: "free",
    references: [
      {
        title:
          "Ventilation with lower tidal volumes for acute lung injury and ARDS",
        source:
          "Acute Respiratory Distress Syndrome Network. New England Journal of Medicine",
        url: "https://doi.org/10.1056/NEJM200005043421801",
        published: "2000",
      },
    ],
    editorial,
  },
  {
    id: "q4",
    stem: "For a passive ventilated breath with valid zero-flow measurements, which pressure difference goes in the denominator for static respiratory-system compliance?",
    choices: [
      "Peak inspiratory pressure minus total PEEP",
      "Plateau pressure minus total PEEP",
      "Peak minus plateau",
      "Mean airway pressure minus total PEEP",
    ],
    answer: 1,
    explanation:
      "Divide tidal volume by plateau pressure minus total PEEP. Total PEEP includes both applied and intrinsic PEEP. The two pressures are measured at zero flow to estimate the pressure change associated with the delivered volume.",
    whyWrong: [
      "Peak pressure includes the pressure needed to move gas while it flows. The static measurement uses plateau pressure.",
      "Peak minus plateau is used to estimate inspiratory resistance when flow is known under the measurement assumptions.",
      "Mean airway pressure averages the breath cycle. Static compliance uses end-inspiratory plateau pressure.",
    ],
    topic: "Mechanics",
    difficulty: "intermediate",
    access: "free",
    references: [ventilatorPressures, respiratoryMechanics],
    editorial: revisedQuestion(
      "Specified total PEEP and passive, zero-flow measurement conditions.",
    ),
  },
  {
    id: "q5",
    stem: "Two fictional samples have the same arterial oxygen saturation (98%) and PaO₂ (100 mm Hg). Hemoglobin is 7 g/dL in sample A and 15 g/dL in sample B. How does arterial oxygen content compare?",
    choices: [
      "Both samples have the same oxygen content because their saturation is the same.",
      "Sample A has lower oxygen content because it has less hemoglobin.",
      "Sample A has higher oxygen content because it has more dissolved oxygen.",
      "Oxygen content cannot differ when the PaO₂ is the same.",
    ],
    answer: 1,
    explanation:
      "At the same saturation, the sample with less hemoglobin has fewer binding sites carrying oxygen. The dissolved oxygen is the same in both samples because their PaO₂ is the same.",
    whyWrong: [
      "Saturation describes the proportion of hemoglobin binding sites occupied. The samples have different amounts of hemoglobin.",
      "Both samples have the same PaO₂, so their dissolved oxygen contributions are equal.",
      "PaO₂ describes dissolved oxygen tension. Total arterial oxygen content also includes oxygen carried by hemoglobin.",
    ],
    topic: "Oxygenation",
    difficulty: "intermediate",
    access: "free",
    references: [oxygenTransport, oxygenDelivery],
    editorial: revisedQuestion(
      "Controlled PaO₂ and saturation so only hemoglobin explains the difference in oxygen content.",
    ),
  },
  {
    id: "q6",
    stem: "An ABG shows pH 7.26, PaCO₂ 60 mm Hg and HCO₃⁻ 26 mEq/L. Which primary acid–base disorder and compensation pattern best fit these values?",
    choices: [
      "Metabolic acidosis with respiratory compensation",
      "Respiratory acidosis with an acute compensation pattern",
      "Respiratory acidosis with a chronic compensation pattern",
      "Metabolic alkalosis with respiratory compensation",
    ],
    answer: 1,
    explanation:
      "The pH shows acidemia and the elevated PaCO₂ points to respiratory acidosis. PaCO₂ is 20 mm Hg above a baseline of 40. An acute rise of about 1–2 mEq/L in bicarbonate per 10 mm Hg gives an expected HCO₃⁻ of about 26–28 mEq/L from a baseline of 24. The values fit an acute pattern. The patient’s history is needed to establish the actual timing.",
    whyWrong: [
      "A primary metabolic acidosis lowers bicarbonate. Its respiratory compensation lowers PaCO₂.",
      "For a 20 mm Hg rise in PaCO₂, the chronic rule predicts bicarbonate around 30–32 mEq/L from a baseline of 24.",
      "A primary metabolic alkalosis raises pH. The measured pH here is acidemic.",
    ],
    topic: "Blood gas",
    difficulty: "intermediate",
    access: "free",
    references: [acidBaseCompensation],
    editorial: revisedQuestion(
      "Aligned the rounded pH with the given carbon dioxide and bicarbonate values and clarified the expected acute compensation range.",
    ),
  },
  {
    id: "q7",
    stem: "Through December 31, 2026, how is the CRT credential earned according to the NBRC's public description?",
    choices: [
      "By the lower cut score on the Therapist Multiple-Choice Examination.",
      "Only by passing the Clinical Simulation Examination.",
      "By graduating from any college program, without an examination.",
      "By the high cut score on the 185-item examination that begins in January 2027.",
    ],
    answer: 0,
    explanation:
      "NBRC states that the lower TMC cut score earns the CRT credential. The higher cut score also earns the CRT and can open the Clinical Simulation Examination for eligible candidates.",
    whyWrong: [
      "The simulation examination is part of the RRT path in that era, not the CRT path.",
      "Graduation alone does not confer the credential.",
      "The 185-item examination is the later design, and its high cut score is described as earning the RRT.",
    ],
    topic: "Credential",
    difficulty: "basic",
    access: "free",
    references: [
      nbrc,
      {
        title: "Certified Respiratory Therapist",
        source: "National Board for Respiratory Care",
        url: "https://www.nbrc.org/examinations/crt/",
        accessed: "2026-11-23",
      },
    ],
    editorial,
  },
  {
    id: "q8",
    stem: "The Respiratory Therapy Examination effective January 2027, as NBRC describes it, contains:",
    choices: [
      "160 items over three hours, with a separate clinical simulation for the RRT.",
      "185 multiple-choice items over four hours, of which 160 are scored.",
      "100 items, all scored, with no pretest items.",
      "Two separate examinations given on different days for the CRT and the RRT.",
    ],
    answer: 1,
    explanation:
      "NBRC describes 185 items, 160 scored and 25 pretest, over four hours, with two cut scores on that one examination.",
    whyWrong: [
      "That is the earlier TMC description.",
      "Pretest items are part of the described examination.",
      "The two credentials are two cut scores, not two examinations, in the 2027 description.",
    ],
    topic: "Credential",
    difficulty: "basic",
    access: "free",
    references: [nbrc],
    editorial,
  },
  {
    id: "q9",
    stem: "Compare two passive, volume-controlled breaths. Tidal volume and total PEEP are the same, and the ventilator delivers the same constant inspiratory flow. The gap between peak and plateau pressure is larger on the second breath. Which change best explains the larger gap?",
    choices: [
      "Lower respiratory-system compliance",
      "Higher resistance to inspiratory flow",
      "Higher total PEEP",
      "Lower cardiac output",
    ],
    answer: 1,
    explanation:
      "In this constant-flow example, a larger peak-to-plateau difference means more pressure was needed to move gas at the same flow. The finding points to higher inspiratory resistance. It does not locate the source of the resistance.",
    whyWrong: [
      "Lower compliance would raise the plateau at the same volume and total PEEP. It does not explain an isolated rise in the resistive pressure difference.",
      "The stem holds total PEEP constant. Both peak and plateau include the end-expiratory baseline pressure.",
      "The gap compares pressures during flow and at zero flow. It does not measure blood flow.",
    ],
    topic: "Ventilation",
    difficulty: "intermediate",
    access: "free",
    references: [respiratoryMechanics, ventilatorPressures],
    editorial: revisedQuestion(
      "Added a controlled comparison so the key follows from a change in resistance rather than a single pressure pair.",
    ),
  },
  {
    id: "q10",
    stem: "The rapid shallow breathing index divides which quantities?",
    choices: [
      "Tidal volume in liters by respiratory rate",
      "Respiratory rate by tidal volume in liters",
      "PaO2 by FiO2",
      "Minute ventilation by PaCO2",
    ],
    answer: 1,
    explanation:
      "Yang and Tobin described frequency divided by tidal volume in liters. A single value does not decide extubation.",
    whyWrong: [
      "This swaps the numerator and denominator. Respiratory rate goes on top.",
      "PaO₂ divided by FiO₂ is the P/F ratio, a measure of oxygenation.",
      "PaCO₂ is not used in the rapid shallow breathing index. The denominator is tidal volume in liters.",
    ],
    topic: "Ventilation",
    difficulty: "intermediate",
    access: "free",
    references: [
      {
        title:
          "A prospective study of indexes predicting the outcome of trials of weaning from mechanical ventilation",
        source: "Yang KL, Tobin MJ. New England Journal of Medicine",
        url: "https://doi.org/10.1056/NEJM199105233242101",
        published: "1991",
      },
      {
        title:
          "AARC Clinical Practice Guideline: Spontaneous Breathing Trials for Liberation From Adult Mechanical Ventilation",
        source: "American Association for Respiratory Care, Respiratory Care",
        url: "https://pubmed.ncbi.nlm.nih.gov/38443142/",
        published: "2024",
        accessed: "2026-12-04",
      },
    ],
    editorial,
  },
  {
    id: "q11",
    stem: "Which finding is the more concerning one during an asthma attack?",
    choices: [
      "A loud wheeze in a person who is still speaking in sentences.",
      "A silent chest in an exhausted person.",
      "A heart rate of 96 while albuterol is being given.",
      "A cough after the first nebulizer.",
    ],
    answer: 1,
    explanation:
      "Wheeze requires enough flow to make a sound. A silent chest with exhaustion can mean flow has nearly stopped.",
    whyWrong: [
      "A loud wheeze is not reassuring by itself, but it at least means air is moving.",
      "A single heart-rate value needs to be assessed alongside the person's other observations. In this comparison, an exhausted person with a silent chest is more concerning.",
      "Cough is common and not the warning in the list.",
    ],
    topic: "Obstructive disease",
    difficulty: "intermediate",
    access: "free",
    references: [
      {
        title: "2026 Summary Guide for Asthma Management and Prevention",
        source: "Global Initiative for Asthma",
        url: "https://ginasthma.org/wp-content/uploads/2026/07/GINA-Summary-Guide-2026-WEB-WMS.pdf#page=35",
        published: "2026-07",
        accessed: "2026-12-01",
        note: "Pages 35–36 discuss assessment and signs of a severe exacerbation in adults, adolescents and children aged 6–11 years.",
      },
    ],
    editorial: {
      ...editorial,
      version: 2,
      corrections: [
        {
          on: "2026-12-01",
          note: "Clarified the heart-rate distractor and linked the 2026 GINA summary guide.",
        },
      ],
    },
  },
  {
    id: "q12",
    stem: "Consider two separate chest radiographs. One shows a large unilateral pleural effusion with mass effect. The other shows volume loss from a completely obstructed main bronchus. In which direction would the mediastinum typically shift in each case?",
    choices: [
      "Toward the affected side in both cases.",
      "Away from the effusion and toward the side with volume loss.",
      "Neither shifts the mediastinum.",
      "Effusion shifts it toward the fluid. Collapse shifts it away.",
    ],
    answer: 1,
    explanation:
      "A large effusion can add volume on one side of the chest and push the mediastinum away. A collapsed lung loses volume on its side and can draw the mediastinum toward it. When fluid and volume loss occur together, the direction depends on their combined effects.",
    whyWrong: [
      "Loss of lung volume can cause a shift toward the affected side. An effusion with mass effect can shift the mediastinum away.",
      "Either finding can shift the mediastinum when the change in volume on one side is large enough.",
      "An effusion with mass effect adds volume. Obstructive atelectasis removes volume. This choice reverses those effects.",
    ],
    topic: "Imaging concepts",
    difficulty: "advanced",
    access: "free",
    references: [
      {
        title: "Diseases of the Chest Wall, Pleura, and Diaphragm",
        source:
          "Diseases of the Chest, Breast, Heart and Vessels 2019–2022, hosted by the National Library of Medicine",
        url: "https://www.ncbi.nlm.nih.gov/books/NBK553862/",
        published: "2019",
        accessed: "2026-12-04",
      },
      {
        title: "A Systematic Approach to Chest Radiographic Analysis",
        source:
          "Diseases of the Chest, Breast, Heart and Vessels 2019–2022, hosted by the National Library of Medicine",
        url: "https://www.ncbi.nlm.nih.gov/books/NBK553874/",
        published: "2019",
        accessed: "2026-12-04",
      },
    ],
    editorial: revisedQuestion(
      "Separated the two radiographs and distinguished mass effect from obstructive volume loss.",
    ),
  },
  {
    id: "q13",
    stem: "In the usual adult circulation, which sequence follows blood from the right ventricle through the lungs and back to the heart?",
    choices: [
      "Pulmonary trunk and arteries → lung capillaries → pulmonary veins → left atrium",
      "Pulmonary veins → lung capillaries → pulmonary arteries → left atrium",
      "Aorta → lung capillaries → venae cavae → left atrium",
      "Pulmonary trunk and arteries → lung capillaries → pulmonary veins → right atrium",
    ],
    answer: 0,
    explanation:
      "The right ventricle pumps blood into the pulmonary trunk and arteries. After exchange in lung capillaries, pulmonary veins carry it to the left atrium. Arteries and veins are named for their direction relative to the heart, not their oxygen content.",
    whyWrong: [
      "The vessel directions are reversed: pulmonary arteries lead away from the right ventricle, and pulmonary veins return blood to the heart.",
      "The aorta and venae cavae belong to the systemic pathway. The venae cavae return blood to the right atrium, not the left atrium.",
      "Pulmonary veins normally return blood from the lungs to the left atrium. The right atrium receives systemic venous return.",
    ],
    topic: "Cardiopulmonary circulation",
    difficulty: "basic",
    access: "free",
    references: [pulmonaryCirculation],
    editorial,
  },
  {
    id: "q14",
    stem: "Which statement best distinguishes the bronchial circulation from the pulmonary circulation?",
    choices: [
      "The bronchial arteries arise from the pulmonary trunk and return all blood to the right ventricle.",
      "Bronchial arteries supply lung tissues from the systemic circulation; pulmonary arteries carry blood to lung capillaries for gas exchange.",
      "The pulmonary arteries supply only the chest-wall muscles, while bronchial arteries carry all blood for gas exchange.",
      "The bronchial and pulmonary circulations are completely separate and never share venous drainage.",
    ],
    answer: 1,
    explanation:
      "The bronchial circulation supplies oxygenated systemic blood to lung tissue. The pulmonary circulation carries blood from the right ventricle to capillaries around alveoli for gas exchange. Some bronchial venous blood drains into pulmonary veins, so the pathways are not completely isolated.",
    whyWrong: [
      "Bronchial arteries are systemic vessels, typically arising from the aorta or its branches. They do not originate from the pulmonary trunk.",
      "Pulmonary arterial branches supply capillaries around the alveoli. The chest wall is supplied by systemic branches, including intercostal arteries.",
      "Some bronchial blood enters the pulmonary venous circulation. The two circulations have distinct functions but are not completely separate.",
    ],
    topic: "Cardiopulmonary circulation",
    difficulty: "intermediate",
    access: "free",
    references: [pulmonaryCirculation],
    editorial,
  },
  {
    id: "q15",
    stem: "In a fictional example, heart rate is 75 beats/min and stroke volume is 64 mL/beat. What is the cardiac output?",
    choices: ["4.8 L/min", "0.48 L/min", "48 L/min", "8.5 L/min"],
    answer: 0,
    explanation:
      "Cardiac output equals heart rate × stroke volume. Multiplying 75 by 64 gives 4,800 mL/min, or 4.8 L/min. This arithmetic alone does not determine whether an individual has adequate tissue perfusion.",
    whyWrong: [
      "The multiplication gives 4,800 mL/min. Converting milliliters to liters requires dividing by 1,000, not 10,000.",
      "The result is 4,800 mL/min. Dividing by 1,000 converts it to 4.8 L/min, not 48 L/min.",
      "The relationship is multiplication, not a ratio. Seventy-five beats/min multiplied by 64 mL/beat equals 4,800 mL/min.",
    ],
    topic: "Cardiopulmonary circulation",
    difficulty: "intermediate",
    access: "free",
    references: [cardiacOutput],
    editorial,
  },
  {
    id: "q16",
    stem: "A fictional example has arterial oxygen content of 20 mL O2/dL and cardiac output of 3 L/min. Using oxygen delivery = cardiac output × oxygen content × 10, what is the calculated oxygen delivery?",
    choices: [
      "60 mL O2/min",
      "600 mL O2/min",
      "1,000 mL O2/min",
      "6,000 mL O2/min",
    ],
    answer: 1,
    explanation:
      "Multiply 3 L/min × 20 mL O2/dL × 10 dL/L to obtain 600 mL O2/min. This describes calculated systemic delivery, not how much oxygen a particular tissue consumes or whether its oxygen needs are met.",
    whyWrong: [
      "This omits the factor of 10 needed to convert liters of blood to deciliters.",
      "At this oxygen content, 1,000 mL O2/min would correspond to a cardiac output of 5 L/min, not 3 L/min.",
      "The conversion is 10 dL per liter. Using 100 instead of 10 makes the result ten times too large.",
    ],
    topic: "Cardiopulmonary circulation",
    difficulty: "intermediate",
    access: "free",
    references: [oxygenDelivery],
    editorial,
  },
  {
    id: "q17",
    stem: "In a fictional hemodynamics exercise, mean pulmonary arterial pressure is 32 mm Hg, mean pulmonary arterial wedge pressure is 12 mm Hg, and cardiac output is 5 L/min. What is pulmonary vascular resistance in Wood units?",
    choices: [
      "6.4 Wood units",
      "8.8 Wood units",
      "4 Wood units",
      "0.25 Wood units",
    ],
    answer: 2,
    explanation:
      "Pulmonary vascular resistance is (mean pulmonary arterial pressure − mean wedge pressure) ÷ cardiac output: (32 − 12) ÷ 5 = 4 Wood units. This example teaches the calculation; a measurement requires clinical context and a reliable technique to interpret.",
    whyWrong: [
      "32 ÷ 5 = 6.4 omits the downstream wedge pressure. That calculation is total pulmonary resistance, not pulmonary vascular resistance.",
      "Adding the pressures gives 44 ÷ 5 = 8.8. The formula uses the difference between the mean pulmonary arterial and wedge pressures.",
      "0.25 is the reciprocal of 4. Divide the 20 mm Hg pressure difference by the 5 L/min flow, not the other way around.",
    ],
    topic: "Cardiopulmonary circulation",
    difficulty: "advanced",
    access: "free",
    references: [pulmonaryResistance],
    editorial,
  },
  {
    id: "q18",
    stem: "In a simplified quiet breath with an open airway, airflow has stopped at the end of inspiration. Which pressure relationship explains the absence of airflow?",
    choices: [
      "Alveolar pressure equals atmospheric pressure.",
      "Pleural pressure equals atmospheric pressure.",
      "Alveolar pressure is higher than atmospheric pressure.",
      "Alveolar pressure is lower than atmospheric pressure.",
    ],
    answer: 0,
    explanation:
      "With no airflow in this simplified open-airway example, there is no pressure difference driving flow between the atmosphere and alveoli. Equal airway and alveolar pressures do not mean that transpulmonary pressure is zero.",
    whyWrong: [
      "Airflow depends on the pressure difference between the atmosphere and alveoli. Pleural pressure can remain below alveolar pressure when flow stops.",
      "Alveolar pressure above atmospheric pressure would create an outward pressure gradient, rather than the stated no-flow condition.",
      "Alveolar pressure below atmospheric pressure would create an inward pressure gradient, rather than the stated no-flow condition.",
    ],
    topic: "Mechanics",
    difficulty: "basic",
    access: "free",
    references: [breathingMechanics],
    editorial,
  },
  {
    id: "q19",
    stem: "In a fictional passive, volume-controlled example, tidal volume is 400 mL, plateau pressure is 24 cm H2O, and total PEEP is 8 cm H2O. What is the estimated static respiratory-system compliance?",
    choices: ["25 mL/cm H2O", "16 mL/cm H2O", "50 mL/cm H2O", "67 mL/cm H2O"],
    answer: 0,
    explanation:
      "Static respiratory-system compliance is tidal volume divided by plateau pressure minus total PEEP. Here the pressure difference is 16 cm H2O, so 400 ÷ 16 = 25 mL/cm H2O. The estimate depends on valid measurements and includes both lung and chest-wall mechanics.",
    whyWrong: [
      "Sixteen is the pressure difference, not volume divided by pressure. Divide 400 mL by 16 cm H2O.",
      "Fifty results from dividing by PEEP alone. The relevant difference is plateau pressure minus total PEEP.",
      "This does not use the stated pressure difference. Plateau minus total PEEP is 24 − 8 = 16 cm H2O.",
    ],
    topic: "Mechanics",
    difficulty: "intermediate",
    access: "free",
    references: [respiratoryMechanics],
    editorial,
  },
  {
    id: "q20",
    stem: "In a fictional passive, constant-flow breath, peak pressure is 36 cm H2O, plateau pressure is 30 cm H2O, and inspiratory flow is 30 L/min. What is the estimated resistance in cm H2O/(L/s)?",
    choices: ["3", "6", "12", "180"],
    answer: 2,
    explanation:
      "The pressure difference is 6 cm H2O. Convert 30 L/min to 0.5 L/s, then divide 6 by 0.5 to obtain 12 cm H2O/(L/s). When pressure is measured at the airway opening, the estimate also includes the artificial airway's contribution.",
    whyWrong: [
      "Multiplying 6 by 0.5 gives 3, but resistance is pressure difference divided by flow.",
      "Six is the pressure difference alone. Dividing it by 0.5 L/s gives 12 cm H2O/(L/s).",
      "The flow must be converted from liters per minute to liters per second before calculating this unit; multiplying 6 by 30 does not give resistance.",
    ],
    topic: "Mechanics",
    difficulty: "intermediate",
    access: "free",
    references: [respiratoryMechanics],
    editorial,
  },
];

export const practiceForms = [
  {
    id: "short-form-free",
    title: "8-item public practice form",
    access: "free" as const,
    minutes: 12,
    questionIds: ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8"],
    note: "Eight original questions on respiratory care and credentialing, with explanations and sources.",
  },
  {
    id: "short-form-premium",
    title: "12-item practice form",
    access: "free" as const,
    minutes: 18,
    questionIds: [
      "q1",
      "q2",
      "q3",
      "q4",
      "q5",
      "q6",
      "q7",
      "q8",
      "q9",
      "q10",
      "q11",
      "q12",
    ],
    note: "Twelve original questions, including ventilation, asthma and chest radiograph concepts.",
  },
];

export function getQuestion(id: string) {
  return questions.find((question) => question.id === id);
}

/** Editorial staff can still inspect withdrawn items through the full inventory. */
export function publicQuestions(
  items: readonly Question[] = questions,
): Question[] {
  return items.filter((question) =>
    isPubliclyReadable(question.editorial.status),
  );
}

export function getPublicQuestion(
  id: string,
  items: readonly Question[] = questions,
): Question | undefined {
  return publicQuestions(items).find((question) => question.id === id);
}

/** Do not silently change a named form when an item is withdrawn or missing. */
export function publicPracticeForms(
  items: readonly Question[] = questions,
  forms: readonly (typeof practiceForms)[number][] = practiceForms,
) {
  const available = new Set(
    publicQuestions(items).map((question) => question.id),
  );
  return forms.filter(
    (form) =>
      form.questionIds.length > 0 &&
      form.questionIds.every((id) => available.has(id)),
  );
}
