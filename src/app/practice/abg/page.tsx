import type { Metadata } from "next";
import Link from "next/link";
import { AbgLaboratory } from "@/components/learning/abg-laboratory";
import { EditorialNote, References } from "@/components/prose";
import { abgCases, abgLab } from "@/content/abg-lab";
import { isIndexable } from "@/lib/editorial";
import { AbgPracticeHeader } from "./abg-practice-header";

export const metadata: Metadata = {
  title: abgLab.title,
  description: abgLab.description,
  alternates: { canonical: abgLab.href },
  robots: { index: isIndexable(abgLab), follow: true },
};
export default function AbgPage() {
  return (
    <article className="section wrap-wide abg-page">
      <AbgPracticeHeader active="lab" />
      <p className="abg-lab-intro">
        Work through four fictional arterial samples, from the pH finding to the
        expected compensation.
      </p>
      <EditorialNote editorial={abgLab.editorial} />
      <AbgLaboratory cases={abgCases} />
      <aside className="abg-limits">
        <h2>Use this as a learning exercise</h2>
        <p>
          Adult arterial teaching conventions and simplified, rounded samples.
          No real patient information is collected. The activity does not
          diagnose illness, recommend treatment or establish examination
          readiness. Answers are temporary; no account is required.
        </p>
      </aside>
      <References references={abgLab.references} />
      <ul className="abg-resources" aria-label="Further reading and feedback">
        <li>
          <Link href="/academy/gases-and-ventilation/arterial-blood-gas-framework">
            Read the ABG framework
          </Link>
        </li>
        <li>
          <Link href="/calculators/acid-base">
            Explore the calculation and consistency check
          </Link>
        </li>
        <li>
          <Link href="/report?href=%2Fpractice%2Fabg">Report a correction</Link>
        </li>
      </ul>
    </article>
  );
}
export const revalidate = 3600;
