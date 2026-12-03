import type { Lesson } from "@/content/curriculum";
import { isIndexable, type Publishable } from "@/lib/editorial";
import type { LessonCheckItem } from "@/lib/lesson-feedback";

type LessonVisualRecord = Publishable & {
  id: string;
  lessonId: string;
  afterBlockId: string;
  title: string;
  objective: string;
};

const processOfBreathing = {
  title: "22.3 The Process of Breathing",
  source: "OpenStax, Anatomy and Physiology 2e",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing",
  accessed: "2026-12-03",
};

export const quietBreathVisual: LessonVisualRecord = {
  id: "quiet-breath-cycle",
  lessonId: "cardiopulmonary/mechanics-of-breathing",
  afterBlockId: "quiet-breath-pressure-gradient",
  title: "Follow a quiet breath",
  objective:
    "Connect diaphragm position, alveolar pressure and the direction of airflow through one resting breath.",
  references: [processOfBreathing],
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

export function isLessonVisualPublic(
  visual: LessonVisualRecord,
  lesson: Pick<
    Lesson,
    "course" | "slug" | "blocks" | "editorial" | "references"
  >,
  now = new Date(),
) {
  return (
    visual.lessonId === `${lesson.course}/${lesson.slug}` &&
    lesson.blocks.some(({ id }) => id === visual.afterBlockId) &&
    isIndexable(lesson, now) &&
    isIndexable(visual, now)
  );
}

export type QuietBreathPhase = {
  id: string;
  label: string;
  flow: "in" | "out" | "none";
  pressure: string;
  diaphragm: string;
  explanation: string;
};

export const quietBreathPhases: [
  QuietBreathPhase,
  QuietBreathPhase,
  QuietBreathPhase,
  QuietBreathPhase,
] = [
  {
    id: "inspiration",
    label: "Inspiration",
    flow: "in",
    pressure: "Below airway opening pressure",
    diaphragm: "Contracts and descends",
    explanation:
      "As the diaphragm contracts, the chest cavity expands. Alveolar pressure falls below pressure at the airway opening, so air moves in.",
  },
  {
    id: "end-inspiration",
    label: "End inspiration",
    flow: "none",
    pressure: "Equal to airway opening pressure",
    diaphragm: "Low in the chest",
    explanation:
      "The lungs are expanded. At the moment before flow reverses, pressure at the alveoli and the airway opening is equal and airflow stops.",
  },
  {
    id: "expiration",
    label: "Expiration",
    flow: "out",
    pressure: "Above airway opening pressure",
    diaphragm: "Relaxes and rises",
    explanation:
      "As the inspiratory muscles relax, elastic recoil reduces lung volume. Alveolar pressure rises above pressure at the airway opening, so air moves out.",
  },
  {
    id: "end-expiration",
    label: "End expiration",
    flow: "none",
    pressure: "Equal to airway opening pressure",
    diaphragm: "Higher and more domed",
    explanation:
      "The lungs still contain air. At the moment before the next inspiration, there is no pressure difference between the alveoli and the airway opening, so there is no airflow.",
  },
];

export const quietBreathFlow = {
  in: "Air moves in",
  out: "Air moves out",
  none: "No airflow",
} satisfies Record<QuietBreathPhase["flow"], string>;

const reference = {
  href: processOfBreathing.url,
  label: processOfBreathing.title,
};

export const quietBreathChecks: LessonCheckItem[] = [
  {
    question: "During a quiet inspiration, what causes air to enter the lungs?",
    choices: [
      "Alveolar pressure rises above pressure at the airway opening.",
      "Alveolar pressure falls below pressure at the airway opening.",
      "The two pressures become equal.",
    ],
    answer: 1,
    explanation:
      "Diaphragm contraction expands the chest cavity. As the lungs expand, alveolar pressure decreases briefly relative to pressure at the airway opening, causing inward flow.",
    choiceRationales: [
      "That gradient directs airflow out of the lungs.",
      "Air moves from the higher pressure at the opening to the lower alveolar pressure.",
      "Equal pressures do not produce airflow in this simple model.",
    ],
    reference,
    version: 1,
  },
  {
    question:
      "At the end of inspiration the lungs are expanded, but air briefly stops moving. Why?",
    choices: [
      "The airway opening and alveoli have reached equal pressures.",
      "The lungs no longer contain air.",
      "Inhalation ends because pressure inside the alveoli must be below airway opening pressure.",
    ],
    answer: 0,
    explanation:
      "Airflow depends on the pressure difference. An expanded lung can have zero airflow when the pressures are equal.",
    choiceRationales: [
      "The pressure difference that drove inward flow has disappeared.",
      "The lungs contain more air at the end of inspiration than at the start of that inspiration.",
      "If alveolar pressure were still lower, air would continue to enter.",
    ],
    reference,
    version: 1,
  },
  {
    question: "What drives expiration during quiet breathing in this model?",
    choices: [
      "A stronger contraction of the inspiratory muscles.",
      "Active expiratory muscle contraction during every breath.",
      "Relaxation of the inspiratory muscles and elastic recoil.",
    ],
    answer: 2,
    explanation:
      "As the inspiratory muscles relax, the stretched lungs recoil. The resulting pressure gradient favors outward flow.",
    choiceRationales: [
      "Stronger contraction of the inspiratory muscles would favor expansion.",
      "Quiet expiration generally relies on passive recoil. Forced expiration can recruit additional muscles.",
      "This describes ordinary passive expiration in the schematic.",
    ],
    reference,
    version: 1,
  },
];
