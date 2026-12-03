import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorialNote, References } from "@/components/prose";
import { Icon } from "@/components/ui/icon";
import {
  scenarioLibrary,
  simulatorScenarios,
  waveformChallenges,
} from "@/content/simulator/scenarios";
import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import "@/styles/simulator-practice.css";

export function generateMetadata(): Metadata {
  if (!isPubliclyReadableItem(scenarioLibrary)) return {};
  return {
    title: scenarioLibrary.title,
    description: scenarioLibrary.description,
    alternates: { canonical: scenarioLibrary.href },
    robots: { index: isIndexable(scenarioLibrary), follow: true },
  };
}

export default function SimulatorScenariosPage() {
  if (!isPubliclyReadableItem(scenarioLibrary)) notFound();
  const scenarios = simulatorScenarios.filter(isPubliclyReadableItem);
  return (
    <article className="section wrap-wide sim-practice-page sim-scenarios-page">
      <header className="sim-practice-hero">
        <h1>Ventilator scenarios</h1>
        <p>
          Pick a preset to explore how lung mechanics and patient effort change
          a breath on the monitor.
        </p>
      </header>
      <EditorialNote item={scenarioLibrary} />

      <section className="sim-practice-section" aria-labelledby="preset-title">
        <h2 id="preset-title" className="sr-only">
          Choose a starting point
        </h2>
        <ul className="sim-scenario-list" role="list">
          {scenarios.map((scenario) => (
            <li key={scenario.id} className="sim-scenario-row">
              <header>
                <h3>{scenario.title}</h3>
                <p className="sim-scenario-meta">
                  {scenario.difficulty} · {scenario.minutes} min
                </p>
                <p>{scenario.description}</p>
              </header>
              <Link
                className="sim-practice-action"
                href={`/simulator/ventilator?scenario=${scenario.id}`}
                aria-label={`Open in workstation for ${scenario.title.toLowerCase()}`}
              >
                Open in workstation <Icon name="arrow" size={18} />
              </Link>
              <details>
                <summary>What to look for</summary>
                <p>{scenario.context}</p>
                <ul>
                  {scenario.objectives.map((objective) => (
                    <li key={objective}>{objective}</li>
                  ))}
                </ul>
                <p>{scenario.expected}</p>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section className="sim-practice-next" aria-labelledby="practice-next">
        <h2 id="practice-next">How to use the presets</h2>
        <p>
          Each preset starts with a defined state for a fictional adult lung.
          Use Restart to repeat a run. The settings are for simulation practice.
        </p>
        {isPubliclyReadableItem(waveformChallenges) && (
          <Link href="/simulator/challenges">Try a waveform challenge</Link>
        )}
      </section>
      <References references={scenarioLibrary.references} />
    </article>
  );
}
export const revalidate = 3600;
