import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import EducatorOutlines from "@/app/educators/resources/page";
import TeachingOutline, {
  generateMetadata,
  generateStaticParams,
} from "@/app/educators/resources/[course]/[slug]/page";
import { getLesson, lessons } from "@/content/curriculum";
import { isPubliclyReadableItem } from "@/lib/editorial";

describe("shareable educator outlines", () => {
  it("links to one outline per readable lesson and omits internal lesson material from the index", () => {
    const html = renderToStaticMarkup(<EducatorOutlines />);
    const publicLessons = lessons.filter(isPubliclyReadableItem);
    expect(generateStaticParams()).toEqual(
      publicLessons.map(({ course, slug }) => ({ course, slug })),
    );
    for (const { course, slug, objectives } of publicLessons) {
      expect(html).toContain(`href="/educators/resources/${course}/${slug}"`);
      expect(html).not.toContain(objectives[0]);
    }
  });

  it("prints a single lesson with a knowledge check, source links, and its review state", async () => {
    const course = "cardiopulmonary";
    const slug = "airway-nose-to-alveolus";
    const lesson = getLesson(course, slug)!;
    const params = Promise.resolve({ course, slug });
    const html = renderToStaticMarkup(await TeachingOutline({ params }));
    expect(html).toContain(lesson.title);
    expect(html).toContain("Learning objectives");
    expect(html).toContain("Print outline");
    expect(html).toContain("Ask the class");
    expect(html).toContain(lesson.checks[0].question);
    expect(html).toContain(lesson.references[0].url);
    expect(html).toContain("Clinical review required");
    expect(html).toContain(`href="/academy/${course}/${slug}#knowledge-check"`);
    expect(html).not.toContain("Mechanics of a quiet breath");
    expect((await generateMetadata({ params })).robots).toEqual({
      index: false,
      follow: true,
    });
  });

  it("returns not found for an outline outside its lesson’s course", async () => {
    await expect(
      TeachingOutline({
        params: Promise.resolve({
          course: "foundations",
          slug: "airway-nose-to-alveolus",
        }),
      }),
    ).rejects.toMatchObject({ digest: expect.stringContaining("404") });
  });
});
