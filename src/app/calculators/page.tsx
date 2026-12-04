import type { Metadata } from "next";
import { calculators } from "@/content/tools";
import styles from "./calculator-index.module.css";
import { CalculatorLibrary } from "./calculator-library";

export const metadata: Metadata = {
  title: "Respiratory therapy calculators",
  description:
    "Educational respiratory and hemodynamic calculators with formulas, units, limits, and references.",
  alternates: { canonical: "/calculators" },
};

const subjects = [
  {
    name: "Blood gases and acid–base",
    slugs: ["acid-base", "winters-formula", "anion-gap"],
  },
  {
    name: "Oxygenation",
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
    name: "Ventilation and mechanics",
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
    name: "Hemodynamics",
    slugs: ["mean-arterial-pressure", "svr", "pvr", "stroke-volume"],
  },
];

export default function CalculatorsPage() {
  return (
    <section className={`section wrap-wide ${styles.page}`}>
      <header className={styles.heading}>
        <h1>Respiratory calculators</h1>
        <p>
          Find a calculator for the measurement you have. Every tool includes a
          worked example and sources.
        </p>
      </header>
      <CalculatorLibrary
        items={calculators.map(
          ({ slug, title, unit, whenToUse, searchTerms }) => ({
            slug,
            title,
            unit,
            whenToUse,
            searchTerms,
          }),
        )}
        subjects={subjects}
      />
      <p className={styles.scope}>
        Each calculator lists its assumptions, limits, and references. These
        educational tools do not replace clinical judgment.
      </p>
    </section>
  );
}
