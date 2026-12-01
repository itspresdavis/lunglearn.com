import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import QuestionPage, {
  generateMetadata as questionMetadata,
  generateStaticParams as questionParams,
} from "@/app/board-prep/questions/[id]/page";
import FormPage, {
  generateMetadata as formMetadata,
  generateStaticParams as formParams,
} from "@/app/board-prep/forms/[id]/page";
import PracticePage from "@/app/practice/page";
import { documents } from "@/lib/catalog";
import {
  getPublicQuestion,
  getQuestion,
  practiceForms,
  publicPracticeForms,
  publicQuestions,
  questions,
} from "@/content/questions";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

const original = questions[0];
const form = practiceForms.find((item) =>
  item.questionIds.includes(original.id),
)!;

afterEach(() => {
  questions[0] = original;
});

describe("question withdrawal", () => {
  it.each(["draft", "archived"] as const)(
    "excludes a %s question from public routes, search, and named forms",
    async (status) => {
      questions[0] = {
        ...original,
        editorial: { ...original.editorial, status },
      };

      // Keep the editorial inventory intact for correction and historic records.
      expect(getQuestion(original.id)).toBe(questions[0]);
      expect(getPublicQuestion(original.id)).toBeUndefined();
      expect(publicQuestions()).not.toContain(questions[0]);
      expect(questionParams()).not.toContainEqual({ id: original.id });
      expect(documents()).not.toContainEqual(
        expect.objectContaining({
          href: `/board-prep/questions/${original.id}`,
        }),
      );
      expect(
        await questionMetadata({
          params: Promise.resolve({ id: original.id }),
        }),
      ).toEqual({});
      await expect(
        QuestionPage({ params: Promise.resolve({ id: original.id }) }),
      ).rejects.toThrow("NEXT_NOT_FOUND");

      // A short form must not quietly lose an item while keeping its old title.
      expect(publicPracticeForms()).not.toContain(form);
      expect(formParams()).not.toContainEqual({ id: form.id });
      expect(
        await formMetadata({ params: Promise.resolve({ id: form.id }) }),
      ).toEqual({});
      await expect(
        FormPage({ params: Promise.resolve({ id: form.id }) }),
      ).rejects.toThrow("NEXT_NOT_FOUND");
      expect(renderToStaticMarkup(PracticePage())).not.toContain(
        `/board-prep/forms/${form.id}`,
      );
    },
  );

  it("keeps review-required teaching questions available to guests", async () => {
    questions[0] = {
      ...original,
      editorial: { ...original.editorial, status: "clinical_review_required" },
    };
    expect(getPublicQuestion(original.id)).toBe(questions[0]);
    expect(publicPracticeForms()).toContain(form);
    expect(questionParams()).toContainEqual({ id: original.id });
    expect(
      await questionMetadata({ params: Promise.resolve({ id: original.id }) }),
    ).toMatchObject({
      robots: { index: false },
    });
  });

  it("also hides forms with missing or empty question lists", () => {
    expect(
      publicPracticeForms(questions, [{ ...form, questionIds: ["missing"] }]),
    ).toEqual([]);
    expect(
      publicPracticeForms(questions, [{ ...form, questionIds: [] }]),
    ).toEqual([]);
    expect(getPublicQuestion("missing")).toBeUndefined();
  });
});
