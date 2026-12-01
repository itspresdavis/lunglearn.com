import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BoardPage, { metadata as boardMetadata } from "@/app/board-prep/page";
import TopicPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/board-prep/topics/[topic]/page";
import { questions, type Question } from "@/content/questions";
import { getPracticeTopic, practiceTopics } from "@/lib/practice-topics";

const forbidden = vi.hoisted(() => ({
  session: vi.fn(() => {
    throw new Error("Public topic practice must not query a session");
  }),
  store: vi.fn(() => {
    throw new Error("Public topic practice must not open an account store");
  }),
}));
vi.mock("@/lib/session", () => ({ currentSession: forbidden.session }));
vi.mock("@/server/runtime-store", () => ({
  getStore: forbidden.store,
  accountsAvailable: () => false,
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

describe("focused practice from the existing question inventory", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      "fetch",
      vi.fn(() => {
        throw new Error("No network is needed to render public practice");
      }),
    );
  });
  afterEach(() => {
    expect(forbidden.session).not.toHaveBeenCalled();
    expect(forbidden.store).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
  it("groups every available respiratory question once without treating credential trivia as clinical practice", () => {
    const topics = practiceTopics();
    const ids = topics.flatMap((topic) =>
      topic.questions.map((question) => question.id),
    );
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(
      expect.arrayContaining(
        questions
          .filter((question) => question.topic !== "Credential")
          .map((question) => question.id),
      ),
    );
    expect(ids).not.toContain("q7");
    expect(ids).not.toContain("q8");
    expect(new Set(topics.map((topic) => topic.slug)).size).toBe(topics.length);
    for (const topic of topics) {
      expect(topic.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(
        topic.questions.every((question) => question.topic === topic.title),
      ).toBe(true);
      expect(topic.suggestedMinutes).toBeGreaterThan(0);
      expect(getPracticeTopic(topic.slug)?.questions).toEqual(topic.questions);
    }
  });
  it("respects publication availability while historical premium tags cannot remove free practice", () => {
    const sample = questions[0];
    const fixtures: Question[] = [
      { ...sample, id: "visible-legacy", access: "premium" },
      {
        ...sample,
        id: "draft",
        editorial: { ...sample.editorial, status: "draft" },
      },
      {
        ...sample,
        id: "withdrawn",
        editorial: { ...sample.editorial, status: "archived" },
      },
    ];
    expect(
      practiceTopics(fixtures).flatMap((topic) =>
        topic.questions.map((question) => question.id),
      ),
    ).toEqual(["visible-legacy"]);
    expect(practiceTopics([])).toEqual([]);
  });
  it("connects the hub to topic sessions while retaining existing forms and individual-question URLs", () => {
    const html = renderToStaticMarkup(<BoardPage />);
    for (const topic of practiceTopics()) {
      expect(html).toContain(`href="/board-prep/topics/${topic.slug}"`);
      expect(html).toContain(
        `${topic.questions.length} ${topic.questions.length === 1 ? "question" : "questions"}`,
      );
    }
    expect(html).toContain('href="/board-prep/forms/short-form-free"');
    expect(html).toContain('href="/board-prep/forms/short-form-premium"');
    for (const question of questions)
      expect(html).toContain(`href="/board-prep/questions/${question.id}"`);
    expect(html).toContain("Examination information questions");
    expect(html).toContain("not represent complete examination coverage");
    expect(boardMetadata.robots).toEqual({ index: false, follow: true });
  });
  it("renders every topic session using real question controls, including one-question sessions, without accounts", async () => {
    const topics = practiceTopics();
    expect(generateStaticParams()).toEqual(
      topics.map((topic) => ({ topic: topic.slug })),
    );
    for (const topic of topics) {
      const params = Promise.resolve({ topic: topic.slug });
      const html = renderToStaticMarkup(await TopicPage({ params }));
      expect(html).toContain(topic.questions[0].stem);
      expect(html.match(/type="radio"/g)).toHaveLength(
        topic.questions[0].choices.length,
      );
      expect(html).toContain(`0 of ${topic.questions.length} answered`);
      expect(html).toContain("Untimed practice");
      expect(html).toContain("No account is required");
      expect(html).toContain("await clinical review");
      expect(html).toContain("Answers stay on this page");
      expect(html).toContain('href="/board-prep"');
      expect(html).not.toMatch(
        /href="\/(?:sign-in|sign-up|account\/billing|api\/billing\/checkout)/,
      );
      if (topic.questions.length === 1) {
        expect(html).toContain("Finish &amp; review");
        expect(html).not.toContain("Next question");
      }
      expect((await generateMetadata({ params })).robots).toEqual({
        index: false,
        follow: true,
      });
    }
  });
  it("rejects unknown or noncanonical topic URLs instead of falling back to an unrelated set", async () => {
    for (const topic of [
      "missing",
      "Credential",
      "credential",
      "__proto__",
      "blood gas",
      "../account",
    ]) {
      expect(getPracticeTopic(topic)).toBeUndefined();
      const params = Promise.resolve({ topic });
      await expect(TopicPage({ params })).rejects.toThrow("NEXT_NOT_FOUND");
      expect(await generateMetadata({ params })).toEqual({});
    }
  });
});
