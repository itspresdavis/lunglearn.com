import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/content/questions", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/content/questions")>();
  return {
    ...original,
    getQuestion: (id: string) => {
      const item = original.getQuestion(id);
      return item && id === "q2"
        ? {
            ...item,
            editorial: { ...item.editorial, status: "archived" as const },
          }
        : item;
    },
  };
});

import { getTopicPath, topicContexts } from "@/content/topic-paths";
import TopicPage from "@/app/topics/[slug]/page";

describe("withdrawn questions in learning paths", () => {
  it("removes the withdrawn step while preserving the rest of the path and context", async () => {
    const topic = getTopicPath("airway-anatomy")!;
    expect(
      topic.steps.some((step) => step.href === "/board-prep/questions/q2"),
    ).toBe(false);
    expect(topic.steps.some((step) => step.kind === "lesson")).toBe(true);
    expect(topic.steps.some((step) => step.kind === "anatomy")).toBe(true);
    expect(
      topicContexts
        .find((item) => item.slug === topic.slug)
        ?.steps.some((step) => step.href === "/board-prep/questions/q2"),
    ).toBe(false);
    const html = renderToStaticMarkup(
      await TopicPage({ params: Promise.resolve({ slug: topic.slug }) }),
    );
    expect(html).not.toContain("/board-prep/questions/q2");
    expect(html).toContain("/atlas/fma-7394");
  });
});
