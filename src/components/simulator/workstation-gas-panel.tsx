"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { GasSample } from "@/lib/simulator/gas-exchange";
import type { CompletedVentilationBreath } from "@/lib/simulator/mechanics";
import {
  startWorkstationGas,
  trackWorkstationGas,
  workstationGasAssumptions,
} from "@/lib/simulator/workstation-gas";
import "@/styles/simulator-workstation-panels.css";

type GasPanelProps = {
  snapshot: {
    breaths: readonly CompletedVentilationBreath[];
  };
  sessionId: string | number;
};

type TimedSample = { timeSeconds: number; gas: GasSample };

function GasNotebook({ snapshot }: Pick<GasPanelProps, "snapshot">) {
  const { breaths } = snapshot;
  const [tracking, setTracking] = useState(startWorkstationGas);
  const [samples, setSamples] = useState<TimedSample[]>([]);
  useEffect(() => {
    setTracking((previous) => trackWorkstationGas(previous, breaths));
  }, [breaths]);

  const current = tracking.sample;
  const captured = samples.at(-1);

  return (
    <section className="sim-instrument-panel" aria-labelledby="sim-gas-title">
      <div className="sim-instrument-heading">
        <div>
          <h2 id="sim-gas-title">Breathing and blood gases</h2>
          <p>
            Sample a completed breath interval to see how ventilation changes
            modeled CO₂ and pH.
          </p>
        </div>
        <button
          className="btn-quiet"
          type="button"
          disabled={!current || captured?.timeSeconds === tracking.timeSeconds}
          onClick={() => {
            if (!current || captured?.timeSeconds === tracking.timeSeconds)
              return;
            setSamples((previous) =>
              [
                ...previous,
                { timeSeconds: tracking.timeSeconds, gas: current },
              ].slice(-6),
            );
          }}
        >
          Take a blood gas sample
        </button>
      </div>
      {tracking.issue ? (
        <p className="sim-instrument-message" role="status">
          Blood-gas tracking paused. {tracking.issue} Restart the scenario to
          begin a fresh sample series.
        </p>
      ) : (
        !current && (
          <p className="sim-instrument-message">
            Run the simulation through a complete breath interval before taking
            a sample. Sampling also pauses if a recent breath interval is
            unavailable.
          </p>
        )
      )}
      <div className="sim-gas-samples">
        <dl className="sim-gas-sample">
          <div>
            <dt>Starting PaCO₂</dt>
            <dd>
              40 <small>mm Hg</small>
            </dd>
          </div>
          <div>
            <dt>Starting HCO₃⁻</dt>
            <dd>
              24 <small>mmol/L</small>
            </dd>
          </div>
          <div>
            <dt>Estimated alveolar ventilation</dt>
            <dd>
              {current ? current.alveolarVentilationLPerMinute.toFixed(2) : "—"}{" "}
              <small>L/min</small>
            </dd>
          </div>
        </dl>
        <div aria-live="polite" aria-atomic="true">
          {captured ? (
            <dl className="sim-gas-sample">
              <div>
                <dt>PaCO₂ at {captured.timeSeconds.toFixed(1)} s</dt>
                <dd>
                  {captured.gas.paCo2MmHg.toFixed(1)} <small>mm Hg</small>
                </dd>
              </div>
              <div>
                <dt>Modeled pH</dt>
                <dd>{captured.gas.pH.toFixed(3)}</dd>
              </div>
              <div>
                <dt>HCO₃⁻ (fixed)</dt>
                <dd>
                  {captured.gas.bicarbonateMmolL.toFixed(0)}{" "}
                  <small>mmol/L</small>
                </dd>
              </div>
            </dl>
          ) : (
            <p className="sim-instrument-message">
              Your latest sample will appear here.
            </p>
          )}
        </div>
      </div>
      {samples.length > 1 && (
        <details className="sim-instrument-detail">
          <summary>Compare {samples.length} samples</summary>
          <ol>
            {samples.map(({ timeSeconds: time, gas }) => (
              <li key={time}>
                At {time.toFixed(1)} simulated seconds, PaCO₂{" "}
                {gas.paCo2MmHg.toFixed(1)} mm Hg, pH {gas.pH.toFixed(3)},
                estimated alveolar ventilation{" "}
                {gas.alveolarVentilationLPerMinute.toFixed(2)} L/min.
              </li>
            ))}
          </ol>
        </details>
      )}
      <details className="sim-instrument-detail">
        <summary>What the blood gas model assumes</summary>
        <p>
          Each fully observed breath contributes its exhaled volume minus up to{" "}
          {workstationGasAssumptions.deadSpaceMl} mL of fixed dead space. The
          model holds CO₂ production at{" "}
          {workstationGasAssumptions.carbonDioxideProductionMlPerMinute} mL/min
          and bicarbonate constant. It estimates short-term CO₂ and pH trends
          under these assumptions. Kidney compensation and arterial oxygenation
          are outside this model.
        </p>
        <p>
          <Link href="/simulator/blood-gas">
            Open the blood gas lab for sources and a longer comparison
          </Link>
        </p>
      </details>
    </section>
  );
}

export function WorkstationGasPanel({ sessionId, snapshot }: GasPanelProps) {
  return <GasNotebook key={sessionId} snapshot={snapshot} />;
}
