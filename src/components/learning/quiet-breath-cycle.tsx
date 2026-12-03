"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import {
  quietBreathFlow,
  quietBreathPhases,
  type QuietBreathPhase,
} from "@/content/lesson-visuals";
import styles from "./quiet-breath.module.css";

const poses = [
  { expansion: 1.04, descent: 7, dome: 0.84 },
  { expansion: 1.09, descent: 12, dome: 0.7 },
  { expansion: 1.035, descent: 6, dome: 0.85 },
  { expansion: 1, descent: 0, dome: 1 },
];

function BreathDiagram({
  index,
  phase,
}: {
  index: number;
  phase: QuietBreathPhase;
}) {
  const id = useId();
  const pose = poses[index];
  const shape = {
    "--lung-expansion": pose.expansion,
    "--diaphragm-descent": `${pose.descent}px`,
    "--diaphragm-dome": pose.dome,
  } as CSSProperties;
  const diaphragmLabelY = Math.round(312 - 40 * pose.dome + pose.descent);

  return (
    <svg
      className={styles.diagram}
      viewBox="0 0 500 386"
      role="img"
      aria-labelledby={`${id}-title ${id}-description`}
      style={shape}
    >
      <title id={`${id}-title`}>{`${phase.label} in a quiet breath`}</title>
      <desc id={`${id}-description`}>
        {`Schematic front view of the airway, lungs and diaphragm. ${phase.diaphragm}. ${quietBreathFlow[phase.flow]}.`}
      </desc>
      <path
        className={styles.chestOutline}
        d="M221 84 C191 66 159 70 126 84 C106 92 91 119 81 153 L68 257 C65 286 87 315 119 325 Q250 358 381 325 C413 315 435 286 432 257 L419 153 C409 119 394 92 374 84 C341 70 309 66 279 84"
      />
      <path
        className={styles.chestGuide}
        d="M100 136 Q145 111 185 122 M90 169 Q129 151 158 156 M84 204 Q113 192 143 197 M315 122 Q355 111 400 136 M342 156 Q371 151 410 169 M357 197 Q387 192 416 204"
      />
      <g className={styles.lungs}>
        <path d="M229 147 C230 124 214 106 195 112 C163 121 148 151 132 190 C121 217 119 247 126 274 C130 290 144 297 161 291 C185 282 210 268 225 257 C229 240 218 228 222 203 C226 181 229 161 229 147Z" />
        <path d="M273 147 C273 124 288 106 307 112 C339 121 354 151 370 190 C381 217 383 247 376 274 C372 290 358 297 341 291 C317 282 292 268 277 257 C273 247 284 231 278 212 C275 194 273 167 273 147Z" />
      </g>
      <path
        className={styles.airway}
        d="M250 76 V147 L201 189 M250 147 L299 189"
      />
      <path
        className={styles.airwayCenter}
        d="M250 76 V147 L201 189 M250 147 L299 189"
      />
      <path className={styles.diaphragm} d="M126 312 Q250 222 374 312" />
      {phase.flow !== "none" && (
        <path
          className={styles.flowArrow}
          d={
            phase.flow === "in"
              ? "M277 48 V103 M266 92 L277 103 L288 92"
              : "M277 103 V48 M266 59 L277 48 L288 59"
          }
        />
      )}
      <g className={styles.labels}>
        <path
          d={`M143 54 H208 L244 82 M64 213 H108 L144 225 M365 354 H321 L293 ${diaphragmLabelY}`}
        />
        <text x="55" y="60">
          Airway
        </text>
        <text x="24" y="218">
          Lung
        </text>
        <text x="368" y="360" textAnchor="start">
          Diaphragm
        </text>
      </g>
    </svg>
  );
}

function BreathSequence() {
  return (
    <ol className={styles.sequence}>
      {quietBreathPhases.map((phase) => (
        <li key={phase.id}>
          <strong>{phase.label}</strong>
          <span>{phase.explanation}</span>
        </li>
      ))}
    </ol>
  );
}

export function QuietBreathCycle() {
  const id = useId();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const phase = quietBreathPhases[index];
  const lastIndex = quietBreathPhases.length - 1;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (index === lastIndex) setPlaying(false);
      else setIndex(index + 1);
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [index, playing, lastIndex]);

  function selectStage(next: number) {
    setPlaying(false);
    setIndex(next);
  }

  return (
    <>
      <div className={styles.workspace}>
        <div className={styles.stage}>
          <BreathDiagram index={index} phase={phase} />
          <div className={styles.legend} aria-hidden="true">
            <span className={styles.flowKey}>Airflow arrow</span>
            <span className={styles.muscleKey}>Diaphragm</span>
          </div>
        </div>
        <div
          className={styles.readout}
          role="status"
          aria-live={playing ? "off" : "polite"}
          aria-atomic="true"
        >
          <h3>{phase.label}</h3>
          <p>{phase.explanation}</p>
          <dl>
            <div>
              <dt>Diaphragm</dt>
              <dd>{phase.diaphragm}</dd>
            </div>
            <div>
              <dt>Alveolar pressure</dt>
              <dd>{phase.pressure}</dd>
            </div>
            <div>
              <dt>Airflow</dt>
              <dd>{quietBreathFlow[phase.flow]}</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className={styles.controls}>
        <fieldset>
          <legend>Choose a phase</legend>
          <div className={styles.phaseList}>
            {quietBreathPhases.map((stage, stageIndex) => (
              <label key={stage.id}>
                <input
                  type="radio"
                  name={`${id}-phase`}
                  checked={index === stageIndex}
                  onChange={() => selectStage(stageIndex)}
                />
                <span>{stage.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={styles.controlsFooter}>
          <button
            className="btn"
            type="button"
            onClick={() => {
              if (playing) setPlaying(false);
              else {
                if (index === lastIndex) setIndex(0);
                setPlaying(true);
              }
            }}
          >
            {playing ? "Pause cycle" : "Play cycle"}
          </button>
          <button
            className="btn-quiet"
            type="button"
            onClick={() => selectStage(0)}
          >
            Reset phase
          </button>
        </div>
      </div>
      <details className={styles.sequenceDetails}>
        <summary>Read all four phases</summary>
        <BreathSequence />
      </details>
      <div className={styles.printSequence}>
        <h3>The four phases of a quiet breath</h3>
        <BreathSequence />
      </div>
    </>
  );
}
