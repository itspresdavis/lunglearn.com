import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PatientAirwayFigure } from "@/components/education/patient-airway-figure";
import PatientsPage from "@/app/patients/page";
import PatientGuidePage, { generateMetadata } from "@/app/patients/[slug]/page";
import { patientGuides } from "@/content/patient-guides";
import { diseases } from "@/content/diseases";
import { isIndexable } from "@/lib/editorial";

describe("educational reference integrity", () => {
  it("includes all guide links in the directory before search is used", () => {
    const html = renderToStaticMarkup(<PatientsPage />);
    expect(html).toContain('for="patient-guide-query"');
    expect(html).toContain("Lung scarring");
    for (const guide of patientGuides) {
      expect(html).toContain(`href="/patients/${guide.slug}"`);
    }
  });

  it("puts the asthma safety text before the reading and preserves the appointment and source anchors", async () => {
    const params = Promise.resolve({ slug: "asthma" });
    const html = renderToStaticMarkup(await PatientGuidePage({ params }));
    const asthma = patientGuides.find(({ slug }) => slug === "asthma")!;
    expect(html).toContain('href="#safety"');
    expect(html).toContain(
      asthma.sections.find(({ id }) => id === "safety")!.text,
    );
    expect(html.indexOf('id="safety"')).toBeLessThan(
      html.indexOf('id="symptoms"'),
    );
    expect(html.indexOf('id="symptoms"')).toBeLessThan(
      html.indexOf('id="airway-figure-title"'),
    );
    expect(html).toContain('id="questions"');
    expect(html).toContain(asthma.questions[0]);
    expect(html).toContain('id="references"');
    expect(html).toContain(asthma.references[0].url);
    expect((await generateMetadata({ params })).robots).toEqual({
      index: false,
      follow: true,
    });
  });

  it("provides an accessible, explicitly schematic asthma illustration", () => {
    const html = renderToStaticMarkup(<PatientAirwayFigure />);
    expect(html).toContain('role="img"');
    expect(html).toContain("airway-figure-title");
    expect(html).toContain("airway-figure-description");
    expect(html).toContain("not to scale");
    expect(html).toContain("Clinical review is pending");
  });

  it("keeps patient section links distinct from shared guide anchors", () => {
    for (const guide of patientGuides) {
      const ids = guide.sections.map((section) => section.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).not.toContain("references");
      expect(ids).not.toContain("questions");
      expect(
        guide.sections.every((section) => section.title && section.text),
      ).toBe(true);
    }
  });

  it("keeps unreviewed patient and clinical references out of indexing", () => {
    for (const guide of patientGuides) {
      expect(isIndexable(guide)).toBe(false);
      expect(guide.editorial.reviewer).toBeNull();
    }
    for (const disease of diseases) {
      expect(isIndexable(disease)).toBe(false);
      expect(disease.editorial.reviewer).toBeNull();
    }
  });
});
