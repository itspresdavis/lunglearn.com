import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { buildTopicPaths } from "@/content/topic-paths";
import { patientGuides } from "@/content/patient-guides";
import { questions } from "@/content/questions";
import { publicationRecords } from "@/lib/publication-records";
import { PathPreview } from "@/components/learning/path-preview";

describe("topic paths and publication status", () => {
  it("omits withdrawn steps of every resource kind while preserving reviewed-required teaching", () => {
    const paths = buildTopicPaths();
    const records = publicationRecords();
    const tested = new Set<string>();
    for (const path of paths) {
      for (const step of path.steps) {
        if (tested.has(step.kind)) continue;
        const record = records.find((item) => item.href === step.href);
        expect(
          record,
          `${step.kind} is in the publication inventory`,
        ).toBeDefined();
        if (!record) continue;
        const original = record.item.editorial.status;
        try {
          record.item.editorial.status = "archived";
          const refreshed = buildTopicPaths().find(
            (item) => item.slug === path.slug,
          );
          expect(refreshed?.steps).not.toContainEqual(
            expect.objectContaining({ href: step.href }),
          );
          record.item.editorial.status = "clinical_review_required";
          expect(
            buildTopicPaths().find((item) => item.slug === path.slug)?.steps,
          ).toContainEqual(expect.objectContaining({ href: step.href }));
          tested.add(step.kind);
        } finally {
          record.item.editorial.status = original;
        }
      }
    }
    expect([...tested].sort()).toEqual([
      "anatomy",
      "calculator",
      "case",
      "lab",
      "lesson",
      "question",
    ]);
  });

  it("removes a withdrawn patient link without discarding the learning path", () => {
    const guide = patientGuides.find(
      (item) => item.slug === "pulmonary-hypertension",
    )!;
    const original = guide.editorial.status;
    try {
      guide.editorial.status = "archived";
      const path = buildTopicPaths().find(
        (item) => item.slug === "cardiopulmonary-circulation",
      );
      expect(path?.patient).toBeNull();
      expect(path?.steps.length).toBeGreaterThan(0);
    } finally {
      guide.editorial.status = original;
    }
  });

  it("hides supplementary links to withdrawn resources", () => {
    const record = publicationRecords().find(
      (item) => item.href === "/atlas#circulation",
    )!;
    const original = record.item.editorial.status;
    try {
      record.item.editorial.status = "archived";
      const path = buildTopicPaths().find(
        (item) => item.slug === "cardiopulmonary-circulation",
      );
      expect(path?.resources).not.toContainEqual(
        expect.objectContaining({ href: record.href }),
      );
    } finally {
      record.item.editorial.status = original;
    }
  });

  it("hides a topic-practice link when none of its questions remain available", () => {
    const matching = questions.filter(
      (question) => question.topic === "Cardiopulmonary circulation",
    );
    expect(matching.length).toBeGreaterThan(0);
    const originals = new Map(
      matching.map((question) => [
        question.editorial,
        question.editorial.status,
      ]),
    );
    try {
      for (const editorial of originals.keys()) editorial.status = "archived";
      const path = buildTopicPaths().find(
        (item) => item.slug === "cardiopulmonary-circulation",
      );
      expect(path?.resources).not.toContainEqual(
        expect.objectContaining({
          href: "/board-prep/topics/cardiopulmonary-circulation",
        }),
      );
    } finally {
      for (const [editorial, status] of originals) editorial.status = status;
    }
  });

  it("omits empty paths and renders the homepage preview safely with no paths", () => {
    const originals = new Map(
      publicationRecords().map(({ item }) => [
        item.editorial,
        item.editorial.status,
      ]),
    );
    try {
      for (const editorial of originals.keys()) editorial.status = "archived";
      const paths = buildTopicPaths();
      expect(paths).toEqual([]);
      expect(renderToStaticMarkup(<PathPreview paths={paths} />)).toBe("");
    } finally {
      for (const [editorial, status] of originals) editorial.status = status;
    }
  });
});
