import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AbgLaboratory } from "@/components/learning/abg-laboratory";
import { EditorialNote, References } from "@/components/prose";
import { abgCases, abgLab } from "@/content/abg-lab";
import { abgLesson } from "@/content/abg-lesson";
import { bloodGasSimulation } from "@/content/simulator/blood-gas";
import { getCalculator } from "@/content/tools";
import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";

export function generateMetadata(): Metadata {
  if (!isPubliclyReadableItem(abgLab)) return {};
  return {
    title: abgLab.title,
    description: abgLab.description,
    alternates: { canonical: abgLab.href },
    robots: { index: isIndexable(abgLab), follow: true },
  };
}

export default function AbgPage() {
  if (!isPubliclyReadableItem(abgLab)) notFound();
  return (
    <article className="section wrap-wide abg-page">
      <nav className="reference-breadcrumb" aria-label="Breadcrumb">
        <Link href="/topics/blood-gases">Blood gases</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Reasoning laboratory</span>
      </nav>
      <header className="abg-hero">
        <p className="reference-eyebrow">Learn the process · Free practice</p>
        <h1>
          Read the values.
          <br />
          Understand the reasoning.
        </h1>
        <p>
          Four fictional blood-gas samples. Work from pH to compensation, learn
          from each choice, and recognize what the numbers cannot tell you.
        </p>
        {isPubliclyReadableItem(abgLesson) && (
          <Link href="/academy/gases-and-ventilation/arterial-blood-gas-framework">
            New to blood gases? Start with the lesson →
          </Link>
        )}
      </header>
      <EditorialNote item={abgLab} />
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
      {isPubliclyReadableItem(bloodGasSimulation) && (
        <p>
          <Link href={bloodGasSimulation.href}>
            Simulate how an arterial blood gas changes over time
          </Link>
        </p>
      )}
      <p>
        {isPubliclyReadableItem(getCalculator("acid-base")) && (
          <>
            <Link href="/calculators/acid-base">
              Explore the calculation and consistency check
            </Link>{" "}
            ·{" "}
          </>
        )}
        <Link href="/report?href=%2Fpractice%2Fabg">Report a correction</Link>
      </p>
    </article>
  );
}
export const revalidate = 3600;
