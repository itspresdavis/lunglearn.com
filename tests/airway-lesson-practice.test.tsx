import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LessonRecall } from "@/components/lesson-check";
import { getLesson } from "@/content/curriculum";
import { isIndexable } from "@/lib/editorial";
import { lessonFeedback } from "@/lib/lesson-feedback";

const lesson = getLesson("cardiopulmonary", "airway-nose-to-alveolus")!;

describe("airway lesson practice", () => {
  it("checks the tracheal split, the respiratory zone, and bronchial anatomy with cited feedback", () => {
    expect(lesson.editorial).toMatchObject({
      status: "clinical_review_required",
      version: 3,
      reviewer: null,
    });
    expect(isIndexable(lesson)).toBe(false);
    expect(lesson.checks.map(({ choices, answer }) => choices[answer])).toEqual(
      [
        "The right and left main bronchi",
        "Respiratory bronchioles",
        "The right is shorter, wider, and more vertical.",
      ],
    );
    for (const check of lesson.checks) {
      expect(
        lesson.references.some(({ url }) => url === check.reference?.href),
      ).toBe(true);
      for (const [choice] of check.choices.entries()) {
        expect(lessonFeedback(check, choice)?.rationale).toBeTruthy();
      }
    }
  });

  it("opens one question with no preselected or disclosed answer", () => {
    const html = renderToStaticMarkup(<LessonRecall checks={lesson.checks} />);
    expect(html).toContain("Question 1 of 3");
    expect(html).toContain(lesson.checks[0].question);
    expect(html).not.toContain(lesson.checks[1].question);
    expect(html).not.toContain(lesson.checks[0].explanation);
    expect(html).not.toContain("checked");
  });
});
