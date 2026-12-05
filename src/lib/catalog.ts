import type { Block } from "@/content/career";
import { abgLab } from "@/content/abg-lab";
import { ventilationLab } from "@/content/ventilation-lab";
import { circulationContent } from "@/content/circulation";
import { topicPaths } from "@/content/topic-paths";
import { patientGuides, patientTopicLabels } from "@/content/patient-guides";
import { publicationRecords } from "@/lib/publication-records";
import { anatomyRecords } from "@/content/anatomy";
import { allCareerArticles, specialties } from "@/content/career";
import { courses, lessons } from "@/content/curriculum";
import { diseases } from "@/content/diseases";
import { medications } from "@/content/medications";
import { questions } from "@/content/questions";
import { schools } from "@/content/schools";
import { simulations } from "@/content/simulation-cases";
import { statisticReleases } from "@/content/statistics";
import { calculators, referenceArticles } from "@/content/tools";
import { hasDailyPractice } from "@/lib/daily-practice";
import { isIndexable, isPubliclyReadable } from "@/lib/editorial";
import { patientGuideKeywords } from "@/lib/patient-guide-keywords";
import {
  searchDocuments,
  suggestSearchQuery,
  type SearchDocument,
} from "@/lib/search";
import { dailyPracticeHref } from "@/lib/site-navigation";

function blockText(block: Block): string {
  if ("text" in block) return block.text;
  if ("steps" in block) return `${block.title} ${block.steps.join(" ")}`;
  return block.items
    .map((item) =>
      typeof item === "string" ? item : `${item.title} ${item.text}`,
    )
    .join(" ");
}

