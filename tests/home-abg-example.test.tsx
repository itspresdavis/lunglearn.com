import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HomeAbgExample } from "@/components/learning/home-abg-example";
import { quickAbgCases } from "@/content/abg-quick";

const example = quickAbgCases.find(({ id }) => id === "respiratory-pattern")!;
const lessonHref =
  "/academy/gases-and-ventilation/arterial-blood-gas-framework";

describe("landing blood gas example", () => {
  it("keeps the initial interactive attempt clear of result feedback", () => {
    const html = renderToStaticMarkup(
      <HomeAbgExample
        example={example}
        lessonHref={lessonHref}
        reviewPending
      />,
    );
    const attempt = html.split(
      '<details class="home-demo-reasoning home-demo-fallback">',
    )[0];

    expect(attempt).toContain("What is the primary disorder?");
    expect(attempt).toContain("Check answer");
    expect(attempt).not.toContain("Correct answer");
    expect(attempt).not.toContain(example.reasoning);
  });

  it("keeps the authored native reveal, sources, and only available destinations", () => {
    const html = renderToStaticMarkup(
      <HomeAbgExample
        example={example}
        lessonHref={lessonHref}
        dailyPracticeHref="/practice/daily"
        reviewPending
      />,
    );
    const fallback = html.match(
      /<details class="home-demo-reasoning home-demo-fallback">(.*?)<\/details>/s,
    )?.[1];

    expect(fallback).toContain("<summary>Show the answer</summary>");
    expect(fallback).toContain(example.interpretation);
    expect(fallback).toContain(example.reasoning);
    expect(fallback).toContain(example.response);
    expect(fallback).toContain(
      'href="/practice/abg/quick#abg-quick-references"',
    );
    expect(fallback).toContain(`href="${lessonHref}"`);
    expect(fallback).toContain('href="/practice/daily"');
    expect(fallback).not.toContain('href="/practice/abg/quick"');
    expect(html).toContain(
      "Fictional adult arterial sample. Clinical review pending.",
    );
  });
});
