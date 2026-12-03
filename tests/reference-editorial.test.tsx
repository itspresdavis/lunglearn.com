import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PatientAirwayFigure } from "@/components/education/patient-airway-figure";
import { EditorialNote } from "@/components/prose";
import { patientGuides } from "@/content/patient-guides";
import { diseases } from "@/content/diseases";
import { isIndexable, type Publishable } from "@/lib/editorial";
import { publicationRecords } from "@/lib/publication-records";
import PatientsPage from "@/app/patients/page";
import DiseasesPage from "@/app/diseases/page";
import AnatomyPage from "@/app/atlas/[id]/page";
import PatientGuidePage, {
  generateMetadata as patientMetadata,
  generateStaticParams as patientParams,
} from "@/app/patients/[slug]/page";
import DiseasePage, {
  generateMetadata as diseaseMetadata,
  generateStaticParams as diseaseParams,
} from "@/app/diseases/[slug]/page";

const approvedFixture: Publishable = {
  editorial: {
    contentClass: "clinical_education",
    status: "published",
    author: "Test fixture",
    version: 2,
    reviewedVersion: 2,
    reviewer: {
      name: "Fixture reviewer",
      credentials: "Test credentials",
      verifiedOn: "2020-01-01",
    },
    reviewedOn: "2020-01-01",
    reviewDueOn: "2099-01-01",
    reviewEvidenceUrl: "https://example.org/test-review",
    publishedOn: "2020-02-01",
    corrections: [],
  },
  references: [
    {
      title: "Fixture citation",
      source: "Test source",
      url: "https://example.org/test-source",
    },
  ],
};

describe("public review attribution", () => {
  it("shows a dated reviewer credit only after the recorded version passes the publication checks", () => {
    expect(isIndexable(approvedFixture)).toBe(true);
    const html = renderToStaticMarkup(<EditorialNote item={approvedFixture} />);
    expect(html).toContain("Published 2020-02-01");
    expect(html).toContain(
      "Reviewed by Fixture reviewer, Test credentials on 2020-01-01",
    );
  });

  it("distinguishes a documented approval from publication", () => {
    const item: Publishable = {
      ...approvedFixture,
      editorial: {
        ...approvedFixture.editorial,
        status: "approved",
        publishedOn: null,
      },
    };
    const html = renderToStaticMarkup(<EditorialNote item={item} />);
    expect(isIndexable(item)).toBe(false);
    expect(html).toContain("Approved for publication");
    expect(html).not.toContain("Published");
  });

  it.each([
    { editorial: { ...approvedFixture.editorial, version: 3 } },
    {
      editorial: { ...approvedFixture.editorial, reviewEvidenceUrl: undefined },
    },
    {
      editorial: {
        ...approvedFixture.editorial,
        status: "approved" as const,
        reviewer: null,
      },
    },
    { references: [] },
  ])("withholds review credit for incomplete evidence", (patch) => {
    const item = { ...approvedFixture, ...patch };
    const html = renderToStaticMarkup(<EditorialNote item={item} />);
    expect(isIndexable(item)).toBe(false);
    expect(html).toContain("Clinical review required");
    expect(html).not.toContain("Fixture reviewer");
    expect(html).not.toContain("Published");
  });

  it("withdraws the positive review badge when the scheduled review is due", () => {
    const item = {
      ...approvedFixture,
      editorial: { ...approvedFixture.editorial, reviewDueOn: "2021-01-01" },
    };
    const html = renderToStaticMarkup(<EditorialNote item={item} />);
    expect(isIndexable(item)).toBe(false);
    expect(html).toContain("Review overdue");
    expect(html).not.toContain("Fixture reviewer");
  });
});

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
      expect(ids).not.toContain("teach-back");
      expect(
        guide.sections.every((section) => section.title && section.text),
      ).toBe(true);
    }
  });

  it("renders the asthma handout with sourced sections, a teach-back and an external Spanish resource", async () => {
    const params = { params: Promise.resolve({ slug: "asthma" }) };
    const html = renderToStaticMarkup(await PatientGuidePage(params));
    const guide = patientGuides.find((item) => item.slug === "asthma")!;
    const urls = guide.references.map((reference) => reference.url);

    expect(guide.editorial).toMatchObject({
      version: 4,
      status: "clinical_review_required",
      reviewer: null,
      reviewedOn: null,
    });
    expect(
      guide.sections.every(({ source }) => urls.includes(source?.url ?? "")),
    ).toBe(true);
    expect(html).toContain("Print this guide");
    expect(html).toContain('dateTime="2026-12-03"');
    expect(html).toContain('id="teach-back"');
    expect(html).toContain('href="#safety"');
    expect(html).toContain(
      'href="https://medlineplus.gov/spanish/asthma.html"',
    );
    expect(html).toContain('hrefLang="es"');
    expect(html).not.toContain('href="/patients/es/asthma"');
    await expect(patientMetadata(params)).resolves.toMatchObject({
      alternates: { canonical: "/patients/asthma" },
      robots: { index: false, follow: true },
    });
  });

  it("presents very hard breathing and lack of relief as independent reasons to get emergency help", async () => {
    const params = { params: Promise.resolve({ slug: "asthma" }) };
    const html = renderToStaticMarkup(await PatientGuidePage(params));

    expect(html).toContain(
      "get emergency help right away if breathing is very hard or if your prescribed quick-relief medicine is not easing your symptoms",
    );
    expect(html).toContain("In the United States, call 911.");
    expect(html).toContain(
      'href="https://www.nhlbi.nih.gov/health/asthma/attacks"',
    );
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

  it.each(["draft", "archived"] as const)(
    "blocks %s patient and disease URLs while retaining editorial records",
    async (status) => {
      const guide = patientGuides.find((item) => item.slug === "asthma")!;
      const disease = diseases.find((item) => item.slug === "asthma")!;
      const params = { params: Promise.resolve({ slug: "asthma" }) };
      const guideStatus = guide.editorial.status;
      const diseaseStatus = disease.editorial.status;
      try {
        guide.editorial.status = status;
        disease.editorial.status = status;
        const patientDirectory = renderToStaticMarkup(<PatientsPage />);
        const diseaseDirectory = renderToStaticMarkup(<DiseasesPage />);
        const lungAtlas = renderToStaticMarkup(
          await AnatomyPage({ params: Promise.resolve({ id: "text-lung" }) }),
        );
        expect(patientDirectory).not.toContain('href="/patients/asthma"');
        expect(diseaseDirectory).not.toContain('href="/diseases/asthma"');
        expect(lungAtlas).not.toContain('href="/diseases/asthma"');
        expect(patientDirectory).toContain('href="/patients/copd"');
        expect(diseaseDirectory).toContain('href="/diseases/copd"');
        expect(lungAtlas).toContain('href="/diseases/copd"');
        expect(patientParams()).not.toContainEqual({ slug: "asthma" });
        expect(diseaseParams()).not.toContainEqual({ slug: "asthma" });
        await expect(patientMetadata(params)).resolves.toEqual({});
        await expect(diseaseMetadata(params)).resolves.toEqual({});
        await expect(PatientGuidePage(params)).rejects.toThrow(/404/);
        await expect(DiseasePage(params)).rejects.toThrow(/404/);
        expect(publicationRecords().map(({ href }) => href)).toEqual(
          expect.arrayContaining(["/patients/asthma", "/diseases/asthma"]),
        );
      } finally {
        guide.editorial.status = guideStatus;
        disease.editorial.status = diseaseStatus;
      }
    },
  );
});
