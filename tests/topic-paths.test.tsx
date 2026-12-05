import { abgLab } from "@/content/abg-lab";
import { ventilationLab } from "@/content/ventilation-lab";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { topicPaths, topicContexts, getTopicPath } from "@/content/topic-paths";
import { findLesson } from "@/content/curriculum";
import { getAnatomy } from "@/content/anatomy";
import { getCalculator } from "@/content/tools";
import { getQuestion } from "@/content/questions";
import { getSimulation } from "@/content/simulation-cases";
import {
  findTopicFollowUp,
  findTopicPosition,
  topicStepHref,
} from "@/lib/topic-navigation";
import TopicPage, { generateMetadata } from "@/app/topics/[slug]/page";
import TopicsPage from "@/app/topics/page";
import SearchPage from "@/app/search/page";

describe("connected topic resources", () => {
  it("lets the topic directory open the authored first activity or the full path", () => {
    const html = renderToStaticMarkup(<TopicsPage />);
    for (const topic of topicPaths) {
      const [first] = topic.steps;
      const entry = html
        .split(`aria-labelledby="study-topic-${topic.slug}"`)[1]
        ?.split("</article>")[0];
      const firstHref = topicStepHref(topic.slug, first.href).replaceAll(
        "&",
        "&amp;",
      );
      expect(entry).toContain(`href="${firstHref}"`);
      expect(entry).toContain(`href="/topics/${topic.slug}"`);
      expect(entry).toContain(first.title);
      if (first.kind === "lesson") {
        const lesson = findLesson(first.id)!;
        expect(entry).toContain(`${lesson.minutes} min`);
      }
    }
    expect(html).toContain("Clinical review pending");
  });

  it("connects circulation anatomy, practice, hemodynamics and oxygen delivery", () => {
    const topic = getTopicPath("cardiopulmonary-circulation")!;
    expect(topic.patient?.href).toBe("/patients/pulmonary-hypertension");
    expect(topic.steps.map((step) => step.href)).toEqual([
      "/academy/gases-and-ventilation/oxygen-content-and-delivery",
      "/atlas/fma-9291",
      "/atlas/fma-8612",
      "/board-prep/questions/q13",
      "/calculators/pvr",
      "/board-prep/questions/q17",
    ]);
  });
  it("uses unique topics and actual free resources with canonical names", () => {
    expect(new Set(topicPaths.map((topic) => topic.slug)).size).toBe(
      topicPaths.length,
    );
    for (const topic of topicPaths) {
      expect(getTopicPath(topic.slug)).toBe(topic);
      expect(new Set(topic.steps.map((step) => step.href)).size).toBe(
        topic.steps.length,
      );
      for (const step of topic.steps) {
        const source =
          step.kind === "lab"
            ? step.id === "ventilation"
              ? ventilationLab
              : step.id === "abg"
                ? abgLab
                : undefined
            : step.kind === "lesson"
              ? findLesson(step.id)
              : step.kind === "anatomy"
                ? getAnatomy(step.id)
                : step.kind === "calculator"
                  ? getCalculator(step.id)
                  : step.kind === "question"
                    ? getQuestion(step.id)
                    : getSimulation(step.id);
        expect(source).toBeDefined();
        if (!source) throw new Error("Missing resource");
        if ("access" in source) expect(source.access).toBe("free");
        const title =
          "name" in source
            ? source.name
            : "title" in source
              ? source.title
              : `${source.topic} question`;
        expect(step.title).toBe(step.label ?? title);
        expect(step.href.startsWith("/")).toBe(true);
      }
    }
  });
  it("renders every step as a real navigable link and keeps review restrictions", async () => {
    for (const topic of topicPaths) {
      const params = Promise.resolve({ slug: topic.slug });
      const html = renderToStaticMarkup(await TopicPage({ params }));
      for (const step of topic.steps)
        expect(html).toContain(
          `href="${topicStepHref(topic.slug, step.href)}"`,
        );
      if (topic.patient) expect(html).toContain(`href="${topic.patient.href}"`);
      expect(html).toContain("Clinical review pending");
      expect((await generateMetadata({ params })).robots).toEqual({
        index: false,
        follow: true,
      });
    }
  });
  it("offers a different authored activity after each topic without adding a numbered step", async () => {
    for (const topic of topicPaths) {
      const followUp = topic.followUp!;
      expect(followUp).toBeDefined();
      expect(topic.steps.some(({ href }) => href === followUp.href)).toBe(
        false,
      );
      const html = renderToStaticMarkup(
        await TopicPage({ params: Promise.resolve({ slug: topic.slug }) }),
      );
      const href = topicStepHref(topic.slug, followUp.href).replaceAll(
        "&",
        "&amp;",
      );
      expect(html.split(`href="${href}"`)).toHaveLength(2);
      expect(html).toContain(followUp.title);
    }
  });
  it("makes paths discoverable without presenting them as reviewed", async () => {
    const html = renderToStaticMarkup(
      await SearchPage({
        searchParams: Promise.resolve({ q: "blood gases", type: "Study path" }),
      }),
    );
    expect(html).toContain('href="/topics/blood-gases"');
    expect(html).toContain("Draft or review required");
    expect(html).not.toContain("Editorially approved");
  });
});

