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
    expect(html.indexOf('aria-labelledby="audiences-title"')).toBeLessThan(
      html.indexOf('id="learning-paths"'),
    );
    expect(html).toContain("Find your starting point");
    expect(html).toContain(">Students<");
    expect(html).toContain(">Professionals<");
    expect(html).toContain(">Patients &amp; families<");
    expect(html).toContain(">Educators<");
    expect(html).not.toContain('id="home-query"');
    expect(html).toContain(
      "All learning resources are free. No account required.",
    );
  });
});
