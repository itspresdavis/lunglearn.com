import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/page";

describe("homepage starting points", () => {
  it("opens core study tools and audience paths directly, ahead of the topic list", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toContain('href="#learning-paths"');
    expect(html).toContain('id="learning-paths"');
    expect(html).toContain('href="/atlas"');
    expect(html).toContain('href="/practice/abg/quick"');
    expect(html).toContain('href="/calculators"');
    expect(html).toContain('href="/students"');
    expect(html).toContain('href="/professionals"');
    expect(html).toContain('href="/patients"');
    expect(html).toContain('href="/educators"');
    expect(html.indexOf('aria-label="Find resources for"')).toBeLessThan(
      html.indexOf('id="learning-paths"'),
    );
    expect(html).toContain("Patients and families");
    expect(html).toContain("BodyParts3D");
    expect(html).not.toContain('id="home-query"');
    expect(html).toContain(
      "All learning resources are free. No account required.",
    );
  });
});
