import { abgLab } from "@/content/abg-lab";
import { quickAbgEditorial, quickAbgReferences } from "@/content/abg-quick";
import { alveolarExchange } from "@/content/alveolar-exchange";
import { circulationContent } from "@/content/circulation";
import { circulationTourActivities } from "@/content/atlas-tours";
import { hemodynamicsTeaching } from "@/content/hemodynamics";
import { ventilationLab } from "@/content/ventilation-lab";
import { anatomyRecords } from "@/content/anatomy";
import { anatomyPracticeActivity } from "@/content/anatomy-practice";
import { allCareerArticles, specialties } from "@/content/career";
import { lessons } from "@/content/curriculum";
import { diseases } from "@/content/diseases";
import { medications } from "@/content/medications";
import { patientGuides } from "@/content/patient-guides";
import { questions } from "@/content/questions";
import { simulations } from "@/content/simulation-cases";
import { calculators, referenceArticles } from "@/content/tools";
import type { Publishable } from "@/lib/editorial";

export type PublicationRecord = {
  title: string;
  href: string;
  item: Publishable;
};
/** One inventory drives editorial review and public sitemap eligibility. */
export function publicationRecords(): PublicationRecord[] {
  return [
    {
      title: alveolarExchange.title,
      href: "/atlas#gas-exchange",
      item: alveolarExchange,
    },
    {
      title: circulationContent.title,
      href: "/atlas#circulation",
      item: circulationContent,
    },
    {
      title: "Hemodynamics: pressure, flow and resistance",
      href: "/atlas#hemodynamics",
      item: hemodynamicsTeaching,
    },
    ...circulationTourActivities.map((item) => ({
      title: item.title,
      href: item.href,
      item,
    })),
    { title: abgLab.title, href: abgLab.href, item: abgLab },
    {
      title: "Quick ABG practice",
      href: "/practice/abg/quick",
      item: { editorial: quickAbgEditorial, references: quickAbgReferences },
    },
    {
      title: ventilationLab.title,
      href: ventilationLab.href,
      item: ventilationLab,
    },
    {
      title: anatomyPracticeActivity.title,
      href: anatomyPracticeActivity.href,
      item: anatomyPracticeActivity,
    },
    ...allCareerArticles().map((item) => ({
      title: item.title,
      href: specialties.some((s) => s.slug === item.slug)
        ? `/explore/specialties/${item.slug}`
        : `/explore/${item.slug}`,
      item,
    })),
    ...anatomyRecords.map((item) => ({
      title: item.name,
      href: `/atlas/${item.id}`,
      item,
    })),
    ...lessons.map((item) => ({
      title: item.title,
      href: `/academy/${item.course}/${item.slug}`,
      item,
    })),
    ...diseases.map((item) => ({
      title: item.title,
      href: `/diseases/${item.slug}`,
      item,
    })),
    ...medications.map((item) => ({
      title: item.generic,
      href: `/pharmacology/${item.slug}`,
      item,
    })),
    ...patientGuides.map((item) => ({
      title: item.title,
      href: `/patients/${item.slug}`,
      item,
    })),
    ...questions.map((item) => ({
      title: item.id,
      href: `/board-prep/questions/${item.id}`,
      item,
    })),
    ...simulations.map((item) => ({
      title: item.title,
      href: `/simulations/${item.id}`,
      item,
    })),
    ...calculators.map((item) => ({
      title: item.title,
      href: `/calculators/${item.slug}`,
      item,
    })),
    ...referenceArticles.map((item) => ({
      title: item.title,
      href: `/reference/${item.slug}`,
      item,
    })),
  ];
}
