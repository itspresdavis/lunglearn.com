import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BloodGasLab } from "@/components/simulator/blood-gas-lab";
import { EditorialNote, References } from "@/components/prose";
import {
  bloodGasPresets,
  bloodGasSimulation,
} from "@/content/simulator/blood-gas";
import { abgLab } from "@/content/abg-lab";
import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import { modelCo2StorageL } from "@/lib/simulator/gas-exchange";
import "@/styles/blood-gas-simulator.css";

export function generateMetadata(): Metadata {
  if (!isPubliclyReadableItem(bloodGasSimulation)) return {};
  return {
    title: bloodGasSimulation.title,
    description: bloodGasSimulation.description,
    alternates: { canonical: bloodGasSimulation.href },
    robots: { index: isIndexable(bloodGasSimulation), follow: true },
  };
}

export default function BloodGasSimulationPage() {
  if (!isPubliclyReadableItem(bloodGasSimulation)) notFound();
  return (
    <article className="section wrap-wide gas-page">
      <nav className="reference-breadcrumb" aria-label="Breadcrumb">
        <Link href="/simulator">Simulator</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Blood gas lab</span>
      </nav>
      <header className="gas-header">
        <div>
          <h1>Blood gas lab</h1>
          <p>
            Read a fictional adult arterial sample, change ventilation and see
            how CO₂ and pH respond over time.
          </p>
          <div className="gas-entry-links">
            <Link href="#gas-case-title" className="btn">
              Start the lab
            </Link>
            {isPubliclyReadableItem(abgLab) && (
              <Link href="/practice/abg">
                Practice ABG interpretation first
              </Link>
            )}
          </div>
        </div>
        <aside>
          <h2>What you’ll practice</h2>
          <ul>
            <li>Read PaCO₂ and bicarbonate together.</li>
            <li>Separate minute and alveolar ventilation.</li>
            <li>Explain what a repeat sample can tell you.</li>
          </ul>
        </aside>
      </header>
      <EditorialNote item={bloodGasSimulation} />
      <BloodGasLab presets={bloodGasPresets} />
      <section className="gas-method prose" aria-labelledby="gas-method-title">
        <h2 id="gas-method-title">How the model works</h2>
        <p>
          Use fictional values only. The adult arterial model teaches
          physiological relationships for education and does not guide care.
          Simulated time increments have no clinical reassessment meaning. The
          cases and comparison samples are temporary in this tab.
        </p>
        <details>
          <summary>Equations and assumptions</summary>
          <dl>
            <div>
              <dt>Effective ventilation</dt>
              <dd>
                Alveolar ventilation (L/min) = max(0, exhaled tidal volume −
                dead space), in mL, × breath rate ÷ 1,000. At steady state,
                PaCO₂ (mm Hg) ≈ 0.863 × CO₂ production (mL/min, STPD) ÷ alveolar
                ventilation (L/min, BTPS). STPD and BTPS refer to standard dry
                conditions and body conditions with saturated water vapor,
                respectively.
              </dd>
            </div>
            <div>
              <dt>Short-term CO₂ response</dt>
              <dd>
                The rate of change in PaCO₂ per simulated minute equals (0.863 ×
                CO₂ production − alveolar ventilation × PaCO₂) ÷{" "}
                {modelCo2StorageL} L. This gives gradual change at fixed inputs.
                The {modelCo2StorageL} L factor is an effective store chosen for
                this demonstration. It does not represent an anatomical volume
                or a measured response time.
              </dd>
            </div>
            <div>
              <dt>Arterial pH</dt>
              <dd>
                Approximate pH = 6.1 + log₁₀[HCO₃⁻ ÷ (0.03 × PaCO₂)]. The model
                holds bicarbonate fixed. It does not simulate rapid buffering,
                metabolism or slower renal compensation. A custom pH more than
                0.03 away from the calculated value prompts a check. This is a
                teaching tolerance.
              </dd>
            </div>
            <div>
              <dt>Alveolar oxygen</dt>
              <dd>
                Approximate PAO₂ = FiO₂ × (760 − 47) − PaCO₂ ÷ 0.8. This
                simplified sea-level estimate assumes body temperature and a
                respiratory exchange ratio of 0.8. It applies the steady-state
                equation to the current modeled PaCO₂. The missing correction
                matters more at high FiO₂. Alveolar and arterial oxygen values
                describe different compartments. Arterial PO₂ is provided for
                some starting samples. It is unavailable after simulated changes
                because there is no model of shunt, ventilation–perfusion
                mismatch or arterial oxygenation.
              </dd>
            </div>
          </dl>
        </details>
        <References references={bloodGasSimulation.references} />
        <nav
          className="gas-entry-links"
          aria-label="Related practice and corrections"
        >
          <Link href="/simulator/ventilator">
            Try the ventilator workstation
          </Link>
          <Link href="/report?href=%2Fsimulator%2Fblood-gas">
            Report a correction
          </Link>
        </nav>
      </section>
    </article>
  );
}
