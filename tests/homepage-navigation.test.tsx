import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/page";

describe("homepage starting points", () => {
  it("opens core study tools and audience paths directly, ahead of the topic list", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toContain("<h1>Respiratory therapy</h1>");
    const studyTools = html.match(
      /<nav[^>]*aria-label="Study tools">(.*?)<\/nav>/s,
    )![1];
    expect(
      [...studyTools.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
    ).toEqual(["/academy", "/atlas", "/practice/abg/quick", "/calculators"]);
    expect(html).toContain('href="#learning-paths"');
    expect(html).toContain('id="learning-paths"');
    expect(html).toContain('href="/students"');
    expect(html).toContain('href="/professionals"');
    expect(html).toContain('href="/patients"');
    expect(html).toContain('href="/educators"');
    expect(html.indexOf('aria-label="Find resources for"')).toBeLessThan(
      html.indexOf('id="learning-paths"'),
    );
    expect(html).toContain("Patients and families");
    expect(html).not.toContain('id="home-query"');
    expect(html).toContain("Free to use. No account needed.");
  });
});
