import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import type { Metadata } from "next";
import AcademyPage from "@/app/academy/page";
import LessonPage, * as lessonRoute from "@/app/academy/[course]/[slug]/page";
import AtlasPage from "@/app/atlas/page";
import AnatomyPage, * as anatomyRoute from "@/app/atlas/[id]/page";
import CalculatorsPage from "@/app/calculators/page";
import CalculatorPage, * as calculatorRoute from "@/app/calculators/[slug]/page";
import PharmacologyPage from "@/app/pharmacology/page";
import MedicationPage, * as medicationRoute from "@/app/pharmacology/[slug]/page";
import AbgPage, * as abgRoute from "@/app/practice/abg/page";
import VentilationPage, * as ventilationRoute from "@/app/practice/ventilation/page";
import PracticePage from "@/app/practice/page";
import { abgLab } from "@/content/abg-lab";
import { anatomyPracticeActivity } from "@/content/anatomy-practice";
import { anatomyRecords } from "@/content/anatomy";
import { lessons } from "@/content/curriculum";
import { medications } from "@/content/medications";
import { calculators } from "@/content/tools";
import { ventilationLab } from "@/content/ventilation-lab";
import { documents } from "@/lib/catalog";
import type { Publishable } from "@/lib/editorial";
import { publicationRecords } from "@/lib/publication-records";

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useSearchParams: () => new URLSearchParams("view=text"),
}));

function detailFixture<Params extends Record<string, string>>(
  item: Publishable,
  href: string,
  params: Params,
  page: (input: { params: Promise<Params> }) => Promise<ReactElement>,
  route: {
    generateMetadata: (input: { params: Promise<Params> }) => Promise<Metadata>;
    generateStaticParams: () => Params[];
  },
) {
  const input = { params: Promise.resolve(params) };
  return {
    item,
    href,
    params,
    metadata: () => route.generateMetadata(input),
    staticParams: route.generateStaticParams,
    render: () => page(input),
  };
}

const lesson = lessons[0];
const anatomy = anatomyRecords.find(({ id }) => id === "fma-7394")!;
const calculator = calculators[0];
const medication = medications[0];

const details = [
  detailFixture(
    lesson,
    `/academy/${lesson.course}/${lesson.slug}`,
    { course: lesson.course, slug: lesson.slug },
    LessonPage,
    lessonRoute,
  ),
  detailFixture(
    anatomy,
    `/atlas/${anatomy.id}`,
    { id: anatomy.id },
    AnatomyPage,
    anatomyRoute,
  ),
  detailFixture(
    calculator,
    `/calculators/${calculator.slug}`,
    { slug: calculator.slug },
    CalculatorPage,
    calculatorRoute,
  ),
  detailFixture(
    medication,
    `/pharmacology/${medication.slug}`,
    { slug: medication.slug },
    MedicationPage,
    medicationRoute,
  ),
];

describe("editorial withdrawal", () => {
  it.each(details)(
    "withdraws $href from direct routes, static generation and discovery",
    async ({ item, href, params, metadata, staticParams, render }) => {
      expect(staticParams()).toContainEqual(params);
      expect(await metadata()).toMatchObject({
        robots: { index: false, follow: true },
      });
      const editorial = item.editorial;
      try {
        for (const status of ["draft", "archived"] as const) {
          item.editorial = { ...editorial, status };
          expect(staticParams()).not.toContainEqual(params);
          expect(await metadata()).toEqual({});
          await expect(render()).rejects.toThrow(/404/);
          expect(documents()).not.toContainEqual(
            expect.objectContaining({ href }),
          );
          expect(publicationRecords()).toContainEqual(
            expect.objectContaining({ href, item }),
          );
        }
      } finally {
        item.editorial = editorial;
      }
    },
  );

  it("withdraws archived items from their public directories", async () => {
    const items = [lesson, anatomy, calculator, medication];
    const originals = items.map((item) => item.editorial);
    try {
      for (const item of items)
        item.editorial = { ...item.editorial, status: "archived" };
      expect(renderToStaticMarkup(AcademyPage())).not.toContain(
        details[0].href,
      );
      const atlas = await AtlasPage({
        searchParams: Promise.resolve({ view: "text" }),
      });
      expect(renderToStaticMarkup(atlas)).not.toContain(details[1].href);
      expect(renderToStaticMarkup(CalculatorsPage())).not.toContain(
        details[2].href,
      );
      expect(renderToStaticMarkup(PharmacologyPage())).not.toContain(
        details[3].href,
      );
    } finally {
      items.forEach((item, index) => {
        item.editorial = originals[index];
      });
    }
  });

  it("withdraws standalone labs and anatomy practice from their routes and browse hub", async () => {
    const items: Publishable[] = [
      abgLab,
      ventilationLab,
      anatomyPracticeActivity,
    ];
    const originals = items.map((item) => item.editorial);
    try {
      for (const item of items)
        item.editorial = { ...item.editorial, status: "draft" };
      expect(abgRoute.generateMetadata()).toEqual({});
      expect(ventilationRoute.generateMetadata()).toEqual({});
      expect(AbgPage).toThrow(/404/);
      expect(VentilationPage).toThrow(/404/);
      await expect(
        AtlasPage({ searchParams: Promise.resolve({ mode: "practice" }) }),
      ).rejects.toThrow(/404/);
      const practice = renderToStaticMarkup(PracticePage());
      expect(practice).not.toContain('href="/practice/abg"');
      expect(practice).not.toContain('href="/practice/ventilation"');
      expect(practice).not.toContain('href="/atlas?mode=practice"');
    } finally {
      items.forEach((item, index) => {
        item.editorial = originals[index];
      });
    }
  });
});
