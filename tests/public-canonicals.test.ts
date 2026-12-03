import { afterEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../next.config";
import { generateMetadata as calculatorMetadata } from "@/app/calculators/[slug]/page";
import { metadata as calculatorsMetadata } from "@/app/calculators/page";
import { generateMetadata as anatomyMetadata } from "@/app/atlas/[id]/page";
import { generateMetadata as educatorMetadata } from "@/app/educators/page";
import { metadata as exploreMetadata } from "@/app/explore/page";
import { generateMetadata as careerMetadata } from "@/app/explore/[slug]/page";
import { generateMetadata as specialtyMetadata } from "@/app/explore/specialties/[slug]/page";
import { metadata as patientsMetadata } from "@/app/patients/page";
import { metadata as professionalsMetadata } from "@/app/professionals/page";
import { metadata as schoolsMetadata } from "@/app/schools/page";
import { generateMetadata as schoolMetadata } from "@/app/schools/[slug]/page";
import { metadata as studentsMetadata } from "@/app/students/page";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { anatomyRecords } from "@/content/anatomy";
import { articles, specialties } from "@/content/career";
import { schools } from "@/content/schools";
import { calculators } from "@/content/tools";
import { indexablePaths } from "@/lib/catalog";
import { isIndexable, type Publishable } from "@/lib/editorial";
import * as publications from "@/lib/publication-records";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("public canonical URLs", () => {
  it("uses the sitemap URL for each indexable directory", () => {
    const paths = indexablePaths();
    for (const [path, metadata] of [
      ["/explore", exploreMetadata],
      ["/schools", schoolsMetadata],
      ["/calculators", calculatorsMetadata],
    ] as const) {
      expect(paths).toContain(path);
      expect(metadata.alternates?.canonical).toBe(path);
    }
  });

  it("shares each public audience landing page with its own title and canonical URL", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ACCOUNTS_ENABLED", "false");
    const paths = indexablePaths();
    for (const [path, metadata] of [
      ["/educators", await educatorMetadata()],
      ["/patients", patientsMetadata],
      ["/professionals", professionalsMetadata],
      ["/students", studentsMetadata],
    ] as const) {
      expect(paths).toContain(path);
      expect(metadata.robots).toBeUndefined();
      expect(metadata.alternates?.canonical).toBe(path);
      expect(metadata.openGraph).toMatchObject({
        title: `${metadata.title} · Lung Learn`,
        url: path,
        description: metadata.description,
        images: [{ url: "/opengraph-image", alt: "Lung Learn" }],
      });
    }
  });

  it("uses the matching sitemap URL for every career and school record", async () => {
    const paths = indexablePaths();
    for (const article of articles) {
      const path = `/explore/${article.slug}`;
      expect(paths.includes(path)).toBe(isIndexable(article));
      expect(
        (
          await careerMetadata({
            params: Promise.resolve({ slug: article.slug }),
          })
        ).alternates?.canonical,
      ).toBe(path);
      expect(
        (
          await careerMetadata({
            params: Promise.resolve({ slug: article.slug }),
          })
        ).robots,
      ).toEqual({ index: isIndexable(article), follow: true });
    }
    for (const article of specialties) {
      const path = `/explore/specialties/${article.slug}`;
      expect(paths.includes(path)).toBe(isIndexable(article));
      expect(
        (
          await specialtyMetadata({
            params: Promise.resolve({ slug: article.slug }),
          })
        ).alternates?.canonical,
      ).toBe(path);
      expect(
        (
          await specialtyMetadata({
            params: Promise.resolve({ slug: article.slug }),
          })
        ).robots,
      ).toEqual({ index: isIndexable(article), follow: true });
    }
    for (const school of schools) {
      const path = `/schools/${school.slug}`;
      expect(paths).toContain(path);
      expect(
        (
          await schoolMetadata({
            params: Promise.resolve({ slug: school.slug }),
          })
        ).alternates?.canonical,
      ).toBe(path);
    }
  });

  it("does not invent a canonical URL for an unknown record", async () => {
    const params = Promise.resolve({ slug: "not-a-real-record" });
    expect(await careerMetadata({ params })).toEqual({});
    expect(await specialtyMetadata({ params })).toEqual({});
    expect(await schoolMetadata({ params })).toEqual({});
  });

  it("retains draft crawler rules while setting canonical paths for atlas and calculator records", async () => {
    const anatomy = anatomyRecords.find((record) => !isIndexable(record))!;
    const calculator = calculators.find((record) => !isIndexable(record))!;
    expect(
      await anatomyMetadata({ params: Promise.resolve({ id: anatomy.id }) }),
    ).toMatchObject({
      alternates: { canonical: `/atlas/${anatomy.id}` },
      robots: { index: false, follow: true },
    });
    expect(
      await calculatorMetadata({
        params: Promise.resolve({ slug: calculator.slug }),
      }),
    ).toMatchObject({
      alternates: { canonical: `/calculators/${calculator.slug}` },
      robots: { index: false, follow: true },
    });
  });

  it("excludes embedded activities from the sitemap even after editorial publication", () => {
    const published: Publishable = {
      editorial: {
        status: "published",
        contentClass: "career_fact",
        author: "Lung Learn",
        version: 1,
        publishedOn: "2026-01-01",
        reviewer: null,
        reviewedOn: null,
        corrections: [],
      },
      references: [
        { title: "Example source", source: "NIH", url: "https://www.nih.gov/" },
      ],
    };
    expect(isIndexable(published)).toBe(true);
    vi.spyOn(publications, "publicationRecords").mockReturnValue(
      ["/reference/test", "/atlas#gas-exchange", "/atlas?mode=practice"].map(
        (href) => ({ href, title: "Fixture", item: published }),
      ),
    );
    const paths = indexablePaths();
    expect(paths).toContain("/reference/test");
    expect(paths).not.toContain("/atlas");
    expect(paths).not.toContain("/atlas#gas-exchange");
    expect(paths).not.toContain("/atlas?mode=practice");
  });

  it("normalizes the public origin and limits indexing to its hostname", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://lunglearn.com/");
    expect(robots().sitemap).toBe("https://lunglearn.com/sitemap.xml");
    expect(sitemap().map(({ url }) => url)).toContain(
      "https://lunglearn.com/educators",
    );
    const headers = await nextConfig.headers?.();
    expect(headers).toContainEqual({
      source: "/:path*",
      missing: [{ type: "host", value: "lunglearn\\.com" }],
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    });
    expect(await nextConfig.redirects?.()).toEqual([
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.lunglearn\\.com" }],
        destination: "https://lunglearn.com/:path*",
        permanent: true,
      },
    ]);
  });

  it("suppresses all preview indexing without redirecting a preview request", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(sitemap()).toEqual([]);
    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    expect(await nextConfig.headers?.()).toContainEqual({
      source: "/:path*",
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    });
    expect(await nextConfig.redirects?.()).toEqual([]);
  });
});
