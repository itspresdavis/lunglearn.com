import type { EditorialRecord, Reference } from "@/lib/editorial";
import type { LessonCheckItem } from "@/lib/lesson-feedback";

export const alveolarExchange = {
  title: "Where air meets blood",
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
      title: "How the Lungs Work: The Respiratory System",
      source: "National Heart, Lung, and Blood Institute, NIH",
      url: "https://www.nhlbi.nih.gov/health/lungs/respiratory-system",
      accessed: "2026-12-01",
      note: "Airways, alveoli, pulmonary blood vessels and direction of gas exchange.",
    },
    {
      title: "Anatomy and Physiology 2e: Gas Exchange",
      source: "OpenStax",
      url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange",
      accessed: "2026-12-01",
      note: "Alveolar ventilation, pulmonary perfusion and partial-pressure gradients.",
    },
  ] satisfies Reference[],
};

export const exchangeSteps = [
  {
    id: "air",
    label: "Air reaches the alveoli",
    text: "Air travels through branching airways to the alveoli, the small air spaces where gas exchange takes place. Ventilation moves air into and out of these spaces.",
  },
  {
    id: "blood",
    label: "Blood reaches the lungs",
    text: "The right ventricle sends blood through the pulmonary arteries and smaller vessels to capillaries surrounding the alveoli. Perfusion is blood flow through these vessels.",
  },
  {
    id: "exchange",
    label: "Gases cross the barrier",
    text: "Oxygen moves from alveolar air into capillary blood, while carbon dioxide moves from blood into alveolar air. Each gas moves down its own partial-pressure gradient.",
  },
  {
    id: "return",
    label: "Blood returns to the heart",
    text: "After passing through pulmonary capillaries, blood returns through pulmonary veins to the left atrium. The left ventricle subsequently pumps blood into the systemic circulation.",
  },
] as const;

export const exchangeChecks: LessonCheckItem[] = [
  {
    question:
      "Which change describes oxygen at the alveolar-capillary barrier?",
    choices: [
      "Oxygen moves from alveolar air into pulmonary capillary blood.",
      "Oxygen moves from pulmonary capillary blood into alveolar air.",
      "Oxygen enters the blood directly from the trachea.",
    ],
    answer: 0,
    explanation:
      "Oxygen moves from alveolar air into capillary blood down its partial-pressure gradient. Carbon dioxide ordinarily moves in the opposite direction.",
    choiceRationales: [
      "That is the usual direction of oxygen transfer in the lung.",
      "That reverses the usual direction of oxygen transfer; carbon dioxide ordinarily moves from blood into alveolar air.",
      "The trachea conducts air. Gas exchange takes place across the respiratory membrane at the alveoli.",
    ],
    related: {
      href: "/atlas#circulation",
      label: "Follow blood through the pulmonary circulation",
    },
    reference: {
      href: "https://www.nhlbi.nih.gov/health/lungs/respiratory-system",
      label: "NHLBI: the respiratory system",
    },
    version: 1,
  },
];
