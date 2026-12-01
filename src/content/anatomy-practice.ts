import type {
  AnatomyPracticeChoice,
  AnatomyPracticeQuestion,
} from "@/lib/anatomy-practice";
import type { EditorialRecord, Reference } from "@/lib/editorial";
import { getAnatomy } from "@/content/anatomy";

/** Reuse the current sourced record rather than inventing a second teaching text. */
export function anatomySelectionDescription(mesh: string): string | null {
  const record = getAnatomy(mesh.replace("FMA", "fma-"));
  if (!record) return null;
  if (record.function) return record.function;
  return record.location.startsWith("This record is the BodyParts3D")
    ? null
    : record.location;
}

export const anatomyPracticeSources: Reference[] = [
  {
    title:
      "Anatomy and Physiology 2e, Organs and Structures of the Respiratory System",
    source: "OpenStax",
    url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system",
    accessed: "2026-11-30",
  },
  {
    title: "Anatomy and Physiology 2e, The Process of Breathing",
    source: "OpenStax",
    url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing",
    accessed: "2026-11-30",
  },
];

export const anatomyPracticeActivity = {
  title: "Anatomy practice",
  href: "/atlas?mode=practice",
  references: anatomyPracticeSources,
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
};

function choices(
  values: [id: string, label: string, rationale: string][],
): AnatomyPracticeChoice[] {
  return values.map(([id, label, rationale]) => ({ id, label, rationale }));
}

function question(
  value: Omit<
    AnatomyPracticeQuestion,
    "version" | "editorial" | "references" | "related"
  >,
): AnatomyPracticeQuestion {
  return {
    ...value,
    version: 1,
    references: [anatomyPracticeSources[value.topic === "breathing" ? 1 : 0]],
    related: [
      {
        label: "Read the anatomy record",
        href: `/atlas/${value.targetMesh.replace("FMA", "fma-")}`,
      },
    ],
    editorial: {
      status: "clinical_review_required",
      version: 1,
      contentClass: "clinical_education",
      author: "LungLearn editorial desk",
      reviewer: null,
      reviewedOn: null,
      publishedOn: null,
      corrections: [],
    },
  };
}

