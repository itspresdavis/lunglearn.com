import { abgLab } from "@/content/abg-lab";
import { ventilationLab } from "@/content/ventilation-lab";
import { findLesson } from "@/content/curriculum";
import { getAnatomy } from "@/content/anatomy";
import { anatomyPracticeActivity } from "@/content/anatomy-practice";
import { getCalculator } from "@/content/tools";
import { getQuestion } from "@/content/questions";
import { isPubliclyReadable } from "@/lib/editorial";
import { getSimulation } from "@/content/simulation-cases";
import { getPatientGuide } from "@/content/patient-guides";
import { publicationRecords } from "@/lib/publication-records";
import { getPracticeTopic } from "@/lib/practice-topics";
import type { TopicContext, TopicFollowUp } from "@/lib/topic-navigation";

type ResourceKind =
  "lesson" | "anatomy" | "calculator" | "question" | "case" | "lab";
type Step = {
  kind: ResourceKind;
  id: string;
  stage: string;
  purpose: string;
  label?: string;
};
type Topic = {
  slug: string;
  title: string;
  summary: string;
  patient: string;
  steps: Step[];
  resources?: { title: string; href: string }[];
  followUp?: TopicFollowUp & { availabilityHref?: string };
};

const definitions: Topic[] = [
  {
    slug: "airway-anatomy",
    title: "Airway anatomy",
    summary:
      "Study the major airways, then identify them in anatomy records and practice.",
    patient: "breathing-tests",
    followUp: {
      title: "Practice airway anatomy",
      href: `${anatomyPracticeActivity.href}&view=text`,
      availabilityHref: anatomyPracticeActivity.href,
    },
    steps: [
      {
        kind: "lesson",
        id: "airway-nose-to-alveolus",
        stage: "Read",
        purpose:
          "Trace the route of inhaled air and review the major airway structures.",
      },
      {
        kind: "anatomy",
        id: "fma-7394",
        stage: "Explore",
        purpose:
          "Find the trachea and examine its relationship to the main bronchi.",
      },
      {
        kind: "question",
        id: "q2",
        stage: "Practice",
        purpose: "Compare the right and left main bronchi.",
      },
      {
        kind: "anatomy",
        id: "text-alveolus",
        stage: "Connect",
        purpose:
          "Read about alveoli, which are not represented in this 3D model.",
      },
    ],
  },
  {
    slug: "oxygenation",
    title: "Oxygenation",
    summary:
      "Distinguish oxygen saturation, oxygen content and oxygen delivery.",
    patient: "home-oxygen",
    followUp: {
      title: "Calculate oxygen delivery",
      href: "/calculators/oxygen-delivery",
    },
    steps: [
      {
        kind: "lesson",
        id: "oxygen-content-and-delivery",
        stage: "Read",
        purpose: "Compare the roles of hemoglobin, saturation and blood flow.",
      },
      {
        kind: "calculator",
        id: "oxygen-content",
        stage: "Calculate",
        purpose:
          "Change hemoglobin and saturation to see how the calculated oxygen content changes.",
      },
      {
        kind: "question",
        id: "q5",
        stage: "Practice",
        purpose:
          "Explain why a normal saturation does not establish a normal oxygen content.",
      },
      {
        kind: "case",
        id: "oxygen-device",
        stage: "Apply",
        purpose:
          "Compare oxygen-device choices in a fictional acute-asthma case.",
      },
    ],
  },
  {
    slug: "cardiopulmonary-circulation",
    title: "Cardiopulmonary circulation",
    summary:
      "Follow blood through the heart and lungs, then connect flow and pressure to oxygen delivery.",
    patient: "pulmonary-hypertension",
    followUp: {
      title: "Practice cardiopulmonary circulation",
      href: "/board-prep/topics/cardiopulmonary-circulation",
    },
    resources: [
      {
        title: "Follow blood flow through the heart and lungs",
        href: "/atlas#circulation",
      },
      {
        title: "Explore pressure, flow and resistance",
        href: "/atlas#hemodynamics",
      },
    ],
    steps: [
      {
        kind: "lesson",
        id: "oxygen-content-and-delivery",
        stage: "Understand",
        purpose:
          "Distinguish the oxygen carried in blood from the flow that delivers it.",
      },
      {
        kind: "anatomy",
        id: "fma-9291",
        stage: "Explore",
        purpose:
          "Locate the right ventricle and follow its connection to pulmonary blood flow.",
      },
      {
        kind: "anatomy",
        id: "fma-8612",
        stage: "Trace",
        purpose:
          "Find the pulmonary trunk and see where blood travels after it leaves the right ventricle.",
      },
      {
        kind: "question",
        id: "q13",
        label: "Pulmonary blood-flow question",
        stage: "Practice",
        purpose: "Check the route of blood through the pulmonary circulation.",
      },
      {
        kind: "calculator",
        id: "pvr",
        stage: "Calculate",
        purpose:
          "Examine the pressure difference and flow used to calculate pulmonary vascular resistance.",
      },
      {
        kind: "question",
        id: "q17",
        label: "Pulmonary resistance question",
        stage: "Apply",
        purpose: "Work through a fictional pulmonary resistance example.",
      },
    ],
  },
  {
    slug: "blood-gases",
    title: "Blood gases",
    summary:
      "Interpret pH, carbon dioxide and bicarbonate in fictional blood-gas samples.",
    patient: "breathing-tests",
    followUp: {
      title: "Play an ABG round",
      href: "/practice/abg/quick",
    },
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
          "Interpret four fictional samples, then review the reasoning for each decision.",
      },
      {
        kind: "calculator",
        id: "acid-base",
        stage: "Calculate",
        purpose:
          "Enter teaching values and inspect the calculation and its limitations.",
      },
      {
        kind: "question",
        id: "q6",
        stage: "Practice",
        purpose: "Identify the leading acid-base process from one sample.",
      },
      {
        kind: "case",
        id: "abg-ward-round",
        stage: "Apply",
        purpose:
          "Consider the sample and the available context in a fictional postoperative case.",
      },
    ],
  },
  {
    slug: "mechanical-ventilation",
    title: "Mechanical ventilation",
    summary:
      "Learn basic ventilator concepts and investigate a fictional pressure alarm.",
    patient: "breathing-tests",
    followUp: {
      title: "Practice ventilation questions",
      href: "/board-prep/topics/ventilation",
    },
    steps: [
      {
        kind: "lesson",
        id: "introduction-to-invasive-ventilation",
        stage: "Read",
        purpose:
          "Review how a ventilator supports breathing and what its settings describe.",
      },
      {
        kind: "lab",
        id: "ventilation",
        stage: "Experiment",
        purpose:
          "Compare pressure, flow and volume while holding the model's other inputs constant.",
      },
      {
        kind: "anatomy",
        id: "fma-13295",
        stage: "Explore",
        purpose:
          "Locate the diaphragm and relate it to the mechanics of breathing.",
      },
      {
        kind: "calculator",
        id: "static-compliance",
        stage: "Calculate",
        purpose:
          "Review the compliance equation and the measurements it requires.",
      },
      {
        kind: "calculator",
        id: "airway-resistance",
        stage: "Compare",
        purpose:
          "Separate resistive pressure from zero-flow pressure under the stated assumptions.",
      },
      {
        kind: "calculator",
        id: "predicted-body-weight",
        stage: "Calculate",
        purpose:
          "Calculate predicted body weight from height and sex, then inspect the formula.",
      },
      {
        kind: "question",
        id: "q3",
        stage: "Practice",
        purpose: "Check which inputs the predicted-body-weight equation uses.",
      },
      {
        kind: "case",
        id: "high-pressure-alarm",
        stage: "Apply",
        purpose:
          "Use peak and plateau pressures to investigate a fictional ventilator alarm.",
      },
    ],
  },
];

