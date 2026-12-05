import { afterEach, describe, expect, it } from "vitest";
import { quickAbgEditorial } from "@/content/abg-quick";
import { lessons } from "@/content/curriculum";
import { diseases } from "@/content/diseases";
import { questions } from "@/content/questions";
import { documents, queryCatalog } from "@/lib/catalog";
import { publicationRecords } from "@/lib/publication-records";

const originalDisease = diseases[0];
const originalQuestion = questions[0];
const originalAbgStatus = quickAbgEditorial.status;
const airwayIndex = lessons.findIndex(
  ({ slug }) => slug === "airway-nose-to-alveolus",
);
const originalAirwayLesson = lessons[airwayIndex];

afterEach(() => {
  diseases[0] = originalDisease;
  questions[0] = originalQuestion;
  quickAbgEditorial.status = originalAbgStatus;
  lessons[airwayIndex] = originalAirwayLesson;
});

describe("search publication status", () => {
  it.each(["draft", "archived"] as const)(
    "excludes a %s clinical resource from both search interfaces",
    (status) => {
      const href = `/diseases/${originalDisease.slug}`;
      expect(queryCatalog(originalDisease.title, Infinity)).toContainEqual(
        expect.objectContaining({ href }),
      );

      diseases[0] = {
        ...originalDisease,
        editorial: { ...originalDisease.editorial, status },
      };

      // The editorial inventory must keep the item for correction and review.
      expect(publicationRecords()).toContainEqual(
        expect.objectContaining({ href, item: diseases[0] }),
      );
      expect(documents()).not.toContainEqual(expect.objectContaining({ href }));
      expect(queryCatalog(originalDisease.title, Infinity)).not.toContainEqual(
        expect.objectContaining({ href }),
      );
    },
  );

  it("checks a question's current status rather than the cached search index", () => {
    const href = `/board-prep/questions/${originalQuestion.id}`;
    expect(queryCatalog(originalQuestion.stem, Infinity)).toContainEqual(
      expect.objectContaining({ href }),
    );
    questions[0] = {
      ...originalQuestion,
      editorial: { ...originalQuestion.editorial, status: "archived" },
    };
    expect(queryCatalog(originalQuestion.stem, Infinity)).not.toContainEqual(
      expect.objectContaining({ href }),
    );
  });

  it("removes quick ABG practice from the catalog when the activity is withdrawn", () => {
    const href = "/practice/abg/quick";
    expect(queryCatalog("ABGs", Infinity)).toContainEqual(
      expect.objectContaining({ href }),
    );
    quickAbgEditorial.status = "archived";
    expect(queryCatalog("ABGs", Infinity)).not.toContainEqual(
      expect.objectContaining({ href }),
    );
  });

  it("keeps review-required resources searchable for free learners", () => {
    const href = `/diseases/${originalDisease.slug}`;
    diseases[0] = {
      ...originalDisease,
      editorial: {
        ...originalDisease.editorial,
        status: "clinical_review_required",
      },
    };
    expect(queryCatalog(originalDisease.title, Infinity)).toContainEqual(
      expect.objectContaining({ href, access: "free" }),
    );
  });

  it.each(["draft", "archived"] as const)(
    "removes a teaching outline from current search when its source is %s",
    (status) => {
      const href =
        "/educators/resources/cardiopulmonary/airway-nose-to-alveolus";
      expect(queryCatalog("airway teaching outline")[0]?.href).toBe(href);
      lessons[airwayIndex] = {
        ...originalAirwayLesson,
        editorial: { ...originalAirwayLesson.editorial, status },
      };
      expect(documents()).not.toContainEqual(expect.objectContaining({ href }));
      expect(
        queryCatalog("airway teaching outline", Infinity),
      ).not.toContainEqual(expect.objectContaining({ href }));
    },
  );
});