/** Original teaching questions. Source verification is not clinical approval. */
export const anatomyPracticeQuestions: AnatomyPracticeQuestion[] = [
  question({
    id: "anatomy-visual-trachea",
    kind: "visual",
    topic: "airways",
    objective: "Recognize the central airway above the main bronchi.",
    targetMesh: "FMA7394",
    prompt: "Which structure is highlighted?",
    choices: choices([
      [
        "trachea",
        "Trachea",
        "The trachea is the single central airway before the bronchial split.",
      ],
      [
        "left-bronchus",
        "Left main bronchus",
        "The left main bronchus begins below the split and travels toward the left lung.",
      ],
      [
        "diaphragm",
        "Diaphragm",
        "The diaphragm is a broad muscle at the base of the thorax, not a conducting airway.",
      ],
    ]),
    answer: "trachea",
    alternative: {
      prompt: "Which description locates the trachea?",
      choices: choices([
        [
          "central",
          "Between the larynx and the main bronchial split",
          "The trachea connects the larynx with the right and left main bronchi.",
        ],
        [
          "base",
          "A muscle separating the chest from the abdomen",
          "That describes the diaphragm rather than an airway.",
        ],
        [
          "exchange",
          "Microscopic air sacs where gases cross into blood",
          "That describes alveoli, beyond the conducting airways.",
        ],
      ]),
      answer: "central",
    },
    hint: "Look for the single central tube before it divides.",
    explanation:
      "Follow the airway downward from the larynx. The trachea then divides into the two main bronchi.",
  }),
  question({
    id: "anatomy-visual-right-main",
    kind: "visual",
    topic: "airways",
    objective: "Distinguish a main bronchus from the trachea and larynx.",
    targetMesh: "FMA68418",
    prompt: "Which structure is highlighted?",
    choices: choices([
      [
        "trachea",
        "Trachea",
        "The trachea is above the division into the two main bronchi.",
      ],
      [
        "right",
        "Right main bronchus",
        "This is the main bronchial branch toward the model's right lung.",
      ],
      [
        "cricoid",
        "Cricoid cartilage",
        "The cricoid cartilage is a laryngeal ring above the trachea.",
      ],
    ]),
    answer: "right",
    alternative: {
      prompt: "What does the word 'right' mean in 'right main bronchus'?",
      choices: choices([
        [
          "anatomical",
          "The person's right side, regardless of the viewing angle",
          "Anatomical right refers to the person being viewed, not the observer.",
        ],
        [
          "screen",
          "The right side of the screen at every viewing angle",
          "Rotating a model changes its screen position without changing anatomical right.",
        ],
        [
          "air",
          "The direction of airflow during inspiration",
          "Right and left describe sides; air can move in either direction through either bronchus.",
        ],
      ]),
      answer: "anatomical",
    },
    hint: "Anatomical right belongs to the model, not the observer.",
    explanation:
      "The right main bronchus branches from the trachea toward the right lung. Rotation changes the screen position, not its anatomical side.",
  }),
  question({
    id: "anatomy-visual-diaphragm",
    kind: "visual",
    topic: "breathing",
    objective: "Recognize the main muscle of quiet inspiration.",
    targetMesh: "FMA13295",
    prompt: "Which structure is highlighted at the base of the chest?",
    choices: choices([
      [
        "epiglottis",
        "Epiglottis",
        "The epiglottis is a small laryngeal cartilage in the neck.",
      ],
      [
        "trachea",
        "Trachea",
        "The trachea is a conducting airway, not the muscle beneath the lungs.",
      ],
      [
        "diaphragm",
        "Diaphragm",
        "The diaphragm is the broad, dome-shaped muscle beneath the lungs.",
      ],
    ]),
    answer: "diaphragm",
    alternative: {
      prompt: "Which description identifies the diaphragm's location?",
      choices: choices([
        [
          "larynx",
          "A cartilage at the entrance to the larynx",
          "That describes the epiglottis, well above the chest.",
        ],
        [
          "floor",
          "A muscle between the thoracic and abdominal cavities",
          "The diaphragm forms the muscular boundary beneath the thoracic cavity.",
        ],
        [
          "branch",
          "An airway between the trachea and a lung",
          "That describes a main bronchus, not a breathing muscle.",
        ],
      ]),
      answer: "floor",
    },
    hint: "Compare its broad shape with the narrow airways above it.",
    explanation:
      "The diaphragm separates the chest and abdomen. Its contraction helps enlarge the thoracic cavity during inspiration.",
  }),
  question({
    id: "anatomy-locate-left-main",
    kind: "locate",
    topic: "airways",
    objective: "Locate the left main bronchus using anatomical orientation.",
    targetMesh: "FMA7396",
    prompt:
      "Select the left main bronchus on the model, then check your selection.",
    choices: [],
    answer: "FMA7396",
    alternative: {
      prompt:
        "Starting at the trachea, which route leads toward the left lung?",
      choices: choices([
        [
          "left",
          "Through the left main bronchus after the bronchial split",
          "The left main bronchus carries air between the trachea and left lung.",
        ],
        [
          "right",
          "Through the right main bronchus and then across the chest",
          "The right main bronchus leads toward the right lung, not across to the left.",
        ],
        [
          "muscle",
          "Through the diaphragm",
          "The diaphragm moves during breathing but is not an air passage.",
        ],
      ]),
      answer: "left",
    },
    hint: "Find the bronchial split first. Follow the branch toward the model's left side.",
    explanation:
      "The left main bronchus begins at the tracheal division and leads toward the left lung. Use the Front camera view to compare the main bronchi.",
  }),
  question({
    id: "anatomy-locate-cricoid",
    kind: "locate",
    topic: "airways",
    objective: "Locate the inferior laryngeal cartilage above the trachea.",
    targetMesh: "FMA9615",
    prompt:
      "Select the cricoid cartilage on the model, then check your selection.",
    choices: [],
    answer: "FMA9615",
    alternative: {
      prompt:
        "Where is the cricoid cartilage relative to the thyroid cartilage and trachea?",
      choices: choices([
        [
          "below",
          "Below the thyroid cartilage and above the trachea",
          "The cricoid forms the inferior part of the larynx, just above the trachea.",
        ],
        [
          "bronchi",
          "At the division into the main bronchi",
          "The bronchial split is farther down the airway than the laryngeal cartilages.",
        ],
        [
          "abdomen",
          "Below the diaphragm",
          "The cricoid is in the neck, not the abdomen.",
        ],
      ]),
      answer: "below",
    },
    hint: "Look for a ring just below the larger thyroid cartilage.",
    explanation:
      "The cricoid cartilage forms a ring at the lower larynx. The trachea continues below it.",
  }),
  question({
    id: "anatomy-locate-epiglottis",
    kind: "locate",
    topic: "airways",
    objective: "Locate the cartilage associated with the laryngeal inlet.",
    targetMesh: "FMA55130",
    prompt: "Select the epiglottis on the model, then check your selection.",
    choices: [],
    answer: "FMA55130",
    alternative: {
      prompt: "Which statement best describes the epiglottis?",
      choices: choices([
        [
          "ring",
          "A ring at the bottom of the larynx",
          "That describes the cricoid cartilage.",
        ],
        [
          "inlet",
          "A cartilage near the laryngeal inlet that moves during swallowing",
          "The epiglottis helps protect the airway as part of the swallowing mechanism.",
        ],
        [
          "split",
          "The point where the trachea divides",
          "The tracheal division is the carina, farther down the airway.",
        ],
      ]),
      answer: "inlet",
    },
    hint: "Look above the thyroid and cricoid cartilages, near the entrance to the larynx.",
    explanation:
      "The epiglottis lies near the laryngeal inlet. Its movement is one part of airway protection during swallowing.",
  }),
  question({
    id: "anatomy-relationship-airway-order",
    kind: "relationship",
    topic: "airways",
    objective: "Put the modeled central airway structures in order.",
    targetMesh: "FMA7394",
    prompt: "Which sequence follows inspired air through these structures?",
    choices: choices([
      [
        "order",
        "Larynx → trachea → main bronchi",
        "The trachea lies between the larynx and the main bronchi.",
      ],
      [
        "reverse",
        "Main bronchi → larynx → trachea",
        "This places the larynx between bronchi and trachea, which is not their anatomical order.",
      ],
      [
        "muscle",
        "Larynx → diaphragm → main bronchi",
        "The diaphragm changes chest volume; inspired air does not pass through its muscle.",
      ],
    ]),
    answer: "order",
    hint: "Start in the neck and follow the central airway downward.",
    explanation:
      "Air passes through the larynx into the trachea, then into a main bronchus. Further branching continues inside the lungs.",
  }),
  question({
    id: "anatomy-relationship-main-branches",
    kind: "relationship",
    topic: "airways",
    objective: "Identify the two branches immediately below the trachea.",
    targetMesh: "FMA68418",
    prompt: "What does the trachea divide into?",
    choices: choices([
      [
        "sacs",
        "Two alveoli",
        "Alveoli are microscopic gas-exchange spaces reached after many smaller airway branches.",
      ],
      [
        "bronchi",
        "Right and left main bronchi",
        "Each main bronchus leads toward its corresponding lung.",
      ],
      [
        "vessels",
        "A pulmonary artery and a pulmonary vein",
        "Pulmonary vessels carry blood and do not branch from the tracheal airway.",
      ],
    ]),
    answer: "bronchi",
    hint: "Distinguish an air passage from a blood vessel.",
    explanation:
      "The trachea divides into the main bronchi. Airway branching and pulmonary blood flow are separate anatomical pathways.",
  }),
  question({
    id: "anatomy-relationship-laryngeal-cartilage",
    kind: "relationship",
    topic: "airways",
    objective: "Distinguish the thyroid cartilage from the cricoid cartilage.",
    targetMesh: "FMA55099",
    prompt:
      "Which laryngeal cartilage is the larger anterior structure above the cricoid?",
    choices: choices([
      [
        "thyroid",
        "Thyroid cartilage",
        "The thyroid cartilage forms the larger anterior part of the laryngeal framework.",
      ],
      [
        "tracheal",
        "A tracheal cartilage",
        "Tracheal cartilages support the airway below the larynx.",
      ],
      [
        "diaphragm",
        "Diaphragm",
        "The diaphragm is a thoracic muscle, not a laryngeal cartilage.",
      ],
    ]),
    answer: "thyroid",
    hint: "The laryngeal prominence is part of this cartilage.",
    explanation:
      "The thyroid cartilage lies above the cricoid. Both belong to the laryngeal framework, rather than the bronchial tree.",
  }),
  question({
    id: "anatomy-function-trachea",
    kind: "function",
    topic: "airways",
    objective: "Distinguish conducting airways from gas-exchange structures.",
    targetMesh: "FMA7394",
    prompt: "What is the trachea's main role in breathing?",
    choices: choices([
      [
        "exchange",
        "Exchange oxygen directly with pulmonary capillary blood",
        "Gas exchange occurs in the respiratory zone, not across the tracheal wall.",
      ],
      [
        "conduct",
        "Conduct air between the larynx and main bronchi",
        "The trachea provides a supported air passage in the conducting zone.",
      ],
      [
        "pump",
        "Contract to enlarge the thoracic cavity",
        "The diaphragm and other breathing muscles change thoracic volume.",
      ],
    ]),
    answer: "conduct",
    hint: "Think about where gas exchange actually occurs.",
    explanation:
      "The trachea conducts air. Delivering air to smaller airways is different from transferring gases between alveoli and blood.",
  }),
  question({
    id: "anatomy-function-diaphragm",
    kind: "function",
    topic: "breathing",
    objective: "Connect diaphragm contraction with thoracic expansion.",
    targetMesh: "FMA13295",
    prompt:
      "During quiet inspiration, what happens as the diaphragm contracts?",
    choices: choices([
      [
        "up",
        "It moves upward and reduces thoracic volume",
        "Upward movement with reduced volume does not describe normal diaphragm contraction during inspiration.",
      ],
      [
        "exchange",
        "It exchanges oxygen through its muscle fibers",
        "Gas exchange takes place in the lungs, not through diaphragm muscle fibers.",
      ],
      [
        "down",
        "It moves downward and increases thoracic volume",
        "Contraction lowers the diaphragm and enlarges the thoracic cavity.",
      ],
    ]),
    answer: "down",
    hint: "A larger thoracic volume helps lower alveolar pressure relative to the atmosphere.",
    explanation:
      "Diaphragm contraction increases thoracic volume. The associated fall in alveolar pressure allows air to flow inward.",
  }),
  question({
    id: "anatomy-function-tracheal-support",
    kind: "function",
    topic: "airways",
    objective: "Explain why tracheal cartilage matters to airway structure.",
    targetMesh: "FMA7394",
    prompt: "What do the trachea's C-shaped cartilages mainly provide?",
    choices: choices([
      [
        "support",
        "Structural support for the airway",
        "Cartilage helps the trachea remain open while allowing some flexibility.",
      ],
      [
        "blood",
        "A route for blood from the right ventricle",
        "Blood follows pulmonary vessels; the tracheal lumen carries air.",
      ],
      [
        "diffusion",
        "The main surface for oxygen diffusion",
        "The alveolar-capillary region supplies the main gas-exchange surface.",
      ],
    ]),
    answer: "support",
    hint: "Consider what keeps a conducting airway open.",
    explanation:
      "The tracheal wall needs support as air moves through it. Its cartilage is a structural feature, not a gas-exchange membrane.",
  }),
  question({
    id: "anatomy-care-conduction-exchange",
    kind: "respiratory-care",
    topic: "airways",
    objective: "Recognize a limitation of a gross airway model.",
    targetMesh: "FMA7396",
    prompt:
      "A learner can see the trachea and main bronchi. What additional region is needed to study the main gas-exchange surface?",
    choices: choices([
      [
        "cartilage",
        "The laryngeal cartilages",
        "These support the upper airway but do not provide the main gas-exchange surface.",
      ],
      [
        "alveolar",
        "The alveolar-capillary region",
        "This is where gases move between air spaces and pulmonary capillary blood.",
      ],
      [
        "diaphragm",
        "The diaphragm's central tendon",
        "The diaphragm helps ventilation but is not the alveolar gas-exchange surface.",
      ],
    ]),
    answer: "alveolar",
    hint: "Moving air and exchanging gases are different parts of respiratory function.",
    explanation:
      "This gross thoracic model shows conducting airways. It does not include microscopic alveolar geometry, so it cannot show the gas-exchange barrier in 3D.",
  }),
  question({
    id: "anatomy-care-airway-clearance",
    kind: "respiratory-care",
    topic: "airways",
    objective: "Relate airway lining to the movement of trapped material.",
    targetMesh: "FMA7394",
    prompt:
      "What do mucus and cilia in the conducting airways help accomplish?",
    choices: choices([
      [
        "trap",
        "Trap material and move it toward the throat",
        "Mucus traps particles, and coordinated ciliary movement helps transport that material upward.",
      ],
      [
        "oxygen",
        "Replace hemoglobin as the carrier of blood oxygen",
        "Airway mucus and cilia are not blood oxygen carriers.",
      ],
      [
        "volume",
        "Pull the diaphragm downward",
        "Diaphragm movement comes from muscle contraction, not the airway lining.",
      ],
    ]),
    answer: "trap",
    hint: "Think about particles that enter with inspired air.",
    explanation:
      "Airway protection includes trapping and transporting material. These microscopic lining features are not individually represented by the model's surface geometry.",
  }),
  question({
    id: "anatomy-care-ventilation-diffusion",
    kind: "respiratory-care",
    topic: "breathing",
    objective: "Distinguish ventilation from gas exchange.",
    targetMesh: "FMA13295",
    prompt: "Which statement best distinguishes ventilation from gas exchange?",
    choices: choices([
      [
        "same",
        "They are two names for diaphragm contraction",
        "Diaphragm contraction contributes to ventilation; gas exchange is a separate process.",
      ],
      [
        "reverse",
        "Ventilation moves blood, while gas exchange moves the chest wall",
        "Ventilation concerns airflow, not blood pumping; gas exchange concerns transfer of gases.",
      ],
      [
        "different",
        "Ventilation moves air; gas exchange transfers gases between air and blood",
        "Airflow delivers gas to the respiratory zone, where oxygen and carbon dioxide cross the gas-exchange barrier.",
      ],
    ]),
    answer: "different",
    hint: "Separate movement through airways from movement across a membrane.",
    explanation:
      "Breathing muscles help move air. Oxygen and carbon dioxide exchange across the alveolar-capillary barrier, which is not modeled here.",
  }),
];
