"use client";

import { useId, useState } from "react";
import Link from "next/link";
import {
  adjacentCirculationStage,
  circulationContent,
  circulationOxygenLabels,
  circulationSources,
  circulationStage,
  circulationStages,
  type CirculationStageId,
} from "@/content/circulation";

function CirculationSchematic({ stage }: { stage: CirculationStageId }) {
  const id = useId();
  const rightHeart = stage === "right-atrium" || stage === "right-ventricle";
  const leftHeart = stage === "left-atrium" || stage === "left-ventricle";
  return (
    <figure className="circulation-schematic">
      <svg
        viewBox="0 0 360 320"
        role="img"
        aria-labelledby={`${id}-title ${id}-desc`}
      >
        <title id={`${id}-title`}>
          Pulmonary and systemic blood-flow schematic
        </title>
        <desc id={`${id}-desc`}>
          Blood travels from the right ventricle through pulmonary arteries to
          lung capillaries, then through pulmonary veins to the left atrium and
          left ventricle. The systemic circuit carries it to body tissues and
          back to the right atrium. The tricuspid valve connects the right
          atrium to the right ventricle. This is a flow diagram, not an
          anatomical view.
        </desc>
        <defs>
          <marker
            id={`${id}-lower`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path
              d="M 0 0 L 10 5 L 0 10 z"
              className="circulation-arrow-lower"
            />
          </marker>
          <marker
            id={`${id}-higher`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path
              d="M 0 0 L 10 5 L 0 10 z"
              className="circulation-arrow-higher"
            />
          </marker>
        </defs>
        <path
          className="circulation-vessel circulation-lower"
          data-active={stage === "pulmonary-arteries"}
          d="M78 126 V41 H112"
          markerEnd={`url(#${id}-lower)`}
        />
        <path
          className="circulation-vessel circulation-higher"
          data-active={stage === "pulmonary-veins"}
          d="M248 41 H282 V126"
          markerEnd={`url(#${id}-higher)`}
        />
        <path
          className="circulation-vessel circulation-higher"
          data-active={stage === "systemic-circuit"}
          d="M282 204 V274 H248"
          markerEnd={`url(#${id}-higher)`}
        />
        <path
          className="circulation-vessel circulation-lower"
          data-active={stage === "systemic-circuit"}
          d="M112 274 H78 V204"
          markerEnd={`url(#${id}-lower)`}
        />
        <g className="circulation-vessel-label">
          <text x="68" y="84" textAnchor="end">
            <tspan x="68">Pulmonary</tspan>
            <tspan x="68" dy="15">
              arteries
            </tspan>
          </text>
          <text x="292" y="84">
            <tspan x="292">Pulmonary</tspan>
            <tspan x="292" dy="15">
              veins
            </tspan>
          </text>
          <text x="68" y="230" textAnchor="end">
            <tspan x="68">Systemic</tspan>
            <tspan x="68" dy="15">
              veins
            </tspan>
          </text>
          <text x="292" y="230">
            <tspan x="292">Aorta and</tspan>
            <tspan x="292" dy="15">
              arteries
            </tspan>
          </text>
        </g>
        <g
          className="circulation-region"
          data-active={stage === "lung-capillaries"}
        >
          <rect x="112" y="10" width="136" height="62" rx="4" />
          <text
            x="180"
            y="33"
            textAnchor="middle"
            className="circulation-region-title"
          >
            Lung capillaries
          </text>
          <text x="180" y="53" textAnchor="middle">
            O₂ enters; CO₂ leaves
          </text>
        </g>
        <g className="circulation-region" data-active={rightHeart}>
          <rect x="8" y="126" width="140" height="78" rx="4" />
          <text
            x="78"
            y="149"
            textAnchor="middle"
            className="circulation-region-title"
          >
            Right heart
          </text>
          <text x="78" y="171" textAnchor="middle">
            Right atrium
          </text>
          <text x="78" y="190" textAnchor="middle">
            then right ventricle
          </text>
        </g>
        <g className="circulation-region" data-active={leftHeart}>
          <rect x="212" y="126" width="140" height="78" rx="4" />
          <text
            x="282"
            y="149"
            textAnchor="middle"
            className="circulation-region-title"
          >
            Left heart
          </text>
          <text x="282" y="171" textAnchor="middle">
            Left atrium
          </text>
          <text x="282" y="190" textAnchor="middle">
            then left ventricle
          </text>
        </g>
        <g
          className="circulation-region"
          data-active={stage === "systemic-circuit"}
        >
          <rect x="112" y="244" width="136" height="60" rx="4" />
          <text
            x="180"
            y="268"
            textAnchor="middle"
            className="circulation-region-title"
          >
            Body tissues
          </text>
          <text x="180" y="289" textAnchor="middle">
            Oxygen delivered
          </text>
        </g>
      </svg>
      <figcaption>
        Flow schematic, not anatomical position or scale. Choose a numbered
        stage to read its explanation.
      </figcaption>
    </figure>
  );
}

export function CirculationExplorer({
  onSelect,
  onStageChange,
  initialStage,
  recordHref,
}: {
  /** Stable atlas record ID (fma-*), never an invented or schematic-only mesh. */
  onSelect?: (recordId: string) => void;
  onStageChange?: (stage: CirculationStageId) => void;
  initialStage?: CirculationStageId;
  recordHref?: (recordId: string, stage: CirculationStageId) => string;
}) {
  const id = useId();
  const [selected, setSelected] = useState(
    () => circulationStage(initialStage).id,
  );
  const current = circulationStage(selected);
  const index = circulationStages.findIndex((stage) => stage.id === selected);
  function selectStage(stage: CirculationStageId) {
    setSelected(stage);
    onStageChange?.(stage);
  }
  return (
    <section
      id="circulation"
      className="circulation-explorer"
      aria-labelledby={`${id}-title`}
      tabIndex={-1}
    >
      <header className="circulation-heading">
        <p className="kicker">Cardiopulmonary circulation</p>
        <h2 id={`${id}-title`}>{circulationContent.title}</h2>
        <p>{circulationContent.description}</p>
      </header>
      <aside className="circulation-review" aria-label="Clinical review status">
        Educational draft · Clinical review pending · Version{" "}
        {circulationContent.editorial.version}
      </aside>
      <div className="circulation-legend" aria-label="Relative oxygen legend">
        <span>
          <i className="circulation-dot-lower" aria-hidden="true" />
          Lower oxygen
        </span>
        <span>
          <i className="circulation-dot-higher" aria-hidden="true" />
          Higher oxygen
        </span>
        <p>
          Colors show relative oxygen levels in typical adult circulation, not
          measured saturations.
        </p>
      </div>
      <nav
        className="circulation-stages"
        aria-label="Blood-flow stages in order"
      >
        <label className="circulation-stage-picker" htmlFor={`${id}-picker`}>
          Blood-flow stage
          <select
            id={`${id}-picker`}
            value={selected}
            onChange={(event) =>
              selectStage(circulationStage(event.target.value).id)
            }
            aria-controls={`${id}-detail`}
          >
            {circulationStages.map((stage, step) => (
              <option key={stage.id} value={stage.id}>
                {step + 1}. {stage.title}
              </option>
            ))}
          </select>
        </label>
        <ol>
          {circulationStages.map((stage, step) => (
            <li key={stage.id}>
              <button
                type="button"
                aria-current={stage.id === selected ? "step" : undefined}
                aria-controls={`${id}-detail`}
                onClick={() => selectStage(stage.id)}
              >
                <span className="circulation-step-number" aria-hidden="true">
                  {step + 1}
                </span>
                <span>{stage.shortTitle}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <p className="sr-only" role="status">
        Stage {index + 1} of {circulationStages.length}: {current.title}.
      </p>
      <div className="circulation-body">
        <CirculationSchematic stage={selected} />
        <section
          id={`${id}-detail`}
          className="circulation-detail"
          aria-labelledby={`${id}-stage-title`}
        >
          <p className="circulation-stage-count">
            Stage {index + 1} of {circulationStages.length} · {current.circuit}
          </p>
          <h3 id={`${id}-stage-title`}>{current.title}</h3>
          <p className="circulation-oxygen" data-oxygen={current.oxygen}>
            {circulationOxygenLabels[current.oxygen]}
          </p>
          <p>{current.explanation}</p>
          <p className="circulation-oxygen-note">{current.oxygenDescription}</p>
          <dl className="circulation-onward">
            <dt>Blood travels next to</dt>
            <dd>{current.onward}</dd>
          </dl>
          <p className="circulation-model-note">{current.modelNote}</p>
          {current.meshes.length > 0 ? (
            <ul
              className="circulation-meshes"
              aria-label="Available atlas structures for this stage"
            >
              {current.meshes.map((mesh) => (
                <li key={mesh.id}>
                  <strong>{mesh.name}</strong>
                  <div>
                    {onSelect ? (
                      <button
                        className="btn-quiet"
                        type="button"
                        onClick={() => onSelect(mesh.id)}
                        aria-label={`Select in atlas (${mesh.name})`}
                      >
                        Select in atlas
                      </button>
                    ) : (
                      <Link href={`/atlas?structure=${mesh.id}&view=3d`}>
                        Open in 3D
                      </Link>
                    )}
                    <Link
                      href={
                        recordHref?.(mesh.id, selected) ?? `/atlas/${mesh.id}`
                      }
                      aria-label={`Read record for ${mesh.name}`}
                    >
                      Read record
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="circulation-schematic-only">
              This stage is explained by the schematic. There is no 3D structure
              to select.
            </p>
          )}
          <p className="circulation-stage-sources">
            Sources:{" "}
            {current.sources.map((source, sourceIndex) => (
              <span key={source}>
                {sourceIndex > 0 ? "; " : ""}
                <a href={circulationSources[source].url}>
                  {source === "heart"
                    ? "NHLBI"
                    : source === "pathways"
                      ? "Circulatory pathways"
                      : source === "exchange"
                        ? "NHLBI gas exchange"
                        : "Blood vessels"}
                </a>
              </span>
            ))}
          </p>
        </section>
      </div>
      <nav
        className="circulation-study-controls"
        aria-label="Move through circulation study"
      >
        <button
          type="button"
          className="btn-quiet"
          disabled={index === 0}
          onClick={() => selectStage(adjacentCirculationStage(selected, -1))}
        >
          Previous stage
        </button>
        {index < circulationStages.length - 1 ? (
          <button
            type="button"
            className="btn"
            onClick={() => selectStage(adjacentCirculationStage(selected, 1))}
          >
            Next stage
          </button>
        ) : (
          <button
            type="button"
            className="btn"
            onClick={() => selectStage(circulationStages[0].id)}
          >
            Return to right ventricle
          </button>
        )}
      </nav>
      <aside className="circulation-vessel-rule">
        <h3>Artery or vein? Follow the direction.</h3>
        <p>{circulationContent.vesselRule}</p>
      </aside>
      <details className="circulation-source-details">
        <summary>Model coverage, sources and review</summary>
        <p>{circulationContent.geometryNote}</p>
        <p>{circulationContent.scope}</p>
        <p>{circulationContent.schematicProvenance}</p>
        <p>
          Source links checked on 1 December 2026. No qualified clinical
          reviewer has approved this version.
        </p>
        <ol>
          {circulationContent.references.map((source) => (
            <li key={source.url}>
              <a href={source.url}>{source.title}</a>
              <p>
                {source.source} · {source.published} · Checked {source.accessed}
              </p>
              <p>{source.note}</p>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
