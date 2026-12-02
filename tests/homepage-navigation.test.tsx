import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/page";

describe("homepage starting points", () => {
  it("offers a choice of topics and audience paths before the detailed preview", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toContain('href="#learning-paths"');
    expect(html).toContain('id="learning-paths"');
    expect(html).toContain('href="/atlas"');
    expect(html).toContain('href="/students"');
    expect(html).toContain('href="/professionals"');
    expect(html).toContain('href="/patients"');
    expect(html).toContain('href="/educators"');
    expect(html).toContain('href="/professionals/ce-finder"');
    expect(html.indexOf('aria-label="Find resources for"')).toBeLessThan(
      html.indexOf('id="learning-paths"'),
    );
    expect(html.indexOf('aria-label="Find resources for"')).toBeLessThan(
      html.indexOf('class="signature-plate"'),
    );
    expect(html).toContain("I’m studying respiratory therapy");
    expect(html).toContain("I’m a healthcare professional");
    expect(html).toContain("I want to understand lung health");
    expect(html).toContain("I teach respiratory care");
    expect(html).not.toContain('id="home-query"');
    expect(html).toContain(
      "All learning resources are free. No account required.",
    );
  });
});
