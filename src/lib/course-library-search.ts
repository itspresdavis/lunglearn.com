import { searchDocuments, type SearchDocument } from "@/lib/search";

type SearchableCourse = {
  slug: string;
  title: string;
  lessons: { slug: string; title: string }[];
};

/** Match directory titles and the same curated terms used by the site search. */
export function matchingLessonIds(courses: SearchableCourse[], query: string) {
  const term = query.trim().toLowerCase();
  const documents: SearchDocument[] = courses.flatMap((course) =>
    course.lessons.map((lesson) => ({
      id: `${course.slug}/${lesson.slug}`,
      type: "Lesson",
      title: lesson.title,
      href: `/academy/${course.slug}/${lesson.slug}`,
      text: "",
      keywords: [course.title],
      access: "free",
    })),
  );
  if (!term) return new Set(documents.map((document) => document.id));
  const ids = new Set(
    searchDocuments(documents, term, Infinity).map((document) => document.id),
  );
  // Keep partial-title matching useful as someone types.
  for (const document of documents) {
    if (
      `${document.keywords?.[0]} ${document.title}`.toLowerCase().includes(term)
    )
      ids.add(document.id);
  }
  return ids;
}
