import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PatientAirwayFigure } from "@/components/education/patient-airway-figure";
import { patientGuides } from "@/content/patient-guides";
import { diseases } from "@/content/diseases";
import { isIndexable } from "@/lib/editorial";

describe("educational reference integrity", () => {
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
