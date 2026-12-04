import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/page";
import { quickAbgCases } from "@/content/abg-quick";

describe("homepage starting points", () => {
  it("puts courses and ABG practice before the atlas and other study tools", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toContain("<h1><span>Respiratory care,</span>");
    const startingActions = html.match(
      /<nav[^>]*aria-label="Start studying">(.*?)<\/nav>/s,
    )![1];
    expect(
      [...startingActions.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
    ).toEqual(["/practice/abg/quick", "/academy"]);
    const studyTools = html.match(
      /<section[^>]*aria-labelledby="home-tools-title">(.*?)<\/section>/s,
    )![1];
    expect(
      [...studyTools.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
    ).toEqual(["/calculators", "/reference", "/learn"]);
    expect(html.indexOf(startingActions)).toBeLessThan(
      html.indexOf(studyTools),
    );
    expect(html).toContain('href="/atlas"');
    expect(html).toContain('href="/academy/cardiopulmonary"');
    expect(html).toContain('href="/anatomy/ATTRIBUTION.txt"');
  });

  it("uses the canonical ABG sample and exposes a no-script rationale", () => {
    const example = quickAbgCases.find(
      ({ id }) => id === "respiratory-pattern",
    )!;
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toContain(`<dd>${example.sample.pH.toFixed(2)}</dd>`);
    expect(html).toContain(
      `<dd>${example.sample.paCO2} <span>mm Hg</span></dd>`,
    );
    expect(html).toContain(
      `<dd>${example.sample.bicarbonate} <span>mEq/L</span></dd>`,
    );
    expect(html).toContain(
      '<details class="home-demo-reasoning home-demo-fallback">',
    );
    expect(html).toContain(example.reasoning);
    expect(html).toContain('href="/practice/abg/quick#abg-quick-references"');
    expect(html).toContain("Clinical review pending.");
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
