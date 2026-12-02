import { describe, expect, it } from "vitest";
import { getLesson } from "@/content/curriculum";
import { isIndexable } from "@/lib/editorial";
import { lessonFeedback } from "@/lib/lesson-feedback";

const lesson = getLesson("foundations", "what-respiratory-therapy-studies")!;

describe("the first respiratory therapy lesson", () => {
  it("keeps the revised material under clinical review and linked to original sources", () => {
    expect(lesson.editorial).toMatchObject({
      version: 2,
      status: "clinical_review_required",
      reviewer: null,
    });
    expect(isIndexable(lesson)).toBe(false);
    expect(lesson.references.map((reference) => reference.url)).toEqual(
      expect.arrayContaining([
        "https://www.bls.gov/ooh/healthcare/respiratory-therapists.htm",
        "https://www.nbrc.org/nbrcexaminations/",
        "https://www.nbrc.org/rt/",
      ]),
    );
  });

  it("distinguishes the previous and new NBRC pathways and directs learners to current requirements", () => {
    const text = lesson.blocks
      .map((block) => ("text" in block ? block.text : ""))
      .join(" ");
    expect(text).toContain("December 31, 2026");
    expect(text).toContain("December 31, 2027");
    expect(text).toContain("January 4, 2027");
    expect(text).toContain("Confirm your eligibility");
    expect(lesson.misconceptions[1].correction).toContain(
      "eligibility to attempt the Clinical Simulation Examination",
    );
  });

  it("offers feedback for each answer and explains the underlying concept", () => {
    expect(lesson.checks.length).toBeGreaterThanOrEqual(2);
    for (const check of lesson.checks) {
      expect(check.choiceRationales).toHaveLength(check.choices.length);
      expect(check.reference?.href).toMatch(/^https:\/\//);
      expect(check.answer).toBeGreaterThanOrEqual(0);
      expect(check.answer).toBeLessThan(check.choices.length);
      check.choices.forEach((_, choice) => {
        const feedback = lessonFeedback(check, choice);
        expect(feedback?.correct).toBe(choice === check.answer);
        expect(feedback?.rationale).toBeTruthy();
        expect(feedback?.reasoning).toBeTruthy();
      });
    }
  });
});