function resolveStep(step: Step) {
  const item =
    step.kind === "lab"
      ? step.id === "abg"
        ? { ...abgLab, access: "free" }
        : step.id === "ventilation"
          ? { ...ventilationLab, access: "free" }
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
  // Historical access tags do not restrict educational resources under the
  // current free-access policy. Missing resources still fail the build.
  if (!item)
    throw new Error(`Topic resource must exist: ${step.kind}/${step.id}`);
  if (!isPubliclyReadable(item.editorial.status)) return null;
  const title =
    step.label ??
    ("name" in item
      ? item.name
      : "title" in item
        ? item.title
        : `${item.topic} question`);
  const href =
    step.kind === "lab"
      ? step.id === "ventilation"
        ? ventilationLab.href
        : abgLab.href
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

/** Fail at build time if a curated path points to a missing resource. */
export function buildTopicPaths() {
  const resourceAvailability = new Map(
    publicationRecords().map(({ href, item }) => [
      href,
      isPubliclyReadable(item.editorial.status),
    ]),
  );
  return (
    definitions
      .map((topic) => {
        const patient = getPatientGuide(topic.patient);
        if (!patient)
          throw new Error(`Missing patient perspective: ${topic.patient}`);
        const steps = topic.steps
          .map(resolveStep)
          .filter((step): step is NonNullable<typeof step> => step !== null);
        const followUp = resolveFollowUp(topic, resourceAvailability);
        return {
          ...topic,
          patient: isPubliclyReadable(patient.editorial.status)
            ? { title: patient.title, href: `/patients/${patient.slug}` }
            : null,
          resources: topic.resources?.filter(({ href }) => {
            if (resourceAvailability.get(href) === false) return false;
            const prefix = "/board-prep/topics/";
            return (
              !href.startsWith(prefix) ||
              !!getPracticeTopic(href.slice(prefix.length))
            );
          }),
          steps,
          followUp,
        };
      })
      // Do not send learners to an empty sequence when all its steps are withdrawn.
      .filter((topic) => topic.steps.length > 0)
  );
}

function resolveFollowUp(
  topic: Topic,
  availability: ReadonlyMap<string, boolean>,
): TopicFollowUp | undefined {
  if (!topic.followUp) return;
  const { title, href, availabilityHref = href } = topic.followUp;
  const prefix = "/board-prep/topics/";
  if (href.startsWith(prefix)) {
    const questions = getPracticeTopic(href.slice(prefix.length))?.questions;
    const pathQuestions = new Set(
      topic.steps.filter(({ kind }) => kind === "question").map(({ id }) => id),
    );
    if (!questions?.some(({ id }) => !pathQuestions.has(id))) return;
  } else if (!availability.get(availabilityHref)) return;
  return { title, href };
}

export const topicPaths = buildTopicPaths();

export const topicContexts: TopicContext[] = topicPaths.map(
  ({ slug, title, steps, followUp }) => ({
    slug,
    title,
    steps: steps.map(({ title: name, stage, href }) => ({
      title: name,
      stage,
      href,
    })),
    followUp,
  }),
);
export function getTopicPath(slug: string) {
  return topicPaths.find((topic) => topic.slug === slug);
}
