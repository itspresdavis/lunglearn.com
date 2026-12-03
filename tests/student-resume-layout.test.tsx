import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/components/learning/guest-learning", () => ({
  useGuestLearning: () => ({
    enabled: true,
    status: "ready",
    data: {
      lessons: [
        {
          course: "foundations",
          slug: "what-respiratory-therapy-studies",
          viewedAt: 100,
          completed: false,
        },
      ],
    },
  }),
  GuestLearningControls: () => <p>Saved in this browser only.</p>,
}));

import StudentsPage from "@/app/students/page";
import { lessonsIn } from "@/content/curriculum";

describe("student continuation", () => {
  it("places a real continuation before the course outline in reading order", () => {
    const firstLesson = lessonsIn("foundations")[0];
    const html = renderToStaticMarkup(StudentsPage());
    const resume = html.indexOf("Continue studying");
    const outline = html.indexOf('id="student-first-course-title"');
    expect(resume).toBeGreaterThan(-1);
    expect(outline).toBeGreaterThan(resume);
    expect(html).toContain(
      `href="/academy/${firstLesson.course}/${firstLesson.slug}"`,
    );
    expect(html).toContain("Saved in this browser");
  });
});
