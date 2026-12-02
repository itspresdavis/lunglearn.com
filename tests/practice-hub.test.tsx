import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PracticePage, { metadata } from "@/app/practice/page";
import StudentsPage from "@/app/students/page";
import { practiceForms } from "@/content/questions";
import { ExamRunner } from "@/components/practice/exam-runner";
import { questions } from "@/content/questions";

describe("free practice discovery", () => {
  it("links real activity routes and every available short practice set", () => {
    const html = renderToStaticMarkup(<PracticePage />);
    for (const href of [
      "/practice/abg",
      "/atlas?mode=practice",
      "/board-prep",
      "/simulations",
      ...practiceForms.map((form) => `/board-prep/forms/${form.id}`),
    ])
      expect(html).toContain(`href="${href}"`);
    expect(html).toContain("No account is required.");
    expect(html).toContain("Anatomy practice offers optional saving in");
    expect(html).toContain("Other activities keep answers on the current page");
    expect(html).toContain('href="/practice/ventilation"');
    expect(html.indexOf('href="/practice/abg"')).toBeLessThan(
      html.indexOf('href="/practice/ventilation"'),
    );
    expect(html.match(/href="\/practice\/abg"/g)).toHaveLength(1);
    expect(html).not.toContain("disabled=");
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });

  it("offers direct practice, ABG and atlas entrypoints from the student page", () => {
    const html = renderToStaticMarkup(<StudentsPage />);
    for (const href of ["/practice", "/practice/abg", "/atlas"])
      expect(html).toContain(`href="${href}"`);
    expect(html).not.toContain('href="/sign-up"');
  });

  it("helps learners distinguish the short sets and discloses shared questions", () => {
    const html = renderToStaticMarkup(<PracticePage />);
    expect(html).toContain("Arterial blood gases (ABGs)");
    expect(html).toContain("Start 8-question set");
    expect(html).toContain("Start 12-question set");
    expect(html).toMatch(/These sets share 8 question(?:<!-- -->)?s/);
    expect(html).toContain("not entirely separate exams");
    expect(html).toContain(
      'href="/academy/cardiopulmonary/mechanics-of-breathing"',
    );
  });

  it("keeps radio choices, confidence and the optional timer usable without accounts", () => {
    const html = renderToStaticMarkup(
      <ExamRunner
        title="Guest practice"
        minutes={4}
        items={[questions[0]]}
        note="Original practice"
      />,
    );
    expect((html.match(/type="radio"/g) ?? []).length).toBe(
      questions[0].choices.length,
    );
    expect(html).toContain('role="timer" aria-live="off"');
    expect(html).toContain("Untimed practice");
    expect(html).toContain("Mark for review");
    expect(html).toContain("Answers stay on this page");
    expect(html).not.toContain("Sign in to practice");
  });
});