describe("topic navigation context", () => {
  it("finds each real position and returns only the next authored resource", () => {
    for (const topic of topicContexts)
      for (const [index, step] of topic.steps.entries()) {
        const position = findTopicPosition(
          topicContexts,
          topic.slug,
          step.href,
        );
        expect(position?.index).toBe(index);
        expect(position?.next).toEqual(topic.steps[index + 1]);
      }
  });
  it("ignores missing, forged, external and unrelated contexts", () => {
    const path = topicContexts[0].steps[0].href;
    for (const slug of [null, "missing", "https://evil.example", "../account"])
      expect(findTopicPosition(topicContexts, slug, path)).toBeNull();
    expect(
      findTopicPosition(topicContexts, "airway-anatomy", "/account"),
    ).toBeNull();
    expect(findTopicPosition(topicContexts, "blood-gases", path)).toBeNull();
  });
  it("carries the selected topic in the URL without inventing saved completion", () => {
    const topic = topicContexts[0];
    const url = new URL(
      topicStepHref(topic.slug, topic.steps[0].href),
      "https://lunglearn.com",
    );
    expect(url.pathname).toBe(topic.steps[0].href);
    expect([...url.searchParams]).toEqual([["topic", topic.slug]]);
    expect(
      findTopicPosition(topicContexts, topic.slug, topic.steps.at(-1)!.href)
        ?.next,
    ).toBeUndefined();
  });
  it("merges an existing query and hash instead of creating a second question mark", () => {
    const url = new URL(
      topicStepHref("airway-anatomy", "/atlas?mode=guided&tour=airway#records"),
      "https://lunglearn.com",
    );
    expect(url.searchParams.get("mode")).toBe("guided");
    expect(url.searchParams.get("tour")).toBe("airway");
    expect(url.searchParams.get("topic")).toBe("airway-anatomy");
    expect(url.hash).toBe("#records");
    expect(topicStepHref("airway-anatomy", "https://evil.test")).toBe(
      "/topics",
    );
  });
  it("carries a lesson's location into anatomy without accepting external return links", () => {
    const source =
      "/academy/foundations/airway-nose-to-alveolus?topic=airway-anatomy#key-concepts";
    const url = new URL(
      topicStepHref("airway-anatomy", "/atlas/fma-7394", source),
      "https://lunglearn.com",
    );
    expect(url.searchParams.get("from")).toBe(source);
    expect(
      new URL(
        topicStepHref("airway-anatomy", "/atlas", "//evil.test"),
        "https://lunglearn.com",
      ).searchParams.has("from"),
    ).toBe(false);
  });
  it("keeps a valid anatomy path visible in the model workspace and practice mode", () => {
    for (const search of [
      "?structure=fma-7394",
      "?mode=practice",
      "?mode=guided&tour=airway",
    ])
      expect(
        findTopicPosition(topicContexts, "airway-anatomy", "/atlas", search)
          ?.topic.slug,
      ).toBe("airway-anatomy");
    expect(
      findTopicPosition(
        topicContexts,
        "blood-gases",
        "/atlas",
        "?mode=practice",
      ),
    ).toBeNull();
  });
  it("recognizes only the selected topic's follow-up and keeps it through a view change", () => {
    const slug = "airway-anatomy";
    expect(
      findTopicFollowUp(topicContexts, slug, "/atlas", "?mode=practice&view=3d")
        ?.slug,
    ).toBe(slug);
    expect(
      findTopicFollowUp(
        topicContexts,
        slug,
        "/atlas",
        "?mode=guided&tour=airway",
      ),
    ).toBeNull();
    expect(
      findTopicFollowUp(
        topicContexts,
        "blood-gases",
        "/atlas",
        "?mode=practice",
      ),
    ).toBeNull();
    expect(
      findTopicFollowUp(topicContexts, "blood-gases", "/practice/abg/quick")
        ?.slug,
    ).toBe("blood-gases");
    expect(
      findTopicFollowUp(topicContexts, null, "/practice/abg/quick"),
    ).toBeNull();
  });
});
