import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PatientAirwayFigure } from "@/components/education/patient-airway-figure";
import PatientsPage from "@/app/patients/page";
import { searchPatientGuides } from "@/app/patients/patient-guide-search";
import PatientGuidePage, { generateMetadata } from "@/app/patients/[slug]/page";
import DiseasesPage, { metadata as diseaseMetadata } from "@/app/diseases/page";
import DiseasePage from "@/app/diseases/[slug]/page";
import ReferenceArticlePage, {
  generateMetadata as referenceMetadata,
} from "@/app/reference/[slug]/page";
import { patientGuides, patientTopicLabels } from "@/content/patient-guides";
import { diseases } from "@/content/diseases";
import { getReferenceArticle } from "@/content/tools";
import { ventilationLab } from "@/content/ventilation-lab";
import { isIndexable, type EditorialRecord } from "@/lib/editorial";

describe("educational reference integrity", () => {
  it("includes all guide links in the directory before search is used", () => {
    const html = renderToStaticMarkup(<PatientsPage />);
    expect(html).toContain('for="patient-guide-query"');
    expect(html).toContain("Lung scarring");
    expect(html).toContain('href="#equipment-tests">Tests and equipment');
    expect(html).toContain(
      'href="/patients/pulmonary-rehabilitation">Pulmonary rehabilitation',
    );
    for (const guide of patientGuides) {
      expect(html).toContain(`href="/patients/${guide.slug}"`);
    }
  });

  it("matches appointment shorthand and plain-language names in guide search", () => {
    const entries = patientGuides.map((guide) => ({
      ...guide,
      plainTopic: patientTopicLabels[guide.slug],
    }));
    for (const [term, slug] of [
      ["PFTs", "breathing-tests"],
      ["CPAP", "sleep-apnea"],
      ["home O₂", "home-oxygen"],
      ["PE", "pulmonary-embolism"],
      ["lung scarring", "pulmonary-fibrosis"],
    ]) {
      const result = searchPatientGuides(entries, term);
      expect(result.isSearching).toBe(true);
      expect(result.matching.map((guide) => guide.slug)).toEqual([slug]);
    }
  });

  it("omits the direct guide shortcut if its subject is withdrawn", () => {
    const rehab = patientGuides.find(
      ({ slug }) => slug === "pulmonary-rehabilitation",
    )!;
    const initialStatus = rehab.editorial.status;
    try {
      rehab.editorial.status = "archived";
      const html = renderToStaticMarkup(<PatientsPage />);
      expect(html).not.toContain('href="/patients/pulmonary-rehabilitation"');
      expect(html).toContain('href="#equipment-tests"');
    } finally {
      rehab.editorial.status = initialStatus;
    }
  });

  it("puts the asthma safety text before the reading and preserves the appointment and source anchors", async () => {
    const params = Promise.resolve({ slug: "asthma" });
    const html = renderToStaticMarkup(await PatientGuidePage({ params }));
    const asthma = patientGuides.find(({ slug }) => slug === "asthma")!;
    expect(html).toContain('href="#safety"');
    expect(html).toContain('href="#symptoms">Read the guide');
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
    for (const question of asthma.questions) {
      expect(html).toContain(question);
      expect(html.indexOf(question)).toBeLessThan(
        html.indexOf("Copy visit questions"),
      );
    }
    expect(html.split("Copy visit questions")).toHaveLength(2);
    expect(html).toContain('id="references"');
    expect(html).toContain(asthma.references[0].url);
    expect(html.indexOf('id="references"')).toBeLessThan(
      html.indexOf('id="related-guides"'),
    );
    expect(html).toContain('href="/patients/inhalers-and-spacers"');
    expect(html).toContain('href="/patients/breathing-tests"');
    const metadata = await generateMetadata({ params });
    expect(metadata.robots).toEqual({
      index: false,
      follow: true,
    });
    expect(metadata.openGraph).toMatchObject({
      title: "Asthma | Patient guide · Lung Learn",
      description: asthma.summary,
      url: "/patients/asthma",
      images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    });
  });

  it("omits withdrawn related guides without removing other reading options", async () => {
    const inhalers = patientGuides.find(
      ({ slug }) => slug === "inhalers-and-spacers",
    )!;
    const original = inhalers.editorial.status;
    try {
      inhalers.editorial.status = "archived";
      const params = Promise.resolve({ slug: "asthma" });
      const html = renderToStaticMarkup(await PatientGuidePage({ params }));
      expect(html).not.toContain('href="/patients/inhalers-and-spacers"');
      expect(html).toContain('href="/patients/breathing-tests"');
      expect(html).toContain('href="/patients"');
    } finally {
      inhalers.editorial.status = original;
    }
  });

  it("omits visit sharing for a withdrawn guide without indexing it", async () => {
    const params = Promise.resolve({ slug: "asthma" });
    const asthma = patientGuides.find(({ slug }) => slug === "asthma")!;
    const original = asthma.editorial.status;
    try {
      asthma.editorial.status = "archived";
      const metadata = await generateMetadata({ params });
      expect(metadata.openGraph).toBeUndefined();
      expect(metadata.robots).toMatchObject({ index: false });
      expect(
        renderToStaticMarkup(await PatientGuidePage({ params })),
      ).not.toContain("Copy visit questions");
    } finally {
      asthma.editorial.status = original;
    }
  });

  it("lists each clinical condition once and links to the patient directory", () => {
    const html = renderToStaticMarkup(<DiseasesPage />);
    for (const disease of diseases) {
      expect(html.split(`href="/diseases/${disease.slug}"`)).toHaveLength(2);
    }
    expect(html).toContain('href="/patients"');
    expect(html).toContain("Clinical review pending.");
    expect(diseaseMetadata.robots).toEqual({ index: false, follow: true });
  });

  it("offers the matching patient guide only while it is readable", async () => {
    const params = Promise.resolve({ slug: "asthma" });
    const asthma = patientGuides.find(({ slug }) => slug === "asthma")!;
    expect(renderToStaticMarkup(await DiseasePage({ params }))).toContain(
      'href="/patients/asthma">Read the patient guide',
    );
    const original = asthma.editorial.status;
    try {
      asthma.editorial.status = "archived";
      expect(renderToStaticMarkup(await DiseasePage({ params }))).not.toContain(
        'href="/patients/asthma"',
      );
    } finally {
      asthma.editorial.status = original;
    }
    expect(
      renderToStaticMarkup(
        await DiseasePage({ params: Promise.resolve({ slug: "ards" }) }),
      ),
    ).not.toContain("Read the patient guide");
  });

  it("links reference reading to its sources and an applicable practice lab", async () => {
    const params = Promise.resolve({ slug: "waveforms" });
    const article = getReferenceArticle("waveforms")!;
    const html = renderToStaticMarkup(await ReferenceArticlePage({ params }));
    expect(html).toContain('href="#references">Sources');
    expect(html).toContain('id="references"');
    expect(html).toContain(article.references[0].url);
    expect(html).toContain('href="/practice/ventilation"');
    expect((await referenceMetadata({ params })).robots).toEqual({
      index: false,
      follow: true,
    });
    const labEditorial: EditorialRecord = ventilationLab.editorial;
    const original = labEditorial.status;
    try {
      labEditorial.status = "archived";
      const html = renderToStaticMarkup(await ReferenceArticlePage({ params }));
      expect(html).not.toContain('href="/practice/ventilation"');
      expect(html).not.toContain('href="#practice"');
      expect(html).toContain('href="#references">Sources');
    } finally {
      labEditorial.status = original;
    }
  });

  it("links the home oxygen guide directly to its existing fire safety text", async () => {
    const params = Promise.resolve({ slug: "home-oxygen" });
    const html = renderToStaticMarkup(await PatientGuidePage({ params }));
    expect(html).toContain('href="#fire">Prevent fires');
    expect(html).toContain('id="fire"');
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
