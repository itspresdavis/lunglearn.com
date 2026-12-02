import { describe, expect, it } from "vitest";
import { metadata as calculatorsMetadata } from "@/app/calculators/page";
import { metadata as exploreMetadata } from "@/app/explore/page";
import { generateMetadata as careerMetadata } from "@/app/explore/[slug]/page";
import { generateMetadata as specialtyMetadata } from "@/app/explore/specialties/[slug]/page";
import { metadata as schoolsMetadata } from "@/app/schools/page";
import { generateMetadata as schoolMetadata } from "@/app/schools/[slug]/page";
import { articles, specialties } from "@/content/career";
import { schools } from "@/content/schools";
import { indexablePaths } from "@/lib/catalog";
import { isIndexable } from "@/lib/editorial";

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
});
