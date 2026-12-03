import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Guide, { metadata } from "@/app/board-prep/2027/page";
import BoardPage from "@/app/board-prep/page";
import { RT_2027, RT_2027_SOURCE } from "@/content/rt-exam-2027";

const sum = (items: readonly { readonly count: number }[]) =>
  items.reduce((total, item) => total + item.count, 0);

describe("2027 RT examination orientation", () => {
  it("matches the NBRC published scored and pretest structure", () => {
    expect(RT_2027.firstAdministration).toBe("January 4, 2027");
    expect(RT_2027.totalQuestions).toBe(185);
    expect(RT_2027.scoredQuestions).toBe(160);
    expect(RT_2027.pretestQuestions).toBe(25);
    expect(RT_2027.durationMinutes).toBe(240);
    expect(RT_2027.breadthQuestions).toBe(100);
    expect(RT_2027.clinicalJudgmentQuestions).toBe(60);
    expect(sum(RT_2027.breadthDomains)).toBe(100);
    expect(sum(RT_2027.clinicalJudgmentTasks)).toBe(60);
    expect(sum(RT_2027.clinicalJudgmentPatients)).toBe(60);
    expect(sum(RT_2027.clinicalJudgmentSettings)).toBe(60);
    expect(RT_2027.pediatricScoredMinimum).toBe(15);
    expect(RT_2027.pediatricScoredMaximum).toBe(18);
  });

  it("links an independent guide, the current official source, and real free activities", () => {
    const html = renderToStaticMarkup(<Guide />);
    const hub = renderToStaticMarkup(<BoardPage />);
    expect(RT_2027_SOURCE).toBe("https://www.nbrc.org/doc/RT-DCO");
    expect(html).toContain(`href="${RT_2027_SOURCE}"`);
    expect(html).toContain('href="https://www.nbrc.org/rt/"');
    expect(hub).toContain('href="/board-prep/2027"');
    for (const path of [
      "/practice/abg",
      "/practice/ventilation",
      "/simulations",
    ]) {
      expect(html).toContain(`href="${path}"`);
    }
    expect(html).toContain("not proof of objective-by-objective");
    expect(html).toContain("qualified human review");
    expect(html).toContain("independent of the NBRC");
    expect(html).toContain("limited CSE transition");
    expect(html).toContain("TMC high cut score before December 31, 2026");
    expect(html).toContain('href="https://www.nbrc.org/rt/#exam-faqs"');
    expect(html).toContain(
      'href="https://www.nbrc.org/resources/#toggle-id-62"',
    );
    expect(html).toContain("lists December 15, 2026");
    expect(html).toContain("lists December 17, 2026");
    expect(html).toContain("Use December 15 for planning");
    expect(html).toContain("on December 31, confirm directly with the NBRC");
    expect(html).toContain(
      "18 years old and hold an associate degree or higher",
    );
    expect(html).toContain(
      "Commission on Accreditation for Respiratory Care (CoARC)",
    );
    expect(html).toContain("December 31, 2027");
    expect(html).toContain("own free practice examination");
    expect(html).not.toContain("clinical-guidance-2024");
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });
});
