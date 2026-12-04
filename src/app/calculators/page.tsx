import type { Metadata } from "next";
import { calculators } from "@/content/tools";
import { calculatorLibraryItem } from "@/lib/calculator-library";
import styles from "./calculator-index.module.css";
import { CalculatorLibrary } from "./calculator-library";

export const metadata: Metadata = {
  title: "Respiratory therapy calculators",
  description:
    "Educational respiratory and hemodynamic calculators with formulas, units, limits, and references.",
  alternates: { canonical: "/calculators" },
};

export default function CalculatorsPage() {
  return (
    <section className={`section wrap-wide ${styles.page}`}>
      <header className={styles.heading}>
        <h1>Respiratory calculators</h1>
        <p>
          Pick a subject or search for the measurement you have. Try a worked
          example in any calculator.
        </p>
      </header>
      <CalculatorLibrary items={calculators.map(calculatorLibraryItem)} />
      <p className={styles.scope}>
        Each calculator lists its assumptions, limits, and references. These
        educational tools do not replace clinical judgment.
      </p>
    </section>
  );
}
