import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage, { metadata } from "@/app/page";
import { quickAbgCases } from "@/content/abg-quick";

describe("homepage starting points", () => {
  it("offers the first airway lesson with topic context, daily practice and the course library", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toContain("<h1>Learn respiratory care</h1>");
    const startingActions = html.match(
      /<nav[^>]*aria-label="Start studying">(.*?)<\/nav>/s,
    )![1];
    expect(
      [...startingActions.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
    ).toEqual([
      "/academy/cardiopulmonary/airway-nose-to-alveolus?topic=airway-anatomy",
      "/practice/daily",
    ]);
    const library = html.match(
      /<nav[^>]*aria-label="Browse more study material">(.*?)<\/nav>/s,
    )![1];
    expect(library).toContain('href="/academy"');
    expect(library).toContain('href="/topics"');
    const studyTools = html.match(
      /<section[^>]*aria-labelledby="home-tools-title">(.*?)<\/section>/s,
    )![1];
    expect(
      [...studyTools.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
    ).toEqual([
      "/atlas",
      "/practice/abg/quick",
      "/calculators",
      "/reference",
      "/learn",
    ]);
    expect(html.indexOf(startingActions)).toBeLessThan(
      html.indexOf(studyTools),
    );
    expect(html).toContain('href="/atlas"');
    expect(html).toContain('href="/atlas/fma-7394?topic=airway-anatomy"');
    expect(html).toContain(
      'href="/board-prep/questions/q2?topic=airway-anatomy"',
    );
    expect(html).toContain('href="/anatomy/ATTRIBUTION.txt"');
    expect(html).toContain("Airway tree, front view");
    expect(html).toContain("BodyParts3D · CC BY 4.0");
    expect(html).toContain(
      'href="#blood-gas-question">Try a blood gas example</a>',
    );
    const search = html.match(/<form[^>]*action="\/search"[^>]*>/)?.[0];
    expect(search).toContain('role="search"');
    expect(html).toContain('id="home-library-query"');
    expect(html).toContain('class="home-resume-link" href="/learn"');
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
    expect(html).toContain('id="blood-gas-question" class="home-practice"');
    expect(html.indexOf('class="home-practice"')).toBeGreaterThan(
      html.indexOf('id="learning-paths"'),
    );
  });

  it("puts direct links for all four audiences ahead of the topic directory", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toContain('id="learning-paths"');
    const audience = html.match(
      /<nav[^>]*aria-label="Resources by audience">(.*?)<\/nav>/s,
    )![1];
    expect(
      [...audience.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
    ).toEqual(["/students", "/professionals", "/patients", "/educators"]);
    expect(html.indexOf(audience)).toBeLessThan(
      html.indexOf('id="learning-paths"'),
    );
    expect(html).toContain("Patients and families");
    expect(audience).toContain("Printable teaching outlines");
    expect(metadata.description).toContain("printable teaching outlines");
  });
});
