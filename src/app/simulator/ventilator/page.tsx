import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorialNote, References } from "@/components/prose";
import { VentilatorWorkstation } from "@/components/simulator/workstation";
import { simulatorScenarios } from "@/content/simulator/scenarios";
import { ventilatorWorkstation } from "@/content/simulator/workstation";
import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import { simulatorReturnLink } from "@/lib/simulator/learning-context";
import {
  simulatorModes,
  validateVentilatorSettings,
  type SimulatorMode,
} from "@/lib/simulator/mechanics";
import "@/styles/simulator-workstation.css";

export function generateMetadata(): Metadata {
  if (!isPubliclyReadableItem(ventilatorWorkstation)) return {};
  return {
    title: ventilatorWorkstation.title,
    description: ventilatorWorkstation.description,
    alternates: { canonical: "/simulator/ventilator" },
    robots: { index: isIndexable(ventilatorWorkstation), follow: true },
  };
}

type WorkstationSearch = {
  scenario?: string | string[];
  mode?: string | string[];
  lesson?: string | string[];
};

export default async function VentilatorPage({
  searchParams,
}: {
  searchParams: Promise<WorkstationSearch>;
}) {
  if (!isPubliclyReadableItem(ventilatorWorkstation)) notFound();
  const query = await searchParams;
  const scenarios = simulatorScenarios.filter(isPubliclyReadableItem);
  const mode = simulatorModes.find((id) => id === query.mode);
  const defaultScenarioId =
    mode === "psv" || mode === "cpap" ? "spontaneous-effort" : "baseline";
  const scenario =
    scenarios.find(({ id }) => id === query.scenario) ??
    scenarios.find(({ id }) => id === defaultScenarioId) ??
    scenarios[0];
  if (!scenario) notFound();
  const candidate: SimulatorMode = mode ?? scenario.settings.mode;
  const requestedSettings = { ...scenario.settings, mode: candidate };
  const initialSettings = validateVentilatorSettings(requestedSettings).length
    ? scenario.settings
    : requestedSettings;
  const context = simulatorReturnLink(
    typeof query.lesson === "string" ? query.lesson : undefined,
  );

  return (
    <article className="section wrap-wide ws-page">
      <header className="ws-hero">
        <h1>Ventilator workstation</h1>
        <p>
          Change a fictional lung’s mechanics. See what happens to the next
          breath.
        </p>
        {context && <Link href={context.href}>{context.label}</Link>}
      </header>
      <EditorialNote item={ventilatorWorkstation} />
      <VentilatorWorkstation
        key={`${scenario.id}-${initialSettings.mode}`}
        scenarios={scenarios}
        initialScenario={scenario}
        initialSettings={initialSettings}
      />
      <section className="ws-method" aria-labelledby="workstation-model-title">
        <h2 id="workstation-model-title">How the model works</h2>
        <p>
          The model adds lung and chest wall elastance. Airway pressure plus
          inspiratory muscle pressure balances elastic recoil and resistance to
          flow. Positive flow enters the compartment. Volume is expressed above
          the model’s equilibrium at zero airway and muscle pressure.
        </p>
        <p>
          The generic ventilator runs locally with a fixed 5 ms model step.
          Applied PEEP can change the lung’s equilibrium over time. It does not
          erase volume already in the model. The settings and comparison values
          belong to a fictional adult teaching model.
        </p>
        <p>
          Use this model to explain pressure, flow and volume relationships.
          Actual ventilator settings and patient responses require clinical
          assessment, equipment instructions and the care team.
        </p>
        <nav aria-label="Related simulator learning">
          <Link href="/simulator/scenarios">Browse scenarios</Link>
          <Link href="/simulator/blood-gas">Blood gas laboratory</Link>
          <Link href="/practice/ventilation">Introductory mechanics lab</Link>
          {context && <Link href={context.href}>{context.label}</Link>}
        </nav>
      </section>
      <div className="ws-sources">
        <References references={ventilatorWorkstation.references} />
        <Link href="/report?href=%2Fsimulator%2Fventilator">
          Report a correction
        </Link>
      </div>
    </article>
  );
}
