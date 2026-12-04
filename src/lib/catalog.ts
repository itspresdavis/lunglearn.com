import type { Block } from "@/content/career";
import { abgLab } from "@/content/abg-lab";
import { ventilationLab } from "@/content/ventilation-lab";
import { circulationContent } from "@/content/circulation";
import { topicPaths } from "@/content/topic-paths";
import { patientGuides } from "@/content/patient-guides";
import { publicationRecords } from "@/lib/publication-records";
import { anatomyRecords } from "@/content/anatomy";
import { allCareerArticles, specialties } from "@/content/career";
import { courses, getLesson, lessons } from "@/content/curriculum";
import { educationalVideos } from "@/content/educational-videos";
import { isVideoPublic, type EducationalVideo } from "@/lib/video-catalog";
import { diseases } from "@/content/diseases";
import { medications } from "@/content/medications";
import { questions } from "@/content/questions";
import { schools } from "@/content/schools";
import { simulations } from "@/content/simulation-cases";
import { statisticReleases } from "@/content/statistics";
import { calculators, referenceArticles } from "@/content/tools";
import { isIndexable, isPubliclyReadable } from "@/lib/editorial";
import { searchDocuments, type SearchDocument } from "@/lib/search";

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
    text: `${topic.summary} ${topic.steps.map((step) => step.title).join(" ")} Educational drafts awaiting clinical review.`,
    access: "free",
  }));
  docs.push(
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
  docs.push({
    id: "ventilation-lab",
    type: "Learning lab",
    title: ventilationLab.title,
    href: ventilationLab.href,
    text: ventilationLab.description,
    keywords: [
      "ventilator waveforms",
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
    docs.push({
      id: `lesson-${lesson.slug}`,
      type: "Lesson",
      title: lesson.title,
      href: `/academy/${lesson.course}/${lesson.slug}`,
      text: lesson.blocks.map(blockText).join(" "),
      access: "free",
    });
  }
  for (const guide of patientGuides)
    docs.push({
      id: `patient-${guide.slug}`,
      type: "Patient guide",
      title: guide.title,
      href: `/patients/${guide.slug}`,
      text: `${guide.summary} ${guide.sections.map((section) => section.text).join(" ")}`,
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
      href: `/calculators/${calculator.slug}`,
      text: calculator.formula,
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
    docs.push({
      id: question.id,
      type: "Question",
      title: question.stem.slice(0, 90),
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
      topic.steps.some((step) => step.href === doc.href),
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
  return docs.filter(({ href }) => !unavailable.has(href));
}

/** Build supplemental search results at request time so expired reviews or
 * unavailable videos cannot persist in a cached search index. */
export function videoSearchDocuments(
  videos: readonly EducationalVideo[],
  now = new Date(),
): SearchDocument[] {
  return videos.flatMap((video) => {
    if (!isVideoPublic(video, now)) return [];
    const placement = video.lessonPlacements.find((candidate) => {
      const [course, slug] = candidate.lessonId.split("/");
      const lesson = getLesson(course, slug);
      return (
        lesson &&
        isPubliclyReadable(lesson.editorial.status) &&
        candidate.afterBlockIndex < lesson.blocks.length
      );
    });
    if (!placement) return [];
    return [
      {
        id: `video-${video.id}`,
        type: "Video supplement",
        title: video.title,
        href: `/academy/${placement.lessonId}#video-${video.id}`,
        text: `YouTube video by ${video.creatorName}. ${video.annotation}`,
        keywords: [
          video.subject,
          ...video.learningObjectives,
          ...video.topicIds,
        ],
        access: "free" as const,
      },
    ];
  });
}

export function documents(): SearchDocument[] {
  return [
    ...readableDocuments(buildDocuments()),
    ...videoSearchDocuments(educationalVideos),
  ];
}

const catalogDocuments = buildDocuments();

export function queryCatalog(
  query: string,
  limit = 24,
  videos: readonly EducationalVideo[] = educationalVideos,
  now = new Date(),
) {
  const term = query.slice(0, 160);
  // Original teaching and laboratories remain ahead of external supplements;
  // preserve the existing relevance ordering within each group.
  const original = searchDocuments(
    readableDocuments(catalogDocuments),
    term,
    Infinity,
  );
  const video = searchDocuments(
    videoSearchDocuments(videos, now),
    term,
    Infinity,
  );
  return [...original, ...video].slice(0, limit);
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