function buildDocuments(): SearchDocument[] {
  const docs: SearchDocument[] = topicPaths.map((topic) => ({
    id: `topic-${topic.slug}`,
    type: "Study path",
    title: topic.title,
    href: `/topics/${topic.slug}`,
    text: topic.summary,
    keywords: [
      ...topic.steps.map((step) => step.title),
      ...(topic.slug === "mechanical-ventilation" ? ["ventilator basics"] : []),
    ],
    access: "free",
  }));
  docs.push(
    {
      id: "library-site-guide",
      type: "Directory",
      title: "Lung Learn site guide",
      href: "/resources",
      text: "Choose a place to study, practice, or look up respiratory therapy material.",
      keywords: ["resources", "learning tools", "browser saving"],
      access: "free",
    },
    {
      id: "educator-outlines",
      type: "Directory",
      title: "Teaching outlines",
      href: "/educators/resources",
      text: "Find individual, printable lesson outlines with learning objectives, classroom questions, and references.",
      keywords: [
        "teaching outline",
        "printable",
        "classroom",
        "teacher",
        "educators",
        "educator resources",
        "lesson plans",
      ],
      access: "free",
    },
    {
      id: "patient-guide-directory",
      type: "Directory",
      title: "Patient guides",
      href: "/patients",
      text: "Browse plain-language guides about breathing conditions, tests, and respiratory equipment.",
      keywords: ["patient guide", "patient education", "patient resources"],
      access: "free",
    },
    {
      id: "continuing-education-finder",
      type: "Directory",
      title: "CEU Finder",
      href: "/professionals/ce-finder",
      text: "Find respiratory therapist continuing education providers. Check current course costs, credit and eligibility directly with the provider and your licensing board.",
      keywords: [
        "CE",
        "CEU",
        "CEUs",
        "CRCE",
        "continuing education",
        "respiratory therapist continuing education",
      ],
      access: "free",
    },
    {
      id: "circulation-explorer",
      type: "Learning lab",
      title: circulationContent.title,
      href: "/atlas#circulation",
      text: circulationContent.description,
      keywords: [
        "pulmonary circulation",
        "systemic circulation",
        "blood flow",
        "cardiopulmonary anatomy",
      ],
      access: "free",
    },
    {
      id: "hemodynamics-explorer",
      type: "Learning lab",
      title: "Hemodynamics: pressure, flow and resistance",
      href: "/atlas#hemodynamics",
      text: "Compare fictional pulmonary and systemic pressure gradients, cardiac output, PVR and SVR. Educational draft awaiting qualified clinical review.",
      keywords: [
        "hemodynamics",
        "haemodynamics",
        "cardiac output",
        "pulmonary vascular resistance",
        "PVR",
        "SVR",
      ],
      access: "free",
    },
  );
  if (hasDailyPractice()) {
    docs.push({
      id: "daily-practice",
      type: "Practice",
      title: "Daily practice",
      href: dailyPracticeHref,
      text: "Answer one respiratory care question each day and read the reasoning.",
      keywords: ["daily question", "question of the day"],
      access: "free",
    });
  }
  docs.push({
    id: "ventilation-lab",
    type: "Learning lab",
    title: ventilationLab.title,
    href: ventilationLab.href,
    text: ventilationLab.description,
    keywords: [
      "ventilator waveforms",
      "ventilator",
      "pressure flow volume",
      "compliance",
      "resistance",
      "PEEP",
      "time constant",
    ],
    access: "free",
  });
  docs.push({
    id: "abg-lab",
    type: "Learning lab",
    title: abgLab.title,
    href: abgLab.href,
    text: abgLab.description,
    keywords: [
      "blood gases",
      "arterial blood gases",
      "compensation",
      "PaCO2",
      "HCO3",
    ],
    access: "free",
  });
  docs.push({
    id: "quick-abg-practice",
    type: "Practice",
    title: "Quick ABG practice",
    href: "/practice/abg/quick",
    text: "Work through short rounds of fictional blood gases and read the explanation for each answer.",
    keywords: ["blood gases", "acid-base practice", "pH practice"],
    access: "free",
  });
  for (const article of allCareerArticles()) {
    docs.push({
      id: `career-${article.slug}`,
      type: specialties.some((item) => item.slug === article.slug)
        ? "Specialty"
        : "Career",
      title: article.title,
      href: specialties.some((item) => item.slug === article.slug)
        ? `/explore/specialties/${article.slug}`
        : `/explore/${article.slug}`,
      text: article.blocks.map(blockText).join(" "),
      access: "free",
    });
  }
  for (const record of anatomyRecords) {
    docs.push({
      id: `anatomy-${record.id}`,
      type: "Anatomy",
      title: record.name,
      keywords: record.synonyms,
      href: `/atlas/${record.id}`,
      text: [
        record.location,
        record.function,
        record.respiratoryRelevance,
        record.synonyms.join(" "),
      ]
        .filter(Boolean)
        .join(" "),
      access: "free",
    });
  }
  for (const lesson of lessons) {
    const lessonHref = `/academy/${lesson.course}/${lesson.slug}`;
    docs.push(
      {
        id: `lesson-${lesson.slug}`,
        type: "Lesson",
        title: lesson.title,
        href: lessonHref,
        text: lesson.blocks.map(blockText).join(" "),
        keywords: lesson.terms.map(({ term }) => term),
        access: "free",
      },
      {
        id: `outline-${lesson.course}-${lesson.slug}`,
        type: "Teaching outline",
        title: lesson.title,
        href: `/educators/resources/${lesson.course}/${lesson.slug}`,
        publicationHref: lessonHref,
        text: lesson.checks.length
          ? "Print the learning objectives and a starter question, or share the lesson with your class."
          : "Print the learning objectives or share the lesson with your class.",
        keywords: [
          "teaching outline",
          "teaching outlines",
          "class handout",
          "lesson plan",
          "printable",
        ],
        access: "free",
      },
    );
  }
  for (const guide of patientGuides)
    docs.push({
      id: `patient-${guide.slug}`,
      type: "Patient guide",
      title: guide.title,
      href: `/patients/${guide.slug}`,
      text: [guide.summary, ...guide.sections.map(({ text }) => text)].join(
        " ",
      ),
      keywords: [
        ...guide.sections.map(({ title }) => title),
        patientTopicLabels[guide.slug] ?? "",
        patientGuideKeywords[guide.slug] ?? "",
      ],
      access: "free",
    });
  for (const disease of diseases) {
    docs.push({
      id: `disease-${disease.slug}`,
      type: "Disease",
      title: disease.title,
      keywords: disease.synonyms,
      href: `/diseases/${disease.slug}`,
      text: [
        disease.definition,
        disease.pathophysiology,
        disease.synonyms.join(" "),
        disease.categories.join(" "),
      ].join(" "),
      access: "free",
    });
  }
  for (const medication of medications) {
    docs.push({
      id: `med-${medication.slug}`,
      type: "Medication",
      title: medication.generic,
      href: `/pharmacology/${medication.slug}`,
      text: [
        medication.className,
        medication.mechanism,
        medication.brands.length
          ? `Brand names: ${medication.brands.join(", ")}.`
          : "",
        medication.indications,
      ].join(" "),
      access: "free",
    });
  }
  for (const calculator of calculators) {
    docs.push({
      id: `calc-${calculator.slug}`,
      type: "Calculator",
      title: calculator.title,
      keywords: calculator.searchTerms?.split(" "),
      href: `/calculators/${calculator.slug}`,
      text: `${calculator.whenToUse} ${calculator.formula}`,
      access: "free",
    });
  }
  for (const article of referenceArticles) {
    docs.push({
      id: `ref-${article.slug}`,
      type: "Reference",
      title: article.title,
      href: `/reference/${article.slug}`,
      text: article.description,
      access: "free",
    });
  }
  for (const simulation of simulations) {
    docs.push({
      id: `sim-${simulation.id}`,
      type: "Simulation",
      title: simulation.title,
      href: `/simulations/${simulation.id}`,
      text: simulation.stem,
      access: "free",
    });
  }
  for (const question of questions) {
    const title =
      question.stem.length > 90
        ? `${question.stem.slice(0, 90).replace(/\s+\S*$/, "")}…`
        : question.stem;
    docs.push({
      id: question.id,
      type: "Question",
      title,
      keywords: [question.topic],
      href: `/board-prep/questions/${question.id}`,
      text: question.topic,
      access: "free",
    });
  }
  for (const school of schools) {
    docs.push({
      id: `school-${school.slug}`,
      type: "School",
      title: school.institution,
      href: `/schools/${school.slug}`,
      text: `${school.program} ${school.state} ${school.degreeLabel}`,
      access: "free",
    });
  }
  // Reuse authored learning relationships; incidental prose is a weaker signal.
  for (const doc of docs) {
    const topics = topicPaths.filter((topic) =>
      topic.steps.some(
        (step) => step.href === (doc.publicationHref ?? doc.href),
      ),
    );
    doc.keywords = [
      ...(doc.keywords ?? []),
      ...topics.map((topic) => topic.title),
    ];
  }
  return docs;
}

