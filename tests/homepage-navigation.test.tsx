import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/page";

describe("homepage starting points", () => {
  it("puts courses and ABG practice before the atlas and other study tools", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toContain("<h1>Respiratory therapy</h1>");
    const startingActions = html.match(
      /<nav[^>]*aria-label="Start studying">(.*?)<\/nav>/s,
    )![1];
    expect(
      [...startingActions.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
    ).toEqual(["/academy", "/practice/abg/quick"]);
    const studyTools = html.match(
      /<section[^>]*aria-labelledby="home-tools-title">(.*?)<\/section>/s,
    )![1];
    expect(
      [...studyTools.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
    ).toEqual(["/atlas", "/calculators", "/reference"]);
    expect(html.indexOf(startingActions)).toBeLessThan(
      html.indexOf(studyTools),
    );
    expect(html).toContain('href="/anatomy/ATTRIBUTION.txt"');
  });

  it("keeps all four audience paths before the topic list", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toContain('id="learning-paths"');
    expect(html).toContain('href="/students"');
    expect(html).toContain('href="/professionals"');
    expect(html).toContain('href="/patients"');
    expect(html).toContain('href="/educators"');
    expect(html.indexOf('aria-label="Resources by audience"')).toBeLessThan(
      html.indexOf('id="learning-paths"'),
    );
    expect(html).toContain("Patients and families");
  });
});
