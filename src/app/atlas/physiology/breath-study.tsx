"use client";

import { useId, useState } from "react";
import { BreathSchematic, type BreathPhase } from "@/components/diagrams";
import styles from "./physiology.module.css";

const phases = {
  inspiration: {
    label: "Inspiration",
    description:
      "The diaphragm contracts and moves down. As the chest expands, alveolar pressure falls below pressure at the airway opening, and air flows in.",
    pressure: "Below pressure at the airway opening",
    airflow: "Into the lungs",
  },
  expiration: {
    label: "Expiration",
    description:
      "The diaphragm relaxes and moves up. Elastic recoil raises alveolar pressure above pressure at the airway opening, and air flows out.",
    pressure: "Above pressure at the airway opening",
    airflow: "Out of the lungs",
  },
} satisfies Record<
  BreathPhase,
  { label: string; description: string; pressure: string; airflow: string }
>;

const phaseOrder: BreathPhase[] = ["inspiration", "expiration"];

export function BreathStudy() {
  const id = useId();
  const [phase, setPhase] = useState<BreathPhase>("inspiration");
  const current = phases[phase];

  return (
    <>
      <h2 className={styles.studyTitle}>How a quiet breath works</h2>
      <fieldset className={styles.phasePicker}>
        <legend>Choose part of the breath</legend>
        <div>
          {phaseOrder.map((value) => (
            <label key={value}>
              <input
                type="radio"
                name={id}
                checked={value === phase}
                onChange={() => setPhase(value)}
              />
              {phases[value].label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className={styles.breathLayout}>
        <BreathSchematic phase={phase} />
        <div className={styles.readout} aria-live="polite" aria-atomic="true">
          <h3>{current.label}</h3>
          <p>{current.description}</p>
          <dl>
            <div>
              <dt>Alveolar pressure</dt>
              <dd>{current.pressure}</dd>
            </div>
            <div>
              <dt>Airflow</dt>
              <dd>{current.airflow}</dd>
            </div>
          </dl>
        </div>
      </div>
      <details className={styles.studyDetails}>
        <summary>Diagram scope and source</summary>
        <p>
          The sketch shows the direction of diaphragm movement. The 3D atlas
          uses the diaphragm as a teaching cue. Both diagrams illustrate
          movement without measuring tidal volume.
        </p>
        <p>
          OpenStax explains how breathing changes pressure and volume.{" "}
          <a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing">
            The process of breathing
          </a>
        </p>
      </details>
    </>
  );
}
