import { describe, expect, it } from "vitest";
import { courses, lessonsIn } from "@/content/curriculum";
import { matchingLessonIds } from "@/lib/course-library-search";

const directory = courses.map((course) => ({
  slug: course.slug,
  title: course.title,
  lessons: lessonsIn(course.slug).map(({ slug, title }) => ({ slug, title })),
}));

describe("course directory search", () => {
  it("finds the blood gas lesson by a common abbreviation or its title", () => {
    const id = "gases-and-ventilation/arterial-blood-gas-framework";
    expect(matchingLessonIds(directory, "ABG").has(id)).toBe(true);
    expect(matchingLessonIds(directory, "arterial blood gases").has(id)).toBe(
      true,
    );
  });

  it("preserves partial matches and course-title searches", () => {
    expect(
      matchingLessonIds(directory, "breat").has(
        "cardiopulmonary/mechanics-of-breathing",
      ),
    ).toBe(true);
    expect(
      matchingLessonIds(directory, "cardiopulmonary anatomy").has(
        "cardiopulmonary/airway-nose-to-alveolus",
      ),
    ).toBe(true);
  });

  it("shows all lessons for an empty query and none for a nonexistent subject", () => {
    const count = directory.reduce(
      (total, course) => total + course.lessons.length,
      0,
    );
    expect(matchingLessonIds(directory, "   ").size).toBe(count);
    expect(matchingLessonIds(directory, "zznonexistentzz").size).toBe(0);
  });
});
