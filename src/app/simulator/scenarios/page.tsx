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
    <article className="section wrap-wide sim-practice-page">
      <nav className="reference-breadcrumb" aria-label="Breadcrumb">
        <Link href="/simulator">Simulator</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Scenarios</span>
      </nav>
      <header className="sim-practice-hero">
        <h1>Ventilator scenarios</h1>
        <p>
          Start with one breath. Then change the mechanics or let the patient
          initiate a breath and see what moves on the monitor.
        </p>
      </header>
      <EditorialNote item={scenarioLibrary} />

      <section className="sim-practice-section" aria-labelledby="preset-title">
        <h2 id="preset-title">Choose a starting point</h2>
        <div className="sim-scenario-grid">
          {scenarios.map((scenario) => (
            <section
              key={scenario.id}
              className="sim-scenario-card"
              aria-labelledby={`preset-${scenario.id}`}
            >
              <header>
                <p className="sim-scenario-meta">
                  {scenario.difficulty} · {scenario.minutes} min
                </p>
                <h3 id={`preset-${scenario.id}`}>{scenario.title}</h3>
                <p>{scenario.description}</p>
              </header>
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
              <Link
                className="sim-practice-action"
                href={`/simulator/ventilator?scenario=${scenario.id}`}
                aria-label={`Open in workstation for ${scenario.title.toLowerCase()}`}
              >
                Open in workstation <Icon name="arrow" size={18} />
              </Link>
            </section>
          ))}
        </div>
      </section>

      <section className="sim-practice-next" aria-labelledby="practice-next">
        <h2 id="practice-next">How to use the presets</h2>
        <p>
          Each preset opens the same fictional adult lung model with a defined
          starting state. Restart to repeat a run from that state. The settings
          illustrate mechanics for learning and are unsuitable as bedside
          instructions.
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
