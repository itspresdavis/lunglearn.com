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
    version: 2,
    contentClass: "clinical_education",
    author: "Lung Learn editorial desk",
    reviewer: null,
    reviewedOn: null,
    publishedOn: null,
    corrections: [
      {
        on: "2026-12-03",
        note: "Clarified the open-airway assumption, external intercostal contribution, and the distinction between no-flow transition frames and playback timing.",
      },
    ],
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
      "The diaphragm contracts and descends. The external intercostal muscles help expand the chest cavity. Alveolar pressure falls below pressure at the airway opening, so air moves in.",
  },
  {
    id: "end-inspiration",
    label: "End inspiration",
    flow: "none",
    pressure: "Equal to airway opening pressure",
    diaphragm: "Near its lowest position",
    explanation:
      "The lungs are expanded. At the transition from inhalation to exhalation, alveolar pressure equals pressure at the airway opening and airflow reaches zero.",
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
      "The lungs still contain air. At the transition from exhalation to the next inhalation, alveolar pressure equals pressure at the airway opening and airflow reaches zero.",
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
    question:
      "Which change helps lower alveolar pressure during quiet inspiration?",
    choices: [
      "The diaphragm rises and the chest cavity gets smaller.",
      "The diaphragm descends and the chest cavity expands.",
      "The inspiratory muscles relax and lung volume stays fixed.",
    ],
    answer: 1,
    explanation:
      "The diaphragm and external intercostal muscles expand the chest cavity. Lung expansion lowers alveolar pressure below pressure at the airway opening, causing inward flow.",
    choiceRationales: [
      "A rise of the diaphragm and a decrease in chest volume accompany quiet expiration.",
      "Chest expansion allows lung volume to increase. Air moves from the higher pressure at the airway opening to the lower alveolar pressure.",
      "Muscle contraction and chest expansion are the initial changes in this example. Lung volume increases as air flows in.",
    ],
    reference,
    version: 2,
  },
  {
    question:
      "With the airway open, why does airflow reach zero as inspiration ends?",
    choices: [
      "The airway opening and alveoli have reached equal pressures.",
      "Elastic recoil of the expanded lungs has disappeared.",
      "Alveolar pressure remains below pressure at the airway opening.",
    ],
    answer: 0,
    explanation:
      "Airflow through an open airway depends on the pressure difference. At this transition the lungs are still expanded, and the equal pressures produce zero airflow.",
    choiceRationales: [
      "The pressure difference that drove inward flow has disappeared.",
      "The lungs are still stretched and have elastic recoil. The airflow comparison uses alveolar and airway opening pressures.",
      "If alveolar pressure were still lower, air would continue to enter.",
    ],
    reference,
    version: 2,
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
