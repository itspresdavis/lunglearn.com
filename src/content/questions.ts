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
  accessed: "2026-12-03",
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

const openstax: Reference = {
  title: "Anatomy and Physiology 2e",
  source: "OpenStax",
  url: "https://openstax.org/details/books/anatomy-and-physiology-2e",
  accessed: "2026-11-23",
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
  note: "Defines arterial oxygen content from hemoglobin, saturation, and dissolved oxygen, and oxygen delivery from content and cardiac output.",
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
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9800666/",
  published: "2022",
  accessed: "2026-12-03",
  note: "Describes inspiratory resistance from the peak-to-plateau pressure difference and inspiratory flow under stated conditions.",
};

const staticCompliance: Reference = {
  title:
    "Fifty Years of Research in ARDS. Respiratory Mechanics in Acute Respiratory Distress Syndrome",
  source:
    "Henderson, Chen, Amato and Brochard, American Journal of Respiratory and Critical Care Medicine",
  url: "https://pubmed.ncbi.nlm.nih.gov/28306327/",
  published: "2017",
  accessed: "2026-12-03",
  note: "The end-inspiratory and end-expiratory occlusion discussion and Figure 1 use total PEEP to estimate respiratory-system compliance.",
};

const peakPlateauPressure: Reference = {
  title: "Respiratory Mechanics",
  source: "Gertler, Anesthesiology Clinics",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8360707/",
  published: "2021",
  accessed: "2026-12-03",
  note: "The pressure-measurements section explains passive peak and plateau pressure comparisons, inspiratory resistance, and end-expiratory occlusion.",
};

function revisedQuestion(note: string): EditorialRecord {
  return {
    ...editorial,
    version: 2,
    corrections: [{ on: "2026-12-03", note }],
  };
}

