import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VentilationLaboratory } from "@/components/learning/ventilation-laboratory";
import { EditorialNote, References } from "@/components/prose";
import { ventilationLab } from "@/content/ventilation-lab";
import { ventilatorWorkstation } from "@/content/simulator/workstation";
import { getLesson } from "@/content/curriculum";
import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import "@/styles/ventilation.css";

export function generateMetadata(): Metadata {
  if (!isPubliclyReadableItem(ventilationLab)) return {};
  return {
    title: ventilationLab.title,
    description: ventilationLab.description,
    alternates: { canonical: ventilationLab.href },
    robots: { index: isIndexable(ventilationLab), follow: true },
  };
}

export default function VentilationPage() {
  if (!isPubliclyReadableItem(ventilationLab)) notFound();
  return (
    <article className="section wrap-wide ventilation-page">
      <nav className="reference-breadcrumb" aria-label="Breadcrumb">
        <Link href="/practice">Practice</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Ventilation mechanics</span>
      </nav>
      <header className="vent-hero">
        <p className="reference-eyebrow">Free learning laboratory</p>
        <h1>Understand pressure, flow and volume.</h1>
        <p>
          Compare pressure, flow and volume in a passive one-compartment model.
          Explore one volume-controlled breath or follow the volume that carries
          into subsequent breaths in two fixed examples.
        </p>
        {isPubliclyReadableItem(
          getLesson(
            "gases-and-ventilation",
            "introduction-to-invasive-ventilation",
          ),
        ) && (
          <Link href="/academy/gases-and-ventilation/introduction-to-invasive-ventilation">
            New to ventilation? Read the introductory lesson
          </Link>
        )}
      </header>
      <EditorialNote item={ventilationLab} />
      <VentilationLaboratory />
      <section className="vent-method" aria-labelledby="vent-method-title">
        <h2 id="vent-method-title">How the one-breath model works</h2>
        <p>
          Inspiratory flow is constant. Delivered volume rises at that rate.
          Airway pressure combines the selected PEEP, an elastic term and a
          resistive term. During passive expiration, airway pressure is held at
          PEEP and the volume above equilibrium decays exponentially.
        </p>
        <dl className="vent-equations">
          <div>
            <dt>Inspiration</dt>
            <dd>
              Flow = Vₜ ÷ Tᵢ
              <br />
              Paw = PEEP + V ÷ C + R × flow
            </dd>
          </div>
          <div>
            <dt>Passive expiration</dt>
            <dd>
              τ = R × C<br />
              V(t) = Vₜ × exp(−t ÷ τ)
              <br />
              Flow(t) = −V(t) ÷ τ
            </dd>
          </div>
        </dl>
        <p>
          In these equations, V and Vₜ are in liters, C is in L/cm H₂O, R is in
          cm H₂O/(L/s), and time is in seconds. The controls display volume in
          mL and compliance in mL/cm H₂O; the calculation converts both to
          liters. Displayed flow is converted from L/s to L/min.
        </p>
        <details>
          <summary>Assumptions and limits</summary>
          <ul>
            <li>
              The compartment is passive, with no respiratory muscle effort.
            </li>
            <li>
              Compliance and resistance are constant. The same resistance is
              used for inspiration and expiration.
            </li>
            <li>
              Inspiration uses constant flow and no pause. Calculated zero-flow
              pressure describes a hypothetical hold at the delivered volume; it
              is not a measured plateau pressure.
            </li>
            <li>
              Each example begins at equilibrium at its selected PEEP. Plotted
              volume is above that equilibrium, not total lung volume or
              functional residual capacity.
            </li>
            <li>
              The single-breath curve ends at the next scheduled breath. In the
              consecutive-breath comparison, this final volume becomes the
              starting volume of the next inspiration.
            </li>
            <li>
              The model omits recruitment, flow limitation, regional
              differences, leaks, gas compression, inertia and real device
              transients.
            </li>
            <li>
              There is no oxygenation, carbon dioxide or gas-exchange
              calculation. The model cannot select settings, diagnose disease or
              predict a person’s response.
            </li>
          </ul>
        </details>
      </section>
      <aside className="vent-limits">
        <h2>A model for learning, not a patient-care simulator</h2>
        <p>
          The numbers are teaching examples. Do not enter identifiable patient
          information or use this activity to set a ventilator. Source checking
          and arithmetic tests do not replace qualified clinical review, which
          remains pending.
        </p>
      </aside>
      <References references={ventilationLab.references} />
      <nav className="vent-next" aria-label="Related learning">
        {isPubliclyReadableItem(ventilatorWorkstation) && (
          <Link href={ventilatorWorkstation.href}>
            Watch the ventilator run through several breaths
          </Link>
        )}
        <Link href="/topics/mechanical-ventilation">
          Ventilation lessons and practice
        </Link>
        <Link href="/calculators/static-compliance">
          Static compliance calculator
        </Link>
        <Link href="/calculators/airway-resistance">
          Airway resistance calculator
        </Link>
        <Link href="/atlas?mode=guided&tour=breathing">
          Explore breathing anatomy
        </Link>
      </nav>
      <p>
        <Link href="/report?href=%2Fpractice%2Fventilation">
          Report a correction
        </Link>
      </p>
    </article>
  );
}
export const revalidate = 3600;
