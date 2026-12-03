import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WaveformChallengeExercise } from "@/components/simulator/waveform-challenge-exercise";
import { EditorialNote, References } from "@/components/prose";
import { waveformChallenges } from "@/content/simulator/scenarios";
import { buildWaveformChallenges } from "@/content/simulator/waveform-challenges";
import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import "@/styles/simulator-practice.css";

export function generateMetadata(): Metadata {
  if (!isPubliclyReadableItem(waveformChallenges)) return {};
  return {
    title: waveformChallenges.title,
    description: waveformChallenges.description,
    alternates: { canonical: waveformChallenges.href },
    robots: { index: isIndexable(waveformChallenges), follow: true },
  };
}

export default function SimulatorChallengesPage() {
  if (!isPubliclyReadableItem(waveformChallenges)) notFound();
  const challenges = buildWaveformChallenges();
  if (!challenges.length) notFound();
  return (
    <article className="section wrap-wide sim-practice-page">
      <nav className="reference-breadcrumb" aria-label="Breadcrumb">
        <Link href="/simulator">Simulator</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Waveforms</span>
      </nav>
      <header className="sim-practice-hero">
        <h1>Waveform interpretation</h1>
        <p>
          Compare model breaths, choose an explanation and use the feedback to
          connect the graph to what the lung is doing.
        </p>
      </header>
      <EditorialNote item={waveformChallenges} />
      <WaveformChallengeExercise challenges={challenges} />
      <section className="sim-practice-next">
        <h2>About the traces</h2>
        <p>
          Each trace is a recorded breath from the same deterministic teaching
          engine used in the workstation. The model represents a passive adult
          compartment in these exercises. Real patients and ventilators have
          additional sources of pressure and flow variation.
        </p>
      </section>
      <References references={waveformChallenges.references} />
    </article>
  );
}
export const revalidate = 3600;
