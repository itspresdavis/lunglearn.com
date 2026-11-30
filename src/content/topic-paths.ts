import { abgLab } from "@/content/abg-lab";
import { findLesson } from "@/content/curriculum";
import { getAnatomy } from "@/content/anatomy";
import { getCalculator } from "@/content/tools";
import { getQuestion } from "@/content/questions";
import { getSimulation } from "@/content/simulation-cases";
import { getPatientGuide } from "@/content/patient-guides";
import type { TopicContext } from "@/lib/topic-navigation";

type ResourceKind =
  "lesson" | "anatomy" | "calculator" | "question" | "case" | "lab";
type Step = { kind: ResourceKind; id: string; stage: string; purpose: string };
type Topic = {
  slug: string;
  title: string;
  summary: string;
  patient: string;
  steps: Step[];
};

const definitions: Topic[] = [
  {
    slug: "airway-anatomy",
    title: "Airway anatomy",
    summary: "From structure to function.",
    patient: "breathing-tests",
    steps: [
      {
        kind: "lesson",
        id: "airway-nose-to-alveolus",
        stage: "Read",
        purpose: "Begin with the lesson and its comprehension check.",
      },
      {
        kind: "anatomy",
        id: "fma-7394",
        stage: "Explore",
        purpose:
          "Locate the structure in the atlas and read its anatomy notes.",
      },
      {
        kind: "question",
        id: "q2",
        stage: "Practice",
        purpose: "Answer, then compare your reasoning with the explanation.",
      },
      {
        kind: "anatomy",
        id: "text-alveolus",
        stage: "Connect",
        purpose:
          "Use the text record to extend your anatomy study beyond the 3D model.",
      },
    ],
  },
  {
    slug: "oxygenation",
    title: "Oxygenation",
    summary: "Connect physiology and measurement.",
    patient: "home-oxygen",
    steps: [
      {
        kind: "lesson",
        id: "oxygen-content-and-delivery",
        stage: "Read",
        purpose: "Begin with the lesson and its comprehension check.",
      },
      {
        kind: "calculator",
        id: "oxygen-content",
        stage: "Calculate",
        purpose: "Explore the formula using example values.",
      },
      {
        kind: "question",
        id: "q5",
        stage: "Practice",
        purpose: "Answer, then compare your reasoning with the explanation.",
      },
      {
        kind: "case",
        id: "oxygen-device",
        stage: "Apply",
        purpose: "Work through the existing fictional case.",
      },
    ],
  },
  {
    slug: "blood-gases",
    title: "Blood gases",
    summary: "Read, calculate, then reason.",
    patient: "breathing-tests",
    steps: [
      {
        kind: "lesson",
        id: "arterial-blood-gas-framework",
        stage: "Read",
        purpose:
          "Learn the physiology and work through a compensation example.",
      },
      {
        kind: "lab",
        id: "abg",
        stage: "Reason",
        purpose:
          "Practice four fictional samples with guided or independent feedback.",
      },
      {
        kind: "calculator",
        id: "acid-base",
        stage: "Calculate",
        purpose: "Explore the formula using example values.",
      },
      {
        kind: "question",
        id: "q6",
        stage: "Practice",
        purpose: "Answer, then compare your reasoning with the explanation.",
      },
      {
        kind: "case",
        id: "abg-ward-round",
        stage: "Apply",
        purpose: "Work through the existing fictional case.",
      },
    ],
  },
  {
    slug: "mechanical-ventilation",
    title: "Mechanical ventilation",
    summary: "Build a foundation before the controls.",
    patient: "breathing-tests",
    steps: [
      {
        kind: "lesson",
        id: "introduction-to-invasive-ventilation",
        stage: "Read",
        purpose: "Begin with the lesson and its comprehension check.",
      },
      {
        kind: "calculator",
        id: "predicted-body-weight",
        stage: "Calculate",
        purpose: "Explore the formula using example values.",
      },
      {
        kind: "question",
        id: "q3",
        stage: "Practice",
        purpose: "Answer, then compare your reasoning with the explanation.",
      },
      {
        kind: "case",
        id: "high-pressure-alarm",
        stage: "Apply",
        purpose: "Work through the existing fictional case.",
      },
    ],
  },
];

function resolveStep(step: Step) {
  const item =
    step.kind === "lab"
      ? step.id === "abg"
        ? { ...abgLab, access: "free" }
        : undefined
      : step.kind === "lesson"
        ? findLesson(step.id)
        : step.kind === "anatomy"
          ? getAnatomy(step.id)
          : step.kind === "calculator"
            ? getCalculator(step.id)
            : step.kind === "question"
              ? getQuestion(step.id)
              : getSimulation(step.id);
  if (!item || ("access" in item && item.access !== "free")) {
    throw new Error(
      `Topic resource must exist and be free: ${step.kind}/${step.id}`,
    );
  }
  const title =
    "name" in item
      ? item.name
      : "title" in item
        ? item.title
        : `${item.topic} question`;
  const href =
    step.kind === "lab"
      ? abgLab.href
      : step.kind === "lesson" && "course" in item
        ? `/academy/${item.course}/${step.id}`
        : step.kind === "anatomy"
          ? `/atlas/${step.id}`
          : step.kind === "calculator"
            ? `/calculators/${step.id}`
            : step.kind === "question"
              ? `/board-prep/questions/${step.id}`
              : `/simulations/${step.id}`;
  const action = {
    lab: "Open laboratory",
    lesson: "Open lesson",
    anatomy: "Open anatomy",
    calculator: "Open calculator",
    question: "Open question",
    case: "Open case",
  }[step.kind];
  return { ...step, title, href, action };
}

/** Fail at build time if a curated path points to missing or paywalled material. */
export const topicPaths = definitions.map((topic) => {
  const patient = getPatientGuide(topic.patient);
  if (!patient)
    throw new Error(`Missing patient perspective: ${topic.patient}`);
  return {
    ...topic,
    patient: { title: patient.title, href: `/patients/${patient.slug}` },
    steps: topic.steps.map(resolveStep),
  };
});

export const topicContexts: TopicContext[] = topicPaths.map(
  ({ slug, title, steps }) => ({
    slug,
    title,
    steps: steps.map(({ title: name, stage, href }) => ({
      title: name,
      stage,
      href,
    })),
  }),
);
export function getTopicPath(slug: string) {
  return topicPaths.find((topic) => topic.slug === slug);
}
