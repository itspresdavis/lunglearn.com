import type { Metadata } from "next";
import Link from "next/link";
import { References } from "@/components/prose";
import {
  quickAbgCases,
  quickAbgEditorial,
  quickAbgReferences,
} from "@/content/abg-quick";
import { isIndexable, isPubliclyReadable } from "@/lib/editorial";
import { AbgPracticeHeader } from "../abg-practice-header";
import styles from "../abg-practice.module.css";
import { AbgQuickDrill } from "./abg-quick-drill";

export const metadata: Metadata = {
  title: "Quick ABG practice",
  description:
    "Play short rounds with fictional arterial blood gases. Practice reading pH, naming acid–base patterns, and spotting mixed disorders.",
  alternates: { canonical: "/practice/abg/quick" },
  robots: { index: false, follow: true },
};

export default function AbgQuickPage() {
  const readable = isPubliclyReadable(quickAbgEditorial.status);
  const reviewed = isIndexable({
    editorial: quickAbgEditorial,
    references: quickAbgReferences,
  });
  return (
    <article className={`section wrap ${styles.page}`}>
      <AbgPracticeHeader active="quick" />
      {readable ? (
        <AbgQuickDrill cases={quickAbgCases} />
      ) : (
        <p>This practice is currently unavailable.</p>
      )}
      <footer className={styles.studyNotes}>
        <p className={styles.notice}>
          Fictional adult arterial samples.
          {!reviewed && " Clinical review pending."}
        </p>
        <details>
          <summary>Reference intervals and terminology</summary>
          <p>
            Adult arterial teaching intervals are pH 7.35–7.45, PaCO₂ 35–45 mm
            Hg, and HCO₃⁻ 22–26 mEq/L. Laboratory intervals can differ.
          </p>
          <p>
            Acidemia and alkalemia describe pH below and above the interval.
            Acidosis and alkalosis are processes that tend to lower or raise pH.
          </p>
          <ul>
            <li>Higher PaCO₂ favors respiratory acidosis.</li>
            <li>Lower PaCO₂ favors respiratory alkalosis.</li>
            <li>Lower HCO₃⁻ favors metabolic acidosis.</li>
            <li>Higher HCO₃⁻ favors metabolic alkalosis.</li>
          </ul>
          <p>
            <Link href="/academy/gases-and-ventilation/arterial-blood-gas-framework">
              Read the ABG framework
            </Link>
          </p>
          <p>
            <Link href="/simulations/abg-ward-round">
              Review the postoperative ABG sample
            </Link>
          </p>
        </details>
        <References id="abg-quick-references" references={quickAbgReferences} />
        <Link href="/report?href=%2Fpractice%2Fabg%2Fquick">
          Report a correction
        </Link>
      </footer>
    </article>
  );
}
