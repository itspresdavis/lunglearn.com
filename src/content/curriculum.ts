import { abgLesson } from "@/content/abg-lesson";
import type { LessonCheckItem } from "@/lib/lesson-feedback";
import type { EditorialRecord, Reference } from "@/lib/editorial";
import type { Block } from "@/content/career";

const lungs: Reference = {
  title: "Anatomy and Physiology 2e, The Lungs",
  source: "OpenStax",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs",
  accessed: "2026-11-23",
};

const airwayStructures: Reference = {
  title: "22.1 Organs and Structures of the Respiratory System",
  source: "OpenStax, Anatomy and Physiology 2e",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system",
  accessed: "2026-12-04",
};

const airwayAnatomy: Reference = {
  title: "Anatomy, Airway",
  source: "StatPearls, hosted by the National Library of Medicine",
  url: "https://www.ncbi.nlm.nih.gov/books/NBK459258/",
  accessed: "2026-12-04",
};

const oxygenTransport: Reference = {
  title: "22.5 Transport of Gases",
  source: "OpenStax, Anatomy and Physiology 2e",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases",
  accessed: "2026-12-04",
};

const ardsnet: Reference = {
  title:
    "Ventilation with lower tidal volumes as compared with traditional tidal volumes for acute lung injury and the acute respiratory distress syndrome",
  source:
    "Acute Respiratory Distress Syndrome Network. New England Journal of Medicine",
  url: "https://doi.org/10.1056/NEJM200005043421801",
  published: "2000",
};

const teaching: EditorialRecord = {
  status: "clinical_review_required",
  version: 1,
  contentClass: "clinical_education",
  author: "Lung Learn editorial desk",
  reviewer: null,
  reviewedOn: null,
  publishedOn: null,
  corrections: [],
};

export type Lesson = {
  slug: string;
  course: string;
  title: string;
  level: "beginner" | "intermediate" | "advanced";
  minutes: number;
  access: "free" | "premium";
  objectives: string[];
  prerequisites?: string[];
  takeaways?: string[];
  experiment?: "oxygen-transport";
  blocks: Block[];
  terms: { term: string; definition: string }[];
  clinical: string[];
  example: { title: string; steps: string[] } | null;
  misconceptions: { myth: string; correction: string }[];
  checks: LessonCheckItem[];
  related: string[];
  anatomy: string[];
  tools: { href: string; label: string }[];
  references: Reference[];
  editorial: EditorialRecord;
};

export type Course = {
  slug: string;
  title: string;
  level: "beginner" | "intermediate" | "advanced";
  summary: string;
};

export const courses: Course[] = [
  {
    slug: "foundations",
    title: "Foundations of respiratory care",
    level: "beginner",
    summary:
      "The respiratory therapist’s role, common terms, and professional responsibilities.",
  },
  {
    slug: "cardiopulmonary",
    title: "Cardiopulmonary anatomy and physiology",
    level: "beginner",
    summary:
      "Follow air through the lungs and see how pressure moves it during a breath.",
  },
  {
    slug: "gases-and-ventilation",
    title: "Gases, blood, and ventilation",
    level: "intermediate",
    summary:
      "Calculate oxygen content and delivery, read blood gases, and learn how ventilator pressures are measured.",
  },
];

