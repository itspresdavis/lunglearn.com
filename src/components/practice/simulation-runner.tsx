"use client";

import { useState } from "react";
import type { SimulationCase } from "@/content/simulation-cases";
import {
  applySimulationAction,
  startSimulation,
  type SimSnapshot,
} from "@/lib/simulation";

export function SimulationRunner({ scenario }: { scenario: SimulationCase }) {
  const [snapshot, setSnapshot] = useState<SimSnapshot>(() =>
    startSimulation(scenario),
  );
  const step = scenario.steps[snapshot.step];
  return (
    <section className="card">
      <p>{scenario.stem}</p>
      <dl>
        {Object.entries(snapshot.vitals).map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {snapshot.completed ? (
        <p>
          The authored sequence is complete. The numbers above are the case’s
          teaching values, not a prediction.
        </p>
      ) : (
        <h2>{step?.prompt}</h2>
      )}
      {!snapshot.completed && step
        ? step.actions.map((action) => (
            <button
              key={action.id}
              type="button"
              className="btn-quiet"
              onClick={() => {
                const next = applySimulationAction(
                  scenario,
                  snapshot,
                  action.id,
                );
                if (!("error" in next)) setSnapshot(next);
              }}
            >
              {action.label}
            </button>
          ))
        : null}
      <ol>
        {snapshot.log.map((entry, index) => (
          <li key={`${entry.actionId}-${index}`}>
            {entry.appropriate
              ? "Fits the authored case."
              : "Does not fit the authored case."}{" "}
            {entry.explanation}
          </li>
        ))}
      </ol>
    </section>
  );
}
