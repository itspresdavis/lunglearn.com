import { abgLesson } from "@/content/abg-lesson";
import type { LessonCheckItem } from "@/lib/lesson-feedback";
import type { EditorialRecord, Reference } from "@/lib/editorial";
import type { Block } from "@/content/career";

const openstax: Reference = {
  title: "Anatomy and Physiology 2e",
  source: "OpenStax",
  url: "https://openstax.org/details/books/anatomy-and-physiology-2e",
  accessed: "2026-11-23",
};

const lungs: Reference = {
  title: "Anatomy and Physiology 2e, The Lungs",
  source: "OpenStax",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs",
  accessed: "2026-11-23",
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
      "What the profession studies, the language it uses, and the obligations that come with the license.",
  },
  {
    slug: "cardiopulmonary",
    title: "Cardiopulmonary anatomy and physiology",
    level: "beginner",
    summary: "The airway, the lungs, and the mechanics of a quiet breath.",
  },
  {
    slug: "gases-and-ventilation",
    title: "Gases, blood, and ventilation",
    level: "intermediate",
    summary:
      "Oxygen content, blood gases, and a first look at invasive ventilation.",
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
        text: "Respiratory therapists care for people who have breathing or other cardiopulmonary problems. Their work can include assessing patients, performing breathing tests, giving prescribed therapies, monitoring responses and teaching people how to use respiratory equipment. Many work in hospitals; others work in settings such as physicians’ offices or home care.",
      },
      { type: "h", text: "Working as part of a care team" },
      {
        type: "p",
        text: "Respiratory therapists bring specialized knowledge of breathing, gas exchange and respiratory equipment to a team that may also include nurses, physicians and other professionals. Team members share observations and coordinate care. Responsibilities depend on the setting, the clinician’s qualifications, and applicable law and institutional policy.",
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
      title: "Example: sharing an observation",
      steps: [
        "A respiratory therapist assesses a patient and notices a change in breathing during a scheduled visit.",
        "The therapist communicates the observation to the appropriate members of the care team and documents it according to local policy.",
        "The team considers the observation alongside the rest of the assessment. Individual responsibilities and next steps depend on the situation and applicable policies.",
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
        text: "Medical terms often combine Greek or Latin word parts. Pulmo- refers to the lung. Pneumo- can refer to air or lung, so the surrounding word matters: pneumothorax and pneumonia describe different conditions. The ending -itis means inflammation, and -ectomy means removal. Brady- means slow; tachy- means fast. Hypo- means below or reduced, while hyper- means above or increased.",
      },
      {
        type: "p",
        text: "Hypoxemia refers to an abnormally low arterial oxygen partial pressure (PaO2). Hypoxia means inadequate oxygen at the tissue level. Oxygen content is a different measurement: it describes the amount of oxygen in a volume of blood, most of which is bound to hemoglobin. Anemia can reduce oxygen content even when PaO2 is normal, and reduced oxygen content or perfusion can contribute to tissue hypoxia. A normal PaO2 alone does not establish adequate tissue oxygen delivery.",
      },
      { type: "h", text: "Ventilation and oxygenation" },
      {
        type: "p",
        text: "Ventilation is the movement of gas into and out of the lungs. Oxygenation describes oxygen entering the blood; it depends on gas exchange as well as inspired oxygen. A person can have impaired oxygenation despite substantial breathing, for example when ventilation and blood flow are poorly matched. Oxygenation and carbon dioxide elimination are related but distinct: an oxygen measurement alone does not establish whether ventilation is adequate.",
      },
    ],
    terms: [
      {
        term: "Hypoxemia",
        definition:
          "An abnormally low arterial oxygen partial pressure, measured as PaO2.",
      },
      {
        term: "Hypoxia",
        definition: "Inadequate oxygen at the tissue level.",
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
      "Write the number and the unit. “Oxygen was low” is not a result a colleague can use.",
    ],
    example: {
      title: "Reading a phrase",
      steps: [
        "“Tachypnea with hypoxemia” says the rate is high and the blood oxygen is low.",
        "It does not say why, and it does not say which device to reach for.",
      ],
    },
    misconceptions: [
      {
        myth: "Saturation and PaO2 are the same fact.",
        correction:
          "Arterial oxygen saturation describes the proportion of hemoglobin oxygen-binding sites occupied by oxygen. PaO2 is the partial pressure of dissolved oxygen. They are related by the oxygen-hemoglobin dissociation curve, but they are different measurements and are not interchangeable.",
      },
      {
        myth: "A normal PaO2 guarantees normal oxygen content and delivery.",
        correction:
          "Hemoglobin concentration affects oxygen content, while blood flow also affects delivery. Anemia or reduced perfusion can therefore limit tissue oxygen delivery despite a normal PaO2.",
      },
    ],
    checks: [
      {
        question: "Which pair is the accurate distinction?",
        choices: [
          "Hypoxemia is tissue oxygen; hypoxia is the PaO2.",
          "Hypoxemia refers to low arterial oxygen partial pressure; hypoxia refers to inadequate tissue oxygen.",
          "The two words are synonyms and may be swapped in a chart.",
        ],
        answer: 1,
        explanation:
          "Hypoxemia concerns arterial oxygen partial pressure. Hypoxia concerns inadequate oxygen in tissues and can occur for reasons beyond a low PaO2.",
        choiceRationales: [
          "These definitions are reversed: hypoxemia concerns arterial oxygen and hypoxia concerns the tissues.",
          "The terms distinguish the arterial oxygen measurement from oxygen availability at the tissue level.",
          "The terms describe different problems; tissue hypoxia can occur without a low PaO2.",
        ],
        reference: {
          label: "Measurement of gas exchange",
          href: "https://www.merckmanuals.com/professional/pulmonary-disorders/tests-of-pulmonary-function-pft/measurement-of-gas-exchange",
        },
      },
      {
        question:
          "A fictional sample has a normal PaO2 but a low hemoglobin concentration. What can you conclude from the PaO2 alone?",
        choices: [
          "The oxygen content and tissue delivery must be normal.",
          "Arterial oxygen partial pressure is normal; oxygen content and delivery require additional information.",
          "The sample proves the patient has tissue hypoxia.",
        ],
        answer: 1,
        explanation:
          "A normal PaO2 does not measure hemoglobin-bound oxygen or blood flow. Low hemoglobin can lower oxygen content despite a normal PaO2, but this information alone does not establish tissue hypoxia.",
        choiceRationales: [
          "Hemoglobin affects oxygen content, and blood flow affects oxygen delivery; PaO2 alone does not establish either.",
          "PaO2 describes oxygen partial pressure. Assess hemoglobin and other factors to interpret content and delivery.",
          "The information raises a concern about oxygen content but does not by itself establish tissue hypoxia.",
        ],
        reference: {
          label: "Oxygen transport",
          href: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases",
        },
      },
    ],
    related: [
      "what-respiratory-therapy-studies",
      "oxygen-content-and-delivery",
    ],
    anatomy: ["text-alveolus"],
    tools: [],
    references: [
      openstax,
      {
        title: "Measurement of Gas Exchange",
        source: "Merck Manual Professional Edition",
        url: "https://www.merckmanuals.com/professional/pulmonary-disorders/tests-of-pulmonary-function-pft/measurement-of-gas-exchange",
        accessed: "2026-12-02",
      },
      {
        title: "Transport of Gases",
        source: "OpenStax, Anatomy and Physiology 2e",
        url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases",
        accessed: "2026-12-02",
      },
    ],
    editorial: {
      ...teaching,
      version: 2,
      corrections: [
        {
          on: "2026-12-02",
          note: "Corrected the distinction between hypoxemia, oxygen content, and tissue hypoxia; expanded the explanation and knowledge checks. Clinical review remains pending.",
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
      "Trace conducting airways separately from gas-exchange regions.",
      "Name the carina and the two main bronchi without inventing a depth for a tube.",
    ],
    blocks: [
      {
        type: "p",
        text: "Air enters through the nose or the mouth. The nose warms, humidifies, and filters. The pharynx is a shared corridor for air and food. The larynx guards the opening to the trachea and holds the vocal folds. Below the cricoid cartilage, the trachea is a stack of C-shaped cartilages with a soft posterior wall against the esophagus.",
      },
      {
        type: "p",
        text: "The trachea ends at the carina, where it divides. The right main bronchus is wider, shorter, and more vertical. The left is longer and more horizontal. Lobar bronchi, then segmental bronchi, then smaller bronchi and bronchioles follow. Gas exchange begins as alveoli appear, in respiratory bronchioles and alveolar ducts, and it is the work of the alveolar region. Cartilage disappears as the airways get small. Smooth muscle does not, which is why a bronchiole can narrow.",
      },
      { type: "h", text: "What the model on this site actually contains" },
      {
        type: "p",
        text: "The thoracic model includes a trachea, both main bronchi, many segmental bronchi, laryngeal cartilages, and the diaphragm, taken from BodyParts3D. It does not include lung tissue, pleura, or alveoli. Those structures have text records. A schematic of an alveolus is labeled as a schematic. Treating the bronchial tree as if it were the lung would be a mistake the site is built to avoid.",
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
      "A tube past the carina into the right main bronchus leaves the left lung unventilated. Listen and look. Do not trust a centimeter mark alone.",
    ],
    example: {
      title: "Why the right side",
      steps: [
        "The right main bronchus continues the line of the trachea more closely than the left.",
        "An object that falls down the airway, or a tube that is pushed too far, more often follows that line.",
        "More often is a statement about anatomy, not a guarantee about the person in front of you.",
      ],
    },
    misconceptions: [
      {
        myth: "The entire lung is visible once the bronchi are on the screen.",
        correction:
          "Bronchi are airways. The lung parenchyma and the pleura are separate structures, and they are absent from the current mesh set.",
      },
    ],
    checks: [
      {
        question: "Which description of the main bronchi is the usual one?",
        choices: [
          "The left is shorter and more vertical.",
          "The right is shorter, wider, and more vertical.",
          "They are symmetrical.",
        ],
        answer: 1,
        explanation:
          "The right main bronchus is the shorter, wider, more vertical of the two.",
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
    references: [lungs, openstax],
    editorial: teaching,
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
        text: "A breath depends on two related questions: what creates the pressure difference that moves air, and how readily does the respiratory system expand as air enters? Compliance and resistance describe different parts of that work.",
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
      "State whether you mean oxygen pressure, saturation, content or delivery; the units describe different quantities.",
      "Content combines a hemoglobin-bound term with a dissolved term. Declare your constants and convert percent saturation to a fraction.",
      "Delivery adds blood flow to the calculation. A saturation alone cannot supply hemoglobin or cardiac output.",
    ],
    experiment: "oxygen-transport",
    access: "free",
    objectives: [
      "Calculate arterial oxygen content with the constants this site declares.",
      "Explain why saturation alone misses anemia and cardiac output.",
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
        text: "Delivery to the tissues is content times cardiac output, with a factor of 10 to convert dL to L. A saturation of 100 percent and a hemoglobin of 6 g/dL is not the same delivery as a saturation of 100 percent and a hemoglobin of 14. A normal content and a cardiac output of 2 L/min is not the same delivery as a cardiac output of 5. The pulse oximeter cannot see either problem.",
      },
      {
        type: "note",
        text: "The calculator will not tell you to transfuse or to start a drug. It will do arithmetic and list the assumptions.",
      },
    ],
    terms: [
      { term: "CaO2", definition: "Arterial oxygen content." },
      {
        term: "DO2",
        definition: "Oxygen delivery, content times cardiac output.",
      },
    ],
    clinical: [
      "Read hemoglobin and cardiac output before you declare that oxygenation is fine because the saturation is 98 percent.",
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
          "FiO2 raises PaO2 and, if saturation was low, the bound portion. It does not raise hemoglobin or cardiac output.",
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
      openstax,
      {
        title: "22.5 Transport of Gases",
        source: "OpenStax, Anatomy and Physiology 2e",
        url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases",
        accessed: "2026-11-30",
        note: "Supports the distinction between hemoglobin-bound and dissolved oxygen and the definition of saturation. The interactive arithmetic retains the site’s declared 1.34 and 0.0031 conventions; independent clinical review remains required.",
      },
    ],
    editorial: {
      ...teaching,
      version: 3,
      corrections: [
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
      "Compare what is targeted and what must be observed in volume- and pressure-controlled breaths.",
      "Distinguish peak pressure, plateau pressure, and total PEEP in a passive breath.",
      "Explain how predicted body weight was used in the ARDS Network trial without treating the calculation as a prescription.",
    ],
    prerequisites: ["mechanics-of-breathing"],
    takeaways: [
      "A target is not proof of what was delivered. Compare the set variables with measured volume, pressure, flow, and the patient’s condition.",
      "Peak and plateau pressures provide different information; measurement conditions matter.",
      "Predicted body weight and a trial protocol provide context, not an individual ventilator order.",
    ],
    blocks: [
      {
        type: "p",
        text: "A ventilator can support breathing by delivering gas under positive pressure through an artificial airway. To understand a breath, first ask what the ventilator is targeting, then look at what actually happened: delivered and exhaled volume, pressure, flow, and the patient's response. A displayed setting alone cannot tell you whether support is adequate.",
      },
      { type: "h", text: "What is controlled, and what can change?" },
      {
        type: "p",
        text: "In a simplified volume-controlled breath, the ventilator targets a volume delivery pattern; the airway pressure needed to deliver it varies with flow, resistance, compliance, and patient effort. A leak, pressure limit, or interrupted breath can affect the volume actually delivered. Compare the set volume with monitored values rather than assuming they match.",
      },
      {
        type: "p",
        text: "In a simplified pressure-controlled breath, inspiratory pressure and timing are controlled; delivered tidal volume can change with resistance, compliance, patient effort, and the time available for inspiration. Check the measured volume instead of assuming the same pressure produces the same breath every time. Actual controls and limits depend on the mode and ventilator.",
      },
      {
        type: "p",
        text: "The variable being controlled is different from the trigger. A trigger starts inspiration, and it may be a patient effort or a time signal depending on the mode. The cycle ends inspiration and begins expiration. These terms help describe a breath, but they do not describe every feature of a ventilator mode.",
      },
      { type: "h", text: "Read peak and plateau pressure together" },
      {
        type: "p",
        text: "Peak inspiratory pressure is the highest airway pressure during inspiration. During a passive, constant-flow breath, it includes pressure associated with airflow resistance as well as the pressure needed to expand the respiratory system above end-expiratory pressure. A peak pressure alone does not identify the cause of a change.",
      },
      {
        type: "p",
        text: "Plateau pressure is measured at the airway opening during an end-inspiratory pause after flow stops. Under suitable passive conditions, it reflects elastic pressure of the lung and chest wall plus total PEEP. The peak-to-plateau difference contains a flow-related component. An estimate of resistance also requires the inspiratory flow in liters per second; it includes the artificial airway. Patient effort, leaks, flow pattern, and measurement technique can limit interpretation.",
      },
      {
        type: "p",
        text: "For comparable passive breaths with the same delivered volume, flow, and total PEEP, a larger peak-to-plateau difference suggests a larger flow-related pressure component. A plateau change can reflect a change in respiratory-system mechanics or measurement conditions. Neither pattern proves a specific cause; assess the entire situation.",
      },
      { type: "h", text: "How predicted body weight was used in a trial" },
      {
        type: "p",
        text: "The ARDS Network trial compared ventilation strategies in adults with acute lung injury or ARDS. Its lower-volume strategy targeted 6 mL per kilogram of predicted body weight, with adjustments specified in the study protocol. The adult equations in that trial use height and sex: 50 + 0.91 × (height in centimeters − 152.4) for men, and 45.5 + 0.91 × (height in centimeters − 152.4) for women. The trial population and full protocol matter; a calculated volume is not a patient-specific recommendation.",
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
      {
        term: "Trigger",
        definition: "The signal that starts the inspiratory phase of a breath.",
      },
      {
        term: "Plateau pressure",
        definition:
          "Airway pressure measured during an end-inspiratory pause after flow has stopped, under suitable passive conditions.",
      },
    ],
    clinical: [
      "These simplified examples do not prescribe settings or identify the cause of an alarm. Interpret measurements alongside the patient, circuit, mode, and local protocols.",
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
      {
        myth: "A pressure-controlled breath always delivers the same tidal volume.",
        correction:
          "Delivered volume can change as mechanics, effort, or inspiratory time change. It must be observed.",
      },
      {
        myth: "A high peak pressure by itself proves poor compliance.",
        correction:
          "Peak pressure also includes a flow-related pressure component. A suitable plateau measurement and the measurement conditions add context.",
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
          "When flow has stopped during an appropriate passive pause, plateau pressure reflects elastic pressure of the respiratory system and total PEEP.",
        choiceRationales: [
          "A passive end-inspiratory pause allows flow to stop before the plateau is read.",
          "Pressure measured during peak flow includes a flow-related component; it is not the plateau measurement.",
          "An expiratory flow measurement is not an end-inspiratory plateau measurement.",
        ],
        reference: {
          label: "Study of respiratory mechanics measurements",
          href: "https://pubmed.ncbi.nlm.nih.gov/36581716/",
        },
      },
      {
        question:
          "During a simplified pressure-controlled breath, which observation is especially important because it can change as mechanics change?",
        choices: [
          "Delivered tidal volume",
          "The patient’s height",
          "The units used for pressure",
        ],
        answer: 0,
        explanation:
          "With pressure and timing controlled, the delivered volume can change when respiratory mechanics or effort changes.",
        choiceRationales: [
          "Volume is a measured outcome that can change with mechanics, timing, and effort.",
          "Height can inform predicted body weight, but it does not show the volume delivered in a breath.",
          "Pressure units must be understood, but they do not indicate the delivered tidal volume.",
        ],
        reference: {
          label: "Bench evaluation of pressure and volume ventilation",
          href: "https://pubmed.ncbi.nlm.nih.gov/21352662/",
        },
      },
      {
        question:
          "A passive teaching breath is comparable to the prior breath in volume, flow, and total PEEP. Peak pressure rises while plateau remains unchanged. What is supported by these observations?",
        choices: [
          "The flow-related pressure component is larger; its cause needs further assessment.",
          "The plateau proves compliance has decreased.",
          "The pressure change identifies a particular diagnosis.",
        ],
        answer: 0,
        explanation:
          "With the stated conditions held comparable, a larger peak-to-plateau difference points to a larger flow-related component, not a specific diagnosis.",
        choiceRationales: [
          "The peak-to-plateau difference is larger under the stated conditions, but the numbers alone do not identify its cause.",
          "Plateau has not risen in this example; peak pressure alone is not a compliance measurement.",
          "Several factors can affect the pressure difference. The observation alone cannot establish a diagnosis.",
        ],
        reference: {
          label: "Study of respiratory mechanics measurements",
          href: "https://pubmed.ncbi.nlm.nih.gov/36581716/",
        },
      },
      {
        question:
          "What does the predicted-body-weight example tell you about a particular patient's ventilator settings?",
        choices: [
          "It gives a trial-based calculation, but it does not prescribe a setting for that patient.",
          "It determines the correct setting for every ventilated adult.",
          "It is calculated from the patient's actual body weight alone.",
        ],
        answer: 0,
        explanation:
          "The trial used predicted body weight in a specific study population and protocol. The arithmetic alone does not prescribe care.",
        choiceRationales: [
          "The trial context and full clinical assessment matter; arithmetic by itself is not an order.",
          "One trial-based calculation does not establish a setting for every patient.",
          "The trial's predicted body weight equations use height and sex, not actual body weight alone.",
        ],
        reference: {
          label: "ARDS Network trial",
          href: "https://pubmed.ncbi.nlm.nih.gov/10793162/",
        },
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
          "A novel method to calculate compliance and airway resistance in ventilated patients",
        source: "Intensive Care Medicine Experimental",
        url: "https://pubmed.ncbi.nlm.nih.gov/36581716/",
        published: "2022",
        accessed: "2026-12-02",
      },
      {
        title:
          "Performance of current intensive care unit ventilators during pressure and volume ventilation",
        source: "Respiratory Care",
        url: "https://pubmed.ncbi.nlm.nih.gov/21352662/",
        published: "2011",
        accessed: "2026-12-02",
      },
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
      version: 3,
      corrections: [
        {
          on: "2026-11-30",
          note: "Clarified ventilation terminology and resistance/compliance measurement assumptions, revised instructional language, and connected the mechanics laboratory. Clinical review remains pending.",
        },
        {
          on: "2026-12-02",
          note: "Expanded the explanation of controlled variables, measured pressure patterns, and the limits of trial-based calculations; added answer-specific knowledge checks. Clinical review remains pending.",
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
      "Separate education on this site from an order for a patient.",
      "Name the duty to speak up about a number that does not make sense.",
    ],
    blocks: [
      {
        type: "p",
        text: "A respiratory therapist handles information that can hurt someone if it is casual: blood gases, ventilator settings, and the story a family tells at two in the morning. The duty is ordinary. Record what you did. Do not record what you meant to do. If a number disagrees with the person in the bed, believe that you might be the one who is wrong and check the sample, the device, and the patient before you build a theory.",
      },
      {
        type: "p",
        text: "This website is not a medical device and it is not a covering clinician. Calculators refuse to produce an order. Simulations use fictional people and say so. If you are a student, your clinical instructor and the hospital's protocol outrank a lesson. If you are licensed, your own scope and the patient's physician outrank it too.",
      },
      {
        type: "p",
        text: "There is also a duty to the next reader of this site. If a page is wrong, use the correction link. The editorial queue can unpublish a page. Leaving a known error up because it is useful for an examination is not a kindness.",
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
      "An educational example that uses round numbers is not a chart you can copy.",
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