export const lessons: Lesson[] = [
  {
    slug: "what-respiratory-therapy-studies",
    course: "foundations",
    title: "What respiratory therapy studies",
    level: "beginner",
    minutes: 8,
    access: "free",
    objectives: [
      "Describe the work of a respiratory therapist and how it connects to the care team.",
      "Distinguish a professional credential from a state license.",
      "Find the current NBRC examination and state licensing requirements.",
    ],
    blocks: [
      {
        type: "p",
        text: "A respiratory therapist might assess someone who is short of breath, perform a lung function test, give a prescribed breathing treatment, or teach a patient to use respiratory equipment at home. Many respiratory therapists work in hospitals. Others work in clinics or home care.",
      },
      { type: "h", text: "Working as part of a care team" },
      {
        type: "p",
        text: "Respiratory therapists work with nurses, physicians and other clinicians. They share changes in a patient’s breathing, how the patient responded to treatment, and what the equipment is showing. Their responsibilities depend on their qualifications, the care setting and local requirements.",
      },
      { type: "h", text: "Education, credentials and licensure" },
      {
        type: "p",
        text: "Respiratory therapy programs combine academic study with supervised clinical education. The National Board for Respiratory Care (NBRC) awards credentials to people who meet its examination and eligibility requirements. A credential is separate from a state license: check the licensing board for the jurisdiction where you plan to practice.",
      },
      {
        type: "p",
        text: "The NBRC is changing its entry examinations. The Therapist Multiple-Choice Examination ends December 31, 2026. Eligible candidates may take the Clinical Simulation Examination through December 31, 2027. The new Respiratory Therapy Examination begins January 4, 2027, with separate cut scores for the CRT and RRT credentials. Confirm your eligibility and current transition rules directly with the NBRC.",
      },
    ],
    terms: [
      {
        term: "CRT",
        definition:
          "Certified Respiratory Therapist, a credential awarded by the NBRC to candidates who meet its requirements.",
      },
      {
        term: "RRT",
        definition:
          "Registered Respiratory Therapist, a credential awarded by the NBRC to candidates who meet its requirements.",
      },
      {
        term: "Licensure",
        definition:
          "Permission to practice issued by a licensing authority. Requirements vary by jurisdiction.",
      },
    ],
    clinical: [
      "This lesson describes the profession for learners; it does not define an individual therapist’s legal scope of practice.",
    ],
    example: {
      title: "What to share at handoff",
      steps: [
        "During a scheduled assessment, a therapist notices the patient is breathing faster than at the previous check.",
        "The therapist reports the current rate, when it changed and what they observed about the patient’s breathing. They document the assessment according to local policy.",
        "The team can compare those observations with earlier measurements and the rest of the assessment.",
      ],
    },
    misconceptions: [
      {
        myth: "A national credential automatically gives permission to practice everywhere.",
        correction:
          "A credential and a license serve different purposes. Check the requirements of the jurisdiction where you intend to work.",
      },
      {
        myth: "A high score on the former Therapist Multiple-Choice Examination alone awarded the RRT credential.",
        correction:
          "Under the previous pathway, the higher TMC cut score established eligibility to attempt the Clinical Simulation Examination. Consult the NBRC for transition rules.",
      },
    ],
    checks: [
      {
        question:
          "What is the difference between an NBRC credential and a state license?",
        choices: [
          "A credential and a license are the same document.",
          "The NBRC awards credentials; a licensing authority grants permission to practice where required.",
          "A credential automatically replaces the requirements of every state licensing board.",
        ],
        answer: 1,
        explanation:
          "A credential recognizes that a candidate met the NBRC’s requirements. Licensure is a separate legal requirement determined by the relevant jurisdiction.",
        choiceRationales: [
          "They are issued through different processes and serve different purposes.",
          "This separates national credentialing from jurisdiction-specific licensure.",
          "Licensing requirements depend on the jurisdiction and are not automatically replaced by a credential.",
        ],
        reference: {
          href: "https://www.bls.gov/ooh/healthcare/respiratory-therapists.htm",
          label: "Bureau of Labor Statistics: respiratory therapists",
        },
        version: 2,
      },
      {
        question:
          "How does the new Respiratory Therapy Examination award CRT and RRT credentials?",
        choices: [
          "It uses separate cut scores for the CRT and RRT credentials.",
          "It awards the RRT credential only after the former TMC examination.",
          "It replaces all state licensing requirements.",
        ],
        answer: 0,
        explanation:
          "For the RT examination beginning January 4, 2027, the NBRC describes a lower cut score for the CRT credential and a higher cut score for the RRT credential. Eligibility requirements also apply.",
        choiceRationales: [
          "The new examination has two credential cut scores.",
          "The RT examination is a new pathway; the former TMC ends December 31, 2026.",
          "A national examination and jurisdiction-specific licensure are separate requirements.",
        ],
        reference: {
          href: "https://www.nbrc.org/rt/",
          label: "NBRC Respiratory Therapy Examination",
        },
        version: 2,
      },
    ],
    related: ["cardiopulmonary-terminology", "professional-ethics"],
    anatomy: ["text-lung"],
    tools: [],
    references: [
      {
        title: "Respiratory Therapists",
        source:
          "U.S. Bureau of Labor Statistics, Occupational Outlook Handbook",
        url: "https://www.bls.gov/ooh/healthcare/respiratory-therapists.htm",
        accessed: "2026-12-01",
      },
      {
        title: "Examinations",
        source: "National Board for Respiratory Care",
        url: "https://www.nbrc.org/nbrcexaminations/",
        accessed: "2026-12-01",
      },
      {
        title: "Respiratory Therapy Examination",
        source: "National Board for Respiratory Care",
        url: "https://www.nbrc.org/rt/",
        accessed: "2026-12-01",
      },
    ],
    editorial: { ...teaching, version: 2 },
  },
  {
    slug: "cardiopulmonary-terminology",
    course: "foundations",
    title: "Cardiopulmonary terminology",
    level: "beginner",
    minutes: 25,
    access: "free",
    objectives: [
      "Use a small set of word parts accurately.",
      "Avoid treating a word root as a diagnosis.",
    ],
    blocks: [
      {
        type: "p",
        text: "Start with words you will hear in a handoff. In tachypnea, tachy- means fast and -pnea refers to breathing. Hypercapnia means high carbon dioxide in arterial blood. Word parts help you read a term. The measurement and the rest of the assessment tell you what it means for the patient.",
      },
      { type: "h", text: "Hypoxemia and hypoxia" },
      {
        type: "p",
        text: "Hypoxemia means the oxygen pressure in arterial blood, PaO₂, is abnormally low. Hypoxia means tissues have too little oxygen for their needs. Severe anemia can reduce the amount of oxygen blood carries even when PaO₂ is normal. Poor blood flow can also leave tissues short of oxygen despite adequate arterial oxygenation.",
      },
      { type: "h", text: "Ventilation and oxygenation" },
      {
        type: "p",
        text: "Ventilation moves air in and out of the lungs. Alveolar ventilation is the air that reaches the gas-exchanging regions and helps clear carbon dioxide. Arterial oxygenation describes the oxygen level in arterial blood. A patient receiving supplemental oxygen can have an acceptable saturation and still retain carbon dioxide.",
      },
    ],
    terms: [
      {
        term: "Hypoxemia",
        definition:
          "Abnormally low arterial oxygen pressure (PaO₂). A low oxygen saturation can be a clue.",
      },
      {
        term: "Hypercapnia",
        definition: "A high arterial carbon dioxide tension.",
      },
      {
        term: "Tidal volume",
        definition: "The volume of one ordinary breath.",
      },
      {
        term: "FiO2",
        definition:
          "The fraction of inspired oxygen, from 0.21 in room air toward 1.0.",
      },
    ],
    clinical: [
      "In a handoff, name the measurement and give the value and unit. For example, report whether you measured SpO₂ as a percentage or PaO₂ in mm Hg.",
    ],
    example: {
      title: "Read a handoff note",
      steps: [
        "“Tachypnea with hypoxemia” describes fast breathing and a low arterial oxygen pressure.",
        "Look for the measured respiratory rate and oxygen values. Those words alone do not identify the cause.",
      ],
    },
    misconceptions: [
      {
        myth: "Saturation and PaO2 are the same fact.",
        correction:
          "Saturation is the percentage of hemoglobin’s available oxygen-binding sites that are occupied. PaO₂ is the pressure of oxygen dissolved in arterial blood. The oxygen–hemoglobin dissociation curve relates the two measures.",
      },
    ],
    checks: [
      {
        question:
          "Which statement correctly distinguishes hypoxemia from hypoxia?",
        choices: [
          "Hypoxemia is tissue oxygen; hypoxia is the PaO2.",
          "Hypoxemia is low arterial oxygen pressure. Hypoxia is insufficient oxygen in tissues.",
          "The two words are synonyms and may be swapped in a chart.",
        ],
        answer: 1,
        explanation:
          "Hypoxemia describes low arterial oxygen pressure. Hypoxia describes inadequate oxygen in tissues.",
      },
    ],
    related: [
      "what-respiratory-therapy-studies",
      "oxygen-content-and-delivery",
    ],
    anatomy: ["text-alveolus"],
    tools: [],
    references: [
      {
        title: "Hypoxia and Hypoxemia",
        source: "StatPearls, hosted by the National Library of Medicine",
        url: "https://www.ncbi.nlm.nih.gov/books/NBK482316/",
        accessed: "2026-12-04",
      },
      oxygenTransport,
    ],
    editorial: {
      ...teaching,
      version: 2,
      corrections: [
        {
          on: "2026-12-04",
          note: "Corrected the definition of hypoxemia to distinguish arterial oxygen pressure, oxygen content and tissue oxygenation.",
        },
      ],
    },
  },
  {
    slug: "airway-nose-to-alveolus",
    course: "cardiopulmonary",
    title: "The airway from nose to alveolus",
    level: "beginner",
    minutes: 30,
    access: "free",
    objectives: [
      "Trace the path of air and distinguish the conducting airways from the regions where gas exchange occurs.",
      "Locate the carina and identify the right and left main bronchi.",
    ],
    blocks: [
      {
        type: "p",
        text: "Follow one breath. Air enters through the nose or mouth and passes through the pharynx and larynx to reach the trachea. The nasal passages warm, humidify and filter air. The larynx contains the vocal folds and helps protect the airway during swallowing. C-shaped cartilage rings support the trachea, with the open side of each ring facing the esophagus.",
      },
      {
        type: "p",
        text: "At the carina, the trachea divides into the right and left main bronchi. These branch into lobar bronchi, then segmental bronchi, then smaller airways. The conducting zone ends at the terminal bronchioles. The respiratory zone starts at the respiratory bronchioles, where alveoli first appear along the airway walls.",
      },
      { type: "h", text: "What to look for in the Atlas" },
      {
        type: "p",
        text: "In the Atlas, start with the [trachea](/atlas/fma-7394) and follow it to the right and left main bronchi. The 3D model shows the larger conducting airways. Open the [alveoli record](/atlas/text-alveolus) to see where gas exchange occurs.",
      },
    ],
    terms: [
      { term: "Carina", definition: "The ridge at the split of the trachea." },
      {
        term: "Conducting zone",
        definition: "Airways that move air and do not exchange gas.",
      },
      {
        term: "Bronchopulmonary segment",
        definition:
          "A portion of lung supplied by a segmental bronchus and a segmental pulmonary artery.",
      },
    ],
    clinical: [
      "A tube that enters a main bronchus can leave the opposite lung poorly ventilated. This is why the carina matters when clinicians evaluate tube position.",
    ],
    example: {
      title: "Why the right main bronchus matters",
      steps: [
        "The right main bronchus is usually shorter, wider and more vertical than the left.",
        "An aspirated object is more likely to enter the right bronchial tree.",
        "Objects can enter either side. Anatomy describes the usual pattern.",
      ],
    },
    misconceptions: [
      {
        myth: "The entire lung is visible once the bronchi are on the screen.",
        correction:
          "The visible branches are bronchi. Lung tissue and its pleural covering have separate Atlas records.",
      },
    ],
    checks: [
      {
        question: "At the carina, the trachea divides into which structures?",
        choices: [
          "The right and left main bronchi",
          "The two terminal bronchioles",
          "The pharynx and larynx",
        ],
        answer: 0,
        explanation:
          "The carina marks the split into the right and left main bronchi. Smaller airways branch from those bronchi farther along the path.",
        choiceRationales: [
          "The main bronchi are the immediate branches of the trachea.",
          "Terminal bronchioles are much farther downstream.",
          "Air passes through the pharynx and larynx before reaching the trachea.",
        ],
        reference: {
          href: airwayStructures.url,
          label: airwayStructures.title,
        },
      },
      {
        question: "Which airways mark the start of the respiratory zone?",
        choices: [
          "Terminal bronchioles",
          "Main bronchi",
          "Respiratory bronchioles",
        ],
        answer: 2,
        explanation:
          "The respiratory zone starts at the respiratory bronchioles, where alveoli first appear along the airway walls.",
        choiceRationales: [
          "Terminal bronchioles are the last airways in the conducting zone.",
          "The main bronchi conduct air into the lungs.",
          "Alveoli first appear along the walls of the respiratory bronchioles.",
        ],
        reference: {
          href: airwayStructures.url,
          label: airwayStructures.title,
        },
      },
      {
        question: "Which description of the main bronchi is the usual one?",
        choices: [
          "The left is shorter and more vertical.",
          "The right is shorter, wider, and more vertical.",
          "They are symmetrical.",
        ],
        answer: 1,
        explanation:
          "The right main bronchus is usually shorter, wider, and more vertical. This helps explain why an inhaled object is more likely to enter the right bronchial tree. Either side can be involved.",
        choiceRationales: [
          "The right main bronchus usually has the shorter, more vertical course.",
          "This describes the usual right main bronchus.",
          "The two main bronchi differ in length, width, and angle.",
        ],
        reference: { href: airwayAnatomy.url, label: airwayAnatomy.title },
      },
    ],
    related: ["mechanics-of-breathing"],
    anatomy: [
      "fma-7394",
      "fma-7396",
      "fma-68418",
      "text-carina",
      "text-alveolus",
    ],
    tools: [],
    references: [
      airwayStructures,
      lungs,
      airwayAnatomy,
      {
        title: "A rare complication of tracheal intubation",
        source: "Indian Journal of Critical Care Medicine",
        url: "https://pubmed.ncbi.nlm.nih.gov/27275080/",
        published: "2016",
        accessed: "2026-12-04",
      },
    ],
    editorial: {
      ...teaching,
      version: 3,
      corrections: [
        {
          on: "2026-12-04",
          note: "Clarified the end of the conducting zone, the start of the respiratory zone, and why mainstem tube position matters.",
        },
        {
          on: "2026-12-04",
          note: "Added source-linked practice on the tracheal split and the start of the respiratory zone.",
        },
      ],
    },
  },
  {
    slug: "mechanics-of-breathing",
    course: "cardiopulmonary",
    title: "Mechanics of a quiet breath",
    level: "intermediate",
    minutes: 20,
    access: "free",
    objectives: [
      "Explain how pressure differences move air during a quiet breath.",
      "Distinguish respiratory-system compliance from resistance to airflow.",
      "Use a fictional pressure measurement to estimate compliance and resistance, and recognize its limits.",
      "Explain how resistance and compliance affect an idealized time constant.",
    ],
    prerequisites: ["airway-nose-to-alveolus"],
    takeaways: [
      "Air flows when pressure differs between the airway opening and the alveoli.",
      "Compliance describes volume change per pressure change; resistance relates a pressure difference to flow.",
      "A plateau measurement reflects the respiratory system as a whole, including the chest wall, and depends on measurement conditions.",
    ],
    blocks: [
      {
        type: "p",
        text: "Air moves because pressure at the airway opening differs from pressure in the alveoli. During a quiet breath your muscles create that difference. Compliance describes how the lungs and chest wall expand. Resistance describes what it takes to move air through the airways.",
      },
      { type: "h", text: "How air moves during a quiet breath" },
      {
        type: "process",
        title: "From muscle contraction to airflow",
        items: [
          {
            title: "Inspiration begins",
            text: "The diaphragm contracts and descends, expanding the thorax. Pleural pressure becomes more negative, and the lungs expand with the chest wall.",
          },
          {
            title: "Air flows in",
            text: "Alveolar pressure falls slightly below pressure at the airway opening. Air moves inward until the pressure difference and airflow approach zero.",
          },
          {
            title: "Quiet expiration follows",
            text: "Inspiratory muscles relax. Elastic recoil raises alveolar pressure above the pressure at the airway opening, and air flows outward. Forced expiration can also recruit expiratory muscles.",
          },
        ],
      },
      {
        type: "p",
        text: "During positive-pressure ventilation, the ventilator raises pressure at the airway opening to help move gas into the lungs. This is a different source of the pressure gradient from a spontaneous breath, not a different rule for the direction of airflow.",
      },
      { type: "h", text: "Compliance: pressure and volume" },
      {
        type: "p",
        text: "Compliance describes the volume change produced by a pressure change. Lower compliance means more pressure change is needed for the same volume change. Higher compliance does not necessarily make breathing easy: loss of elastic recoil can make passive emptying harder, as in emphysema. The calculated compliance of the respiratory system includes both lung and chest-wall mechanics; it is not a direct measurement of the lung alone.",
      },
      {
        type: "equation",
        title: "Static respiratory-system compliance",
        text: "Compliance = tidal volume ÷ (plateau pressure − total PEEP)",
        caption:
          "Use consistent units: mL and cm H2O give mL/cm H2O. Plateau and total end-expiratory pressure require appropriate zero-flow measurements during passive conditions.",
      },
      { type: "h", text: "Resistance: pressure and flow" },
      {
        type: "p",
        text: "Resistance describes the pressure difference needed to produce a given flow. During an idealized passive, constant-flow breath, the difference between peak and plateau pressure divided by inspiratory flow estimates inspiratory resistance. The measurement includes the airway and artificial airway; equipment, flow pattern, leaks, and patient effort can affect the result.",
      },
      {
        type: "equation",
        title: "Estimated inspiratory resistance",
        text: "Resistance = (peak pressure − plateau pressure) ÷ inspiratory flow",
        caption:
          "Use flow in L/s to express resistance in cm H2O/(L/s). A flow of 60 L/min equals 1 L/s.",
      },
      {
        type: "p",
        text: "Peak pressure alone cannot distinguish resistance from compliance. For a comparable passive breath with the same volume, flow and total PEEP, a larger peak-to-plateau difference suggests a greater flow-related pressure component. A higher plateau can reflect a change in respiratory-system mechanics, volume or total PEEP. These patterns do not identify a cause on their own.",
      },
      { type: "h", text: "How quickly a lung unit changes volume" },
      {
        type: "p",
        text: "In a simplified passive single-compartment model, the time constant equals resistance multiplied by compliance. For a step change in pressure, about 63% of the eventual volume change occurs in one time constant. A larger resistance or compliance lengthens that model’s time constant. Real lungs contain regions with different mechanics, and patient effort or leaks can make this simple model a poor description of an individual breath.",
      },
      {
        type: "note",
        text: "The diaphragm animation in the atlas shows a simplified direction of movement. It does not measure tidal volume or predict work of breathing.",
      },
    ],
    terms: [
      {
        term: "Compliance",
        definition:
          "Change in volume divided by the pressure change producing it.",
      },
      {
        term: "Resistance",
        definition: "Pressure difference divided by airflow.",
      },
      {
        term: "Plateau pressure",
        definition:
          "Airway pressure measured during an end-inspiratory pause after flow has stopped, under appropriate passive conditions.",
      },
      {
        term: "Total PEEP",
        definition:
          "The total positive pressure at end expiration, including any intrinsic component, measured under appropriate conditions.",
      },
      {
        term: "Time constant",
        definition:
          "In a simplified passive model, resistance multiplied by compliance; it describes the rate of volume change after a pressure step.",
      },
    ],
    clinical: [
      "These calculations are educational estimates, not a diagnosis or treatment recommendation. Confirm measurement conditions and interpret findings within the complete clinical assessment.",
    ],
    example: {
      title: "Worked example: two measurements from one fictional breath",
      steps: [
        "Assume a passive, constant-flow breath with no leak: tidal volume 500 mL, peak pressure 35 cm H2O, plateau pressure 25 cm H2O, measured total PEEP 5 cm H2O, and inspiratory flow 60 L/min.",
        "The pressure change used for compliance is 25 − 5 = 20 cm H2O. Static respiratory-system compliance is 500 ÷ 20 = 25 mL/cm H2O.",
        "Convert 60 L/min to 1 L/s. The peak-to-plateau difference is 35 − 25 = 10 cm H2O. Estimated inspiratory resistance is 10 ÷ 1 = 10 cm H2O/(L/s).",
        "These values describe the stated teaching measurements. They do not establish a diagnosis, an acceptable target or a ventilator setting for a patient.",
      ],
    },
    misconceptions: [
      {
        myth: "A high peak pressure proves the lung is stiff.",
        correction:
          "Peak pressure includes flow-related and elastic components as well as end-expiratory pressure. A comparable plateau and total PEEP help interpret the pattern, but do not independently establish its cause.",
      },
      {
        myth: "A compliant lung always empties quickly.",
        correction:
          "In a simplified model, greater compliance lengthens the time constant if resistance is unchanged. Loss of recoil may make passive emptying more difficult.",
      },
      {
        myth: "The compliance calculated from airway pressures describes only lung tissue.",
        correction:
          "It describes the respiratory system, including the chest wall. Separating the lung and chest-wall contributions requires additional information.",
      },
    ],
    checks: [
      {
        question:
          "What moves air into the lungs during a quiet spontaneous inspiration?",
        choices: [
          "Alveolar pressure falls below pressure at the airway opening.",
          "Alveolar pressure rises above pressure at the airway opening.",
          "Air moves without a pressure difference.",
        ],
        answer: 0,
        explanation:
          "The inspiratory muscles expand the thorax, lowering alveolar pressure relative to the airway opening and drawing air inward.",
        choiceRationales: [
          "The pressure difference directs flow into the lungs.",
          "That pressure relationship would favor outward flow, as in expiration.",
          "A pressure difference is needed to drive airflow through resistance.",
        ],
        reference: {
          href: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing",
          label: "OpenStax: the process of breathing",
        },
        version: 1,
      },
      {
        question:
          "In the worked example, what is the static respiratory-system compliance?",
        choices: ["25 mL/cm H2O", "20 mL/cm H2O", "100 mL/cm H2O"],
        answer: 0,
        explanation:
          "Divide 500 mL by the difference between plateau pressure and total PEEP: 500 ÷ (25 − 5) = 25 mL/cm H2O.",
        choiceRationales: [
          "The 20 cm H2O pressure difference produces 25 mL per cm H2O.",
          "Twenty is the pressure difference in cm H2O, not the compliance.",
          "Dividing by total PEEP alone uses the wrong pressure difference.",
        ],
        reference: {
          href: "https://pubmed.ncbi.nlm.nih.gov/36581716/",
          label: "Study of respiratory compliance and resistance",
        },
        version: 1,
      },
      {
        question:
          "During comparable passive constant-flow breaths, peak pressure rises while plateau pressure and total PEEP stay the same. What does this pattern suggest?",
        choices: [
          "A larger flow-related pressure component.",
          "Proof that lung tissue alone has become stiffer.",
          "Proof of one specific cause of the change.",
        ],
        answer: 0,
        explanation:
          "With flow and other stated conditions unchanged, the wider peak-to-plateau difference indicates a larger flow-related component. Further assessment is needed to understand why.",
        choiceRationales: [
          "The pressure difference across the flow path has increased at the same flow.",
          "An unchanged plateau does not by itself prove a change in lung tissue stiffness.",
          "The pattern has multiple possible explanations, including airway and equipment factors.",
        ],
        reference: {
          href: "https://pubmed.ncbi.nlm.nih.gov/36581716/",
          label: "Study of respiratory compliance and resistance",
        },
        version: 1,
      },
      {
        question:
          "In the simplified passive model, what happens to the time constant if resistance doubles while compliance stays the same?",
        choices: ["It doubles.", "It is cut in half.", "It stays the same."],
        answer: 0,
        explanation:
          "The time constant is resistance multiplied by compliance, so doubling resistance doubles the product when compliance is unchanged.",
        choiceRationales: [
          "Resistance and the time constant change in the same direction when compliance is fixed.",
          "That would reverse the relationship between resistance and the product.",
          "A fixed compliance does not cancel a change in resistance.",
        ],
        reference: {
          href: "https://pubmed.ncbi.nlm.nih.gov/4008404/",
          label: "Respiratory system behavior during constant inspiratory flow",
        },
        version: 1,
      },
    ],
    related: [
      "airway-nose-to-alveolus",
      "introduction-to-invasive-ventilation",
    ],
    anatomy: ["fma-13295", "fma-9756", "text-pleura"],
    tools: [
      {
        href: "/practice/ventilation",
        label: "Respiratory mechanics laboratory",
      },
      { href: "/calculators/static-compliance", label: "Static compliance" },
      { href: "/calculators/airway-resistance", label: "Airway resistance" },
      { href: "/calculators/time-constant", label: "Time constant" },
    ],
    references: [
      {
        title: "The Process of Breathing",
        source: "OpenStax, Anatomy and Physiology 2e",
        url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing",
        accessed: "2026-12-02",
      },
      {
        title:
          "Analysis of the behavior of the respiratory system with constant inspiratory flow",
        source: "Journal of Applied Physiology",
        url: "https://pubmed.ncbi.nlm.nih.gov/4008404/",
        published: "1985",
        accessed: "2026-12-02",
      },
      {
        title:
          "A novel method to calculate compliance and airway resistance in ventilated patients",
        source: "Intensive Care Medicine Experimental",
        url: "https://pubmed.ncbi.nlm.nih.gov/36581716/",
        published: "2022",
        accessed: "2026-12-02",
      },
      {
        title:
          "Expiratory time constant for determinations of plateau pressure, respiratory system compliance, and total resistance",
        source: "Critical Care",
        url: "https://pubmed.ncbi.nlm.nih.gov/23384402/",
        published: "2013",
        accessed: "2026-12-02",
      },
    ],
    editorial: {
      ...teaching,
      version: 2,
      corrections: [
        {
          on: "2026-12-02",
          note: "Expanded breathing mechanics and corrected the resistance definition, calculation assumptions and comparison of peak and plateau pressure. Clinical review remains pending.",
        },
      ],
    },
  },
  {
    slug: "oxygen-content-and-delivery",
    course: "gases-and-ventilation",
    title: "Oxygen content and delivery",
    level: "intermediate",
    minutes: 30,
    prerequisites: ["cardiopulmonary-terminology", "airway-nose-to-alveolus"],
    takeaways: [
      "Keep the units straight. PaO₂ is a pressure, SaO₂ is a percentage, and CaO₂ is an amount per deciliter of blood.",
      "To get content, add oxygen bound to hemoglobin and oxygen dissolved in blood. Use saturation as a fraction in the equation.",
      "To get delivery per minute, multiply arterial oxygen content by blood flow and convert liters to deciliters.",
    ],
    experiment: "oxygen-transport",
    access: "free",
    objectives: [
      "Calculate arterial oxygen content from hemoglobin, saturation and PaO₂.",
      "Explain how anemia or low cardiac output can reduce oxygen delivery even when saturation is normal.",
    ],
    blocks: [
      { type: "h", text: "Start with four different questions" },
      {
        type: "ul",
        items: [
          "Pressure: PaO2 describes dissolved oxygen tension, in mm Hg.",
          "Saturation: SaO2 describes the fraction of hemoglobin oxygen-binding sites occupied. Enter 98% as 0.98 in this equation.",
          "Content: CaO2 describes oxygen per volume of blood, in mL/dL.",
          "Delivery: DO2 combines content and cardiac output, in mL/min.",
        ],
      },
      { type: "h", text: "Two contributions to content" },
      {
        type: "p",
        text: "Almost all of the oxygen in blood is bound to hemoglobin. A small amount is dissolved. The teaching equation used here is CaO2 = (1.34 × hemoglobin × saturation) + (0.0031 × PaO2), with saturation as a fraction and the result in mL of oxygen per dL of blood. The constants 1.34 and 0.0031 are conventions. Other texts use 1.36 or 1.39, and 0.003. The difference matters when you compare two calculations, so this site always shows the constants it used.",
      },
      {
        type: "p",
        text: "At the same saturation and PaO₂, blood with less hemoglobin carries less oxygen. Blood flow matters too. If oxygen content stays the same, halving cardiac output halves calculated oxygen delivery. A pulse oximeter estimates saturation. It does not measure hemoglobin concentration or cardiac output.",
      },
      {
        type: "equation",
        title: "Systemic oxygen delivery",
        text: "DO₂ = CaO₂ × cardiac output × 10",
        caption:
          "Use CaO₂ in mL of oxygen per dL and cardiac output in L/min. The factor of 10 represents 10 dL/L, so the result is mL of oxygen per minute.",
      },
    ],
    terms: [
      { term: "CaO2", definition: "Arterial oxygen content." },
      {
        term: "DO2",
        definition:
          "Amount of oxygen carried to the tissues by arterial blood each minute.",
      },
    ],
    clinical: [
      "A saturation of 98% describes how much of the available hemoglobin is carrying oxygen. Use hemoglobin to understand content and blood flow to understand delivery.",
    ],
    example: {
      title: "Bound plus dissolved",
      steps: [
        "Hemoglobin 15 g/dL, saturation 1.0, PaO2 100 mm Hg.",
        "Bound = 1.34 × 15 × 1 = 20.1 mL/dL.",
        "Dissolved = 0.0031 × 100 = 0.31 mL/dL.",
        "Content is about 20.4 mL/dL. The dissolved share is small at this PaO2.",
      ],
    },
    misconceptions: [
      {
        myth: "Raising FiO2 always fixes low oxygen delivery.",
        correction:
          "Increasing FiO₂ can raise PaO₂ and may raise saturation when it is low. It does not increase hemoglobin concentration or cardiac output by itself.",
      },
    ],
    checks: [
      {
        question:
          "In this lesson’s equation, how should 98% saturation be entered?",
        choices: ["98", "0.98", "0.098"],
        version: 2,
        objective:
          "Convert a percentage to the fraction required by the equation.",
        difficulty: "beginner",
        choiceRationales: [
          "98 is the percentage, not the fraction. Divide by 100 before substituting it into this equation.",
          "0.98 represents 98 parts out of 100, which is the fraction the equation requires.",
          "0.098 represents 9.8%, not 98%. Move the decimal two places when dividing by 100.",
        ],
        misconception:
          "A percentage and a fraction express the same proportion using different scales.",
        related: {
          href: "/calculators/oxygen-content",
          label: "Practice entering an oxygen-content calculation",
        },
        answer: 1,
        explanation:
          "Percent means per hundred: 98 ÷ 100 = 0.98. Entering 98 makes the bound term 100 times too large; 0.098 represents 9.8%.",
      },
      {
        question:
          "With content unchanged at 20.41 mL/dL, what happens when cardiac output falls from 5 to 2.5 L/min in the arithmetic model?",
        choices: [
          "Content halves; delivery stays the same",
          "Delivery halves; content stays the same",
          "Neither quantity changes",
        ],
        version: 2,
        objective: "Distinguish oxygen content from flow-dependent delivery.",
        difficulty: "intermediate",
        choiceRationales: [
          "This reverses the variables: flow appears in the delivery equation, while the given content stays at 20.41 mL/dL.",
          "Halving flow halves the product of content × flow × 10 when content is fixed.",
          "Delivery includes flow. Keeping content fixed does not keep the product fixed when flow changes.",
        ],
        related: {
          href: "/calculators/oxygen-delivery",
          label: "Work through the oxygen-delivery equation",
        },
        answer: 1,
        explanation:
          "DO2 = content × flow × 10, so delivery falls from 1,020.5 to 510.25 mL/min. Flow is absent from the content equation; the first choice reverses the relationship and the last ignores flow.",
      },
      {
        question: "At ordinary PaO2, most arterial oxygen is:",
        choices: [
          "Dissolved in plasma",
          "Bound to hemoglobin",
          "Carried as bicarbonate",
        ],
        answer: 1,
        explanation:
          "The bound term dominates. Dissolved oxygen becomes a larger share only at very high PaO2, and bicarbonate is how carbon dioxide is carried.",
      },
    ],
    related: ["arterial-blood-gas-framework"],
    anatomy: ["text-alveolus"],
    tools: [
      { href: "/calculators/oxygen-content", label: "Arterial oxygen content" },
      { href: "/calculators/oxygen-delivery", label: "Oxygen delivery" },
    ],
    references: [
      oxygenTransport,
      {
        title:
          "Impact of red blood cell transfusion on global and regional measures of oxygenation",
        source:
          "Roberson and Bennett-Guerrero, Mount Sinai Journal of Medicine",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3261580/",
        published: "2012",
        accessed: "2026-12-04",
        note: "Supports the oxygen-delivery equation and its unit conversion.",
      },
    ],
    editorial: {
      ...teaching,
      version: 4,
      corrections: [
        {
          on: "2026-12-04",
          note: "Clarified how the oxygen delivery equation converts liters to deciliters and separated oxygen saturation from oxygen delivery.",
        },
        {
          on: "2026-11-30",
          note: "Added answer-specific arithmetic feedback and linked practice to two checks. Clinical review remains pending.",
        },
        {
          on: "2026-11-30",
          note: "Added prerequisites, explicit units, a bounded arithmetic experiment, worked reasoning and comprehension checks. No human clinical approval claimed.",
        },
      ],
    },
  },
  abgLesson,
  {
    slug: "introduction-to-invasive-ventilation",
    course: "gases-and-ventilation",
    title: "A first look at invasive ventilation",
    level: "advanced",
    minutes: 35,
    access: "free",
    objectives: [
      "Describe what a ventilator is doing in volume- and pressure-targeted breaths.",
      "Explain how predicted body weight differs from actual weight and why the calculation is not a treatment recommendation.",
    ],
    blocks: [
      {
        type: "p",
        text: "An invasive ventilator uses positive pressure to move gas through an artificial airway. With volume control, the pressure needed depends on the volume, flow and the patient’s respiratory mechanics. With pressure control, the delivered volume can change even if the pressure setting stays the same. For example, it can fall when the respiratory system becomes less compliant.",
      },
      {
        type: "p",
        text: "The ARDS Network trial compared ventilation strategies in acute lung injury and ARDS, with the lower-volume group starting at 6 mL per kilogram of predicted body weight. The adult predicted-body-weight equations use height and sex: 50 + 0.91 × (height in centimeters − 152.4) for men, and 45.5 + 0.91 × (height in centimeters − 152.4) for women. These equations estimate a reference weight. The trial population and full protocol matter; this calculation does not establish an appropriate tidal volume for an individual patient.",
      },
      { type: "h", text: "Two pressures worth naming" },
      {
        type: "p",
        text: "Peak inspiratory pressure includes the pressure needed to move gas while it is flowing. Plateau pressure is measured after inspiratory flow stops during a pause. In a passive breath with constant inspiratory flow, divide peak minus plateau by flow in L/s to estimate inspiratory resistance.",
      },
      {
        type: "p",
        text: "For static respiratory-system compliance, divide tidal volume by plateau pressure minus total PEEP. Both pressures need valid zero-flow measurements. Patient effort or a leak can make these estimates unreliable.",
      },
    ],
    terms: [
      {
        term: "PEEP",
        definition:
          "Positive end-expiratory pressure, the pressure left in the airway at the end of expiration.",
      },
      {
        term: "Predicted body weight",
        definition:
          "A height-and-sex estimate used to scale tidal volume in the ARDS Network trial.",
      },
    ],
    clinical: [
      "For the predicted body weight calculation, start by checking the recorded height. The trial used predicted body weight to scale its study protocol in adults with acute lung injury or ARDS.",
    ],
    example: {
      title: "Predicted weight, not a tidal volume order",
      steps: [
        "An adult man who is 180 cm tall.",
        "PBW = 50 + 0.91 × (180 − 152.4) = 75.1 kg.",
        "Six mL per kilogram of that weight is about 451 mL. Whether that volume is appropriate is a clinical question this lesson does not answer.",
      ],
    },
    misconceptions: [
      {
        myth: "Actual body weight is the right denominator for an ARDS Network tidal volume.",
        correction:
          "The trial used predicted body weight from height and sex. Actual weight includes tissue that is not lung.",
      },
    ],
    checks: [
      {
        question: "Plateau pressure is measured when:",
        choices: [
          "Flow is zero during an inspiratory pause",
          "Flow is at its peak",
          "The patient is exhaling as fast as possible",
        ],
        answer: 0,
        explanation:
          "The pause removes the flow-related pressure so the remaining pressure reflects elastic recoil and PEEP.",
      },
    ],
    related: ["mechanics-of-breathing", "arterial-blood-gas-framework"],
    anatomy: ["fma-7394", "text-lung", "text-alveolus"],
    tools: [
      {
        href: "/practice/ventilation",
        label: "Respiratory mechanics laboratory",
      },
      {
        href: "/calculators/predicted-body-weight",
        label: "Predicted body weight",
      },
      { href: "/calculators/static-compliance", label: "Static compliance" },
      { href: "/calculators/airway-resistance", label: "Airway resistance" },
    ],
    references: [
      ardsnet,
      lungs,
      {
        title:
          "Monitoring respiratory mechanics in mechanically ventilated patients",
        source: "Hamilton Medical",
        url: "https://www.hamilton-medical.com/en_GB/Article-page~knowledge-base~6e39d4bb-1ab7-4c46-bc18-83f3e77897f9~Monitoring-respiratory-mechanics-in-mechanically-ventilated-patients~.html",
        published: "2020; updated June 2026",
        accessed: "2026-11-30",
      },
    ],
    editorial: {
      ...teaching,
      version: 2,
      corrections: [
        {
          on: "2026-11-30",
          note: "Clarified ventilation terminology and resistance/compliance measurement assumptions, revised instructional language, and connected the mechanics laboratory. Clinical review remains pending.",
        },
      ],
    },
  },
  {
    slug: "professional-ethics",
    course: "foundations",
    title: "Professional obligations",
    level: "beginner",
    minutes: 20,
    access: "free",
    objectives: [
      "Explain what to document and whom to tell when a measurement conflicts with an assessment.",
      "Distinguish a teaching exercise from a clinical order.",
    ],
    blocks: [
      {
        type: "p",
        text: "Document what you measured, what you did and how the patient responded. If a result conflicts with your assessment, report the discrepancy. The care team can review the patient’s condition and how the measurement was taken before relying on the result.",
      },
      {
        type: "p",
        text: "During clinical training, follow your instructor’s supervision and the facility’s policies. In practice, work within your scope, the applicable laws and the orders for the patient. Use Lung Learn cases and calculations to practice the reasoning you discuss with your team.",
      },
      {
        type: "p",
        text: "Protect patient information when discussing a case for education. If you report a mistake in a lesson, include the page, the wording you want checked and the source that led you to question it. Leave out patient identifiers.",
      },
    ],
    terms: [
      {
        term: "Scope of practice",
        definition:
          "The work a license and a facility actually allow a person to do.",
      },
    ],
    clinical: [
      "In the chart, record the actual measurement and its context. For example, include the support in use when the oxygen saturation was measured.",
    ],
    example: null,
    misconceptions: [
      {
        myth: "If the calculator produced a result, the result is an order.",
        correction:
          "The result is arithmetic. Orders come from a clinician who knows the person.",
      },
    ],
    checks: [
      {
        question:
          "A lesson and a hospital protocol disagree. Which one governs care in that hospital?",
        choices: [
          "The lesson, because it was updated more recently",
          "The hospital protocol and the supervising clinician",
          "Whichever one the student prefers",
        ],
        answer: 1,
        explanation:
          "Lung Learn is an education site. It does not replace a facility's protocol or a clinician's order.",
      },
    ],
    related: ["what-respiratory-therapy-studies"],
    anatomy: [],
    tools: [],
    references: [
      {
        title: "Respiratory Therapists",
        source:
          "U.S. Bureau of Labor Statistics, Occupational Outlook Handbook",
        url: "https://www.bls.gov/ooh/healthcare/respiratory-therapists.htm",
        accessed: "2026-11-23",
        note: "Cited for the occupational context of the work, not as an ethics code.",
      },
      {
        title: "AARC Statement of Ethics and Professional Conduct",
        source: "American Association for Respiratory Care",
        url: "https://www.aarc.org/wp-content/uploads/documents/aarc-statement-of-ethics-and-professional-conduct.pdf",
        accessed: "2026-12-04",
      },
    ],
    editorial: teaching,
  },
];

export function getCourse(slug: string) {
  return courses.find((course) => course.slug === slug);
}

export function lessonsIn(course: string) {
  return lessons.filter((lesson) => lesson.course === course);
}

export function getLesson(course: string, slug: string) {
  return lessons.find(
    (lesson) => lesson.course === course && lesson.slug === slug,
  );
}

export function findLesson(slug: string) {
  return lessons.find((lesson) => lesson.slug === slug);
}

export function lessonByKey(key: string) {
  const slash = key.indexOf("/");
  if (slash <= 0) return undefined;
  return getLesson(key.slice(0, slash), key.slice(slash + 1));
}

export function coursePlace(lesson: Lesson) {
  const group = lessonsIn(lesson.course);
  const index = group.findIndex((item) => item.slug === lesson.slug);
  return {
    index,
    total: group.length,
    previous: index > 0 ? group[index - 1] : undefined,
    next: index >= 0 && index < group.length - 1 ? group[index + 1] : undefined,
  };
}
