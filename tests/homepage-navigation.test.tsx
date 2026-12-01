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
    expect(html.indexOf('aria-label="Resources by audience"')).toBeLessThan(
      html.indexOf('id="learning-paths"'),
    );
    expect(html).toContain(
      "All learning resources are free. No account required.",
    );
  });
});
