import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { oxygenContent, oxygenDelivery } from "@/lib/calculators";
import { findLesson } from "@/content/curriculum";
import { isIndexable } from "@/lib/editorial";
import { PathPreview } from "@/components/learning/path-preview";
import { topicPaths } from "@/content/topic-paths";
import { topicStepHref } from "@/lib/topic-navigation";

describe("oxygen transport teaching examples", () => {
  it.each([
    [15, 5, 20.41, 1020.5],
    [7.5, 5, 10.36, 518],
    [15, 2.5, 20.41, 510.25],
    [5, 2, 7.01, 140.2],
    [20, 8, 27.11, 2168.8],
  ])(
    "independently checks Hb %s and flow %s",
    (hb, flow, expectedContent, expectedDelivery) => {
      const result = oxygenContent(hb, 1, 100);
      expect(result.ok).toBe(true);
      if (!result.ok) throw new Error(result.error);
      expect(result.value).toBeCloseTo(expectedContent, 2);
      const delivery = oxygenDelivery(result.value, flow);
      expect(delivery.ok && delivery.value).toBeCloseTo(expectedDelivery, 2);
    },
  );
  it("shows the delivery units and keeps the cited lesson under review", () => {
    const lesson = findLesson("oxygen-content-and-delivery")!;
    expect(isIndexable(lesson)).toBe(false);
    expect(lesson.editorial.version).toBe(4);
    expect(lesson.editorial.reviewer).toBeNull();
    expect(lesson.blocks).toContainEqual(
      expect.objectContaining({
        type: "equation",
        title: "Systemic oxygen delivery",
        caption: expect.stringContaining("10 dL/L"),
      }),
    );
    expect(lesson.references).toContainEqual(
      expect.objectContaining({
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3261580/",
      }),
    );
    for (const slug of lesson.prerequisites ?? []) {
      expect(findLesson(slug)?.access).toBe("free");
      expect(slug).not.toBe(lesson.slug);
    }
  });
  it("gives every topic a direct overview and starting activity without client JavaScript", () => {
    const html = renderToStaticMarkup(<PathPreview paths={topicPaths} />);
    for (const path of topicPaths) {
      expect(html).toContain(`href="/topics/${path.slug}"`);
      expect(html).toContain(
        `href="${topicStepHref(path.slug, path.steps[0].href)}"`,
      );
    }
    expect(renderToStaticMarkup(<PathPreview paths={[]} />)).toBe("");
  });
});
