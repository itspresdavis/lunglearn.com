export type CalculatorLibraryItem = {
  slug: string;
  title: string;
  unit: string;
  whenToUse: string;
  searchTerms?: string;
  measurements: string;
};

export const calculatorSubjects = [
  {
    id: "blood-gases",
    name: "Blood gases and acid–base",
    label: "Blood gases",
    slugs: ["acid-base", "winters-formula", "anion-gap"],
  },
  {
    id: "oxygenation",
    name: "Oxygenation",
    label: "Oxygenation",
    slugs: [
      "pf-ratio",
      "alveolar-gas",
      "aa-gradient",
      "oxygen-content",
      "oxygen-delivery",
      "oxygen-consumption",
      "oxygenation-index",
      "cylinder-duration",
    ],
  },
  {
    id: "ventilation",
    name: "Ventilation and mechanics",
    label: "Ventilation",
    slugs: [
      "predicted-body-weight",
      "ideal-body-weight",
      "minute-ventilation",
      "static-compliance",
      "dynamic-compliance",
      "airway-resistance",
      "rsbi",
      "mean-airway-pressure",
      "time-constant",
      "corrected-minute-ventilation",
      "dead-space",
    ],
  },
  {
    id: "hemodynamics",
    name: "Hemodynamics",
    label: "Hemodynamics",
    slugs: ["mean-arterial-pressure", "svr", "pvr", "stroke-volume"],
  },
  { id: "other", name: "Other calculators", label: "Other", slugs: [] },
];

export function calculatorSubject(slug: string) {
  return calculatorSubjects.find(({ slugs }) => slugs.includes(slug));
}

export function calculatorLibraryItem({
  slug,
  title,
  unit,
  whenToUse,
  searchTerms,
  inputs,
}: CalculatorSpec): CalculatorLibraryItem {
  return {
    slug,
    title,
    unit,
    whenToUse,
    searchTerms,
    measurements: inputs.map(({ label, unit }) => `${label} ${unit}`).join(" "),
  };
}

function words(text: string) {
  return (
    text
      .normalize("NFKC")
      .toLowerCase()
      // Keep short clinical abbreviations like P/F and A–a together.
      .replace(/\b([a-z])\s*[-/‐‑–]\s*([a-z])\b/g, "$1$2")
      .match(/[\p{L}\p{N}]+/gu) ?? []
  );
}

export function findCalculators(
  items: CalculatorLibraryItem[],
  query: string,
  selectedSubject?: string,
) {
  const search = words(query);
  return calculatorSubjects.flatMap(({ id, name, slugs }) => {
    if (selectedSubject && selectedSubject !== id) return [];
    const matches = items.filter((item) => {
      if (
        id === "other"
          ? calculatorSubject(item.slug)
          : !slugs.includes(item.slug)
      ) {
        return false;
      }
      if (!search.length) return true;
      const terms = words(
        `${item.title} ${item.slug} ${item.unit} ${item.whenToUse} ${item.measurements} ${item.searchTerms ?? ""} ${name}`,
      );
      return search.every((term) =>
        terms.some((word) => word.startsWith(term)),
      );
    });
    return matches.length ? [{ id, name, items: matches }] : [];
  });
}
import type { CalculatorSpec } from "@/content/tools";