// Search retains review-required resources with their existing disclosure, but
// must never surface a draft or archived record. Resolve status at query time:
// a prebuilt search index must not preserve a record that has been withdrawn.
function readableDocuments(docs: SearchDocument[]): SearchDocument[] {
  const unavailable = new Set(
    publicationRecords()
      .filter(({ item }) => !isPubliclyReadable(item.editorial.status))
      .map(({ href }) => href),
  );
  return docs.filter(
    ({ href, publicationHref = href }) =>
      !unavailable.has(href) && !unavailable.has(publicationHref),
  );
}

export function documents(): SearchDocument[] {
  return readableDocuments(buildDocuments());
}

const catalogDocuments = buildDocuments();

export function queryCatalog(query: string, limit = 24) {
  return searchDocuments(
    readableDocuments(catalogDocuments),
    query.slice(0, 160),
    limit,
  );
}

export function suggestCatalogQuery(query: string) {
  return suggestSearchQuery(
    readableDocuments(catalogDocuments),
    query.slice(0, 160),
  );
}

export function resourceCounts() {
  const flashcards =
    lessons.reduce((sum, lesson) => sum + lesson.terms.length, 0) +
    diseases.length;
  return {
    lessons: lessons.length,
    courses: courses.length,
    diseases: diseases.length,
    medications: medications.length,
    questions: questions.length,
    simulations: simulations.length,
    calculators: calculators.length,
    referenceArticles: referenceArticles.length,
    anatomyRecords: anatomyRecords.length,
    anatomyMeshes: anatomyRecords.filter((record) => record.mesh).length,
    schools: schools.length,
    careerArticles: allCareerArticles().length,
    statisticReleases: statisticReleases.length,
    flashcardSeeds: flashcards,
    fullLengthExams: 0,
  };
}

export function indexablePaths(): string[] {
  return [
    ...new Set([
      "/",
      "/patients",
      "/students",
      "/resources",
      "/professionals",
      "/editorial",
      "/explore",
      "/schools",
      "/calculators",
      "/pricing",
      ...schools.map((school) => `/schools/${school.slug}`),
      ...publicationRecords()
        .filter((record) => isIndexable(record.item))
        .map((record) => record.href),
    ]),
  ];
}