export const questions: Question[] = [
  {
    id: "q1",
    stem: "A quiet inspiration begins. Which pressure change actually draws air into the alveoli?",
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
      "The atmosphere is not the thing that changed.",
    ],
    topic: "Mechanics",
    difficulty: "basic",
    access: "free",
    references: [openstax],
    editorial,
  },
  {
    id: "q2",
    stem: "Which main bronchus is shorter, wider, and more vertical?",
    choices: [
      "Left",
      "Right",
      "They are symmetrical",
      "Neither. Both leave at the same angle.",
    ],
    answer: 1,
    explanation:
      "The right main bronchus continues the line of the trachea more closely. That is why aspirated material and a deep tube more often enter it.",
    whyWrong: [
      "The left is longer and more horizontal.",
      "They are not symmetrical.",
      "The angles differ.",
    ],
    topic: "Airway",
    difficulty: "basic",
    access: "free",
    references: [openstax],
    editorial,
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
      "The adult trial used separate height-based equations for men and women. Predicted body weight was the denominator for comparing tidal volumes in mL/kg. It is an estimate based on height and sex.",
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
    editorial: revisedQuestion(
      "Clarified how the trial used predicted body weight to compare tidal volumes.",
    ),
  },
  {
    id: "q4",
    stem: "In a passive volume-controlled breath, plateau pressure is measured during an end-inspiratory hold. Which pressure difference is used to estimate static respiratory-system compliance?",
    choices: [
      "Peak inspiratory pressure minus total PEEP",
      "Plateau pressure minus total PEEP",
      "Peak minus plateau",
      "Mean airway pressure minus total PEEP",
    ],
    answer: 1,
    explanation:
      "Divide tidal volume by plateau pressure minus total PEEP. These are the end-inspiratory and end-expiratory pressures during no-flow measurements. Total PEEP includes any intrinsic PEEP.",
    whyWrong: [
      "Peak pressure includes the pressure needed to overcome resistance while gas is flowing.",
      "Peak minus plateau is used in an inspiratory resistance estimate during constant-flow ventilation.",
      "Mean airway pressure averages the whole breath. Static compliance uses the difference between the two no-flow pressures.",
    ],
    topic: "Mechanics",
    difficulty: "intermediate",
    access: "free",
    references: [staticCompliance],
    editorial: revisedQuestion(
      "Specified passive measurements and total PEEP, with a direct mechanics reference.",
    ),
  },
  {
    id: "q5",
    stem: "Two fictional adults have the same arterial oxygen saturation (98%) and PaO₂ (100 mm Hg). One has hemoglobin of 7 g/dL and the other 15 g/dL. What differs in the adult with lower hemoglobin?",
    choices: [
      "Arterial oxygen content is the same because saturation is the same.",
      "Arterial oxygen content is lower because there is less hemoglobin to bind oxygen.",
      "Dissolved oxygen is higher and makes up the difference.",
      "PaO₂ must be lower.",
    ],
    answer: 1,
    explanation:
      "Saturation describes the fraction of hemoglobin oxygen-binding sites occupied. With less hemoglobin, the same fraction represents less oxygen. The estimated arterial oxygen content in this example is about 9.5 mL O₂/dL at 7 g/dL and 20.0 mL O₂/dL at 15 g/dL.",
    whyWrong: [
      "The fraction of occupied binding sites is the same, but the amount of hemoglobin differs.",
      "At the same PaO₂, the estimated dissolved oxygen is the same in both examples.",
      "Both examples have the same PaO₂. Oxygen content differs because the amount of hemoglobin differs.",
    ],
    topic: "Oxygenation",
    difficulty: "intermediate",
    access: "free",
    references: [oxygenDelivery],
    editorial: revisedQuestion(
      "Made the hemoglobin comparison explicit and checked both oxygen-content estimates against the cited equation.",
    ),
  },
  {
    id: "q6",
    stem: "A fictional adult arterial blood gas shows pH 7.26, PaCO₂ 60 mm Hg, and bicarbonate 26 mEq/L. Which simple acid–base pattern fits best?",
    choices: [
      "Metabolic acidosis with respiratory compensation",
      "Respiratory acidosis with an acute-pattern bicarbonate response",
      "Metabolic alkalosis with respiratory compensation",
      "Laboratory error, because these values cannot coexist",
    ],
    answer: 1,
    explanation:
      "Low pH with high PaCO₂ points to respiratory acidosis. Bicarbonate of 26 mEq/L fits an approximate acute response to this PaCO₂. One blood gas cannot establish how long the process has been present or rule out a mixed disorder.",
    whyWrong: [
      "In uncomplicated metabolic acidosis, bicarbonate falls and the expected respiratory response lowers PaCO₂.",
      "Uncomplicated metabolic alkalosis raises pH. Respiratory compensation alone would not shift pH into acidemia.",
      "At PaCO₂ of 60 mm Hg, bicarbonate of 26 mEq/L gives an estimated pH of 7.26 using the Henderson–Hasselbalch equation.",
    ],
    topic: "Blood gas",
    difficulty: "intermediate",
    access: "free",
    references: [
      {
        title:
          "Primary Changes and Compensations in Simple Acid-Base Disorders",
        source: "Merck Manual Professional Edition",
        url: "https://www.merckmanuals.com/professional/multimedia/table/primary-changes-and-compensations-in-simple-acid-base-disorders",
        accessed: "2026-12-03",
      },
      {
        title: "Fundamentals of Arterial Blood Gas Interpretation",
        source: "Kidney360",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9416819/",
        accessed: "2026-12-03",
      },
    ],
    editorial: revisedQuestion(
      "Reconciled the example’s rounded blood gas values and distinguished an acute compensation pattern from established duration.",
    ),
  },
  {
    id: "q7",
    stem: "Under the Therapist Multiple-Choice Examination (TMC) pathway used through December 31, 2026, what is the minimum exam result for an eligible candidate to earn the CRT credential?",
    choices: [
      "Reach the lower cut score on the TMC.",
      "Pass the Clinical Simulation Examination.",
      "Graduate from any college program without taking an examination.",
      "Reach the high cut score on the 185-item examination that begins in January 2027.",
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
        accessed: "2026-12-03",
      },
    ],
    editorial: revisedQuestion(
      "Clarified that the item asks for the minimum TMC result for an eligible candidate.",
    ),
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
    stem: "In a fictional passive, constant-flow ventilation example, peak pressure rises from 28 to 48 cm H₂O. Plateau pressure during an inspiratory hold remains 22 cm H₂O. Tidal volume, inspiratory flow, and total PEEP are unchanged. What best explains the change?",
    choices: [
      "Reduced respiratory-system compliance",
      "Increased resistance along the inspiratory flow path",
      "An increase in total PEEP",
      "Low cardiac output",
    ],
    answer: 1,
    explanation:
      "The peak-to-plateau gap widens at the same inspiratory flow. In this example that points to greater resistive pressure. The comparison does not identify where the resistance increased.",
    whyWrong: [
      "At the same tidal volume and total PEEP, reduced compliance would raise plateau pressure.",
      "Total PEEP is unchanged in the example.",
      "The pressure comparison describes respiratory mechanics. It cannot establish cardiac output.",
    ],
    topic: "Ventilation",
    difficulty: "intermediate",
    access: "free",
    references: [peakPlateauPressure],
    editorial: revisedQuestion(
      "Added passive constant-flow conditions, stable measurement inputs, and a specific mechanics source.",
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
      "Yang and Tobin used breathing frequency divided by tidal volume in liters. The AARC guideline suggests against requiring RSBI to determine readiness for a spontaneous breathing trial in ventilated adults. An RSBI value alone cannot determine readiness for extubation.",
    whyWrong: [
      "That ratio is inverted.",
      "That is the P/F ratio.",
      "Neither minute ventilation nor PaCO₂ is an input to the RSBI calculation.",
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
        source: "American Association for Respiratory Care",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11285503/",
        published: "2024",
        accessed: "2026-12-03",
      },
    ],
    editorial: revisedQuestion(
      "Corrected the distractor explanation and cited the AARC guideline for adult SBT readiness.",
    ),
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
    stem: "Compare two fictional chest radiographs: one with a large unilateral pleural effusion and one with whole-lung volume loss from an obstructed main bronchus. If each finding produces a mediastinal shift without a competing process, which directions are expected?",
    choices: [
      "Both shift it toward the diseased side.",
      "Effusion shifts it away from the fluid. Collapse shifts it toward the collapse.",
      "Neither shifts the mediastinum.",
      "Effusion shifts it toward the fluid. Collapse shifts it away.",
    ],
    answer: 1,
    explanation:
      "A large effusion adds volume and can shift the mediastinum away from that side. Obstructive atelectasis that reduces lung volume can shift it toward the affected side. When both processes coexist, the net shift can be small or absent.",
    whyWrong: [
      "They do not behave the same way.",
      "A shift can be absent in practice. The question asks about direction when each process produces an observable shift.",
      "The directions in that choice are reversed.",
    ],
    topic: "Imaging concepts",
    difficulty: "advanced",
    access: "free",
    references: [
      {
        title: "Diseases of the Chest Wall, Pleura, and Diaphragm",
        source: "Diseases of the Chest, Breast, Heart and Vessels 2019–2022",
        url: "https://www.ncbi.nlm.nih.gov/books/NBK553862/",
        accessed: "2026-12-03",
      },
      {
        title: "A Systematic Approach to Chest Radiographic Analysis",
        source: "Diseases of the Chest, Breast, Heart and Vessels 2019–2022",
        url: "https://www.ncbi.nlm.nih.gov/books/NBK553874/",
        accessed: "2026-12-03",
      },
      {
        title: "Pleural effusion: diagnosis, treatment, and management",
        source: "Open Access Emergency Medicine",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4753987/",
        accessed: "2026-12-03",
      },
    ],
    editorial: revisedQuestion(
      "Made the imaging comparison conditional and explained the effect of concurrent volume loss and effusion.",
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
      "Bronchial arteries bring systemic blood to the conducting airways and supporting tissues. Pulmonary arteries carry blood to capillaries for gas exchange.",
      "The pulmonary arteries supply only the chest-wall muscles, while bronchial arteries carry all blood for gas exchange.",
      "The bronchial and pulmonary circulations are completely separate and never share venous drainage.",
    ],
    answer: 1,
    explanation:
      "The bronchial circulation brings oxygenated systemic blood to the conducting airways and supporting tissues. The pulmonary circulation carries blood from the right ventricle to capillaries around alveoli for gas exchange. Some bronchial venous blood drains into pulmonary veins.",
    whyWrong: [
      "Bronchial arteries are systemic vessels, typically arising from the aorta or its branches. They do not originate from the pulmonary trunk.",
      "Pulmonary arterial branches supply capillaries around the alveoli. The chest wall is supplied by systemic branches, including intercostal arteries.",
      "Some bronchial blood enters the pulmonary venous circulation. The two circulations have distinct functions but are not completely separate.",
    ],
    topic: "Cardiopulmonary circulation",
    difficulty: "intermediate",
    access: "free",
    references: [
      pulmonaryCirculation,
      {
        title: "Lung Circulation",
        source: "Suresh and Shimoda, Comprehensive Physiology",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7432532/",
        published: "2016",
        accessed: "2026-12-03",
        note: "The bronchial circulation section describes systemic arteries and drainage to the pulmonary veins.",
      },
    ],
    editorial: revisedQuestion(
      "Clarified which tissues the bronchial circulation supplies and sourced its pulmonary venous connections.",
    ),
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
      "At 75 beats/min, an output of 8.5 L/min would require a stroke volume of about 113 mL/beat. The question gives 64 mL/beat.",
    ],
    topic: "Cardiopulmonary circulation",
    difficulty: "intermediate",
    access: "free",
    references: [cardiacOutput],
    editorial: revisedQuestion(
      "Replaced the unexplained final distractor rationale with a numerical comparison.",
    ),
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
    references: [staticCompliance],
    editorial: revisedQuestion(
      "Linked the total-PEEP compliance example to a source that accounts for intrinsic PEEP.",
    ),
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
    note: "An original educational form. It is not an NBRC examination, not a 185-item mock, and not a prediction of a score.",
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
    note: "Still a short original form. A full-length 185-item examination is not published, because a reviewed bank of that size does not exist here yet.",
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
