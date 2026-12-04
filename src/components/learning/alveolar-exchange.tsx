"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { LessonChecks } from "@/components/lesson-check";
import {
  alveolarExchange,
  exchangeChecks,
  exchangeSteps,
} from "@/content/alveolar-exchange";
import { isPubliclyReadable } from "@/lib/editorial";

export function AlveolarExchange({
  alveolusHref,
  circulationHref = "#circulation",
  morePhysiologyHref = "/atlas/physiology",
}: {
  alveolusHref?: string;
  circulationHref?: string | null;
  morePhysiologyHref?: string | null;
} = {}) {
  const [index, setIndex] = useState(0);
  const id = useId();
  const current = exchangeSteps[index];
  if (!isPubliclyReadable(alveolarExchange.editorial.status)) return null;
  return (
    <section
      id="gas-exchange"
      className="alveolar-exchange"
      aria-labelledby={`${id}-heading`}
      tabIndex={-1}
    >
      <header>
        <p className="kicker">Airways and circulation</p>
        <h2 id={`${id}-heading`}>{alveolarExchange.title}</h2>
        <p>
          Follow air and blood to the alveolar-capillary barrier, then trace the
          blood back to the heart.
        </p>
        <p className="review-caption">
          Educational draft · Clinical review pending
        </p>
      </header>
      <div className="alveolar-layout">
        <figure className="alveolar-figure">
          <svg
            viewBox="0 0 480 310"
            role="img"
            aria-labelledby={`${id}-title ${id}-desc`}
          >
            <title id={`${id}-title`}>Alveolar gas-exchange schematic</title>
            <desc id={`${id}-desc`}>
              Air reaches an alveolus through an airway. Blood from pulmonary
              arteries enters a capillary, passes beside the alveolus and
              returns toward pulmonary veins. Oxygen moves from alveolar air
              into the blood; carbon dioxide moves from blood into the alveolus.
            </desc>
            <rect
              x="191"
              y="8"
              width="98"
              height="43"
              rx="8"
              className="alveolar-air"
              data-current={current.id === "air"}
            />
            <text x="240" y="34" textAnchor="middle">
              Airway
            </text>
            <path
              d="M240 51 V71 M233 63 L240 71 L247 63"
              className="alveolar-line"
            />
            <ellipse
              cx="240"
              cy="133"
              rx="120"
              ry="61"
              className="alveolar-air"
              data-current={current.id === "air"}
            />
            <text x="240" y="122" textAnchor="middle">
              Alveolar air space
            </text>
            <text
              x="240"
              y="145"
              textAnchor="middle"
              className="alveolar-small"
            >
              air moves in and out
            </text>
            <rect
              x="70"
              y="225"
              width="340"
              height="48"
              rx="24"
              className="alveolar-blood"
              data-current={current.id === "blood" || current.id === "return"}
            />
            <text x="240" y="253" textAnchor="middle">
              Pulmonary capillary blood →
            </text>
            <text x="18" y="298" className="alveolar-small">
              From pulmonary arteries
            </text>
            <text x="462" y="298" textAnchor="end" className="alveolar-small">
              Toward pulmonary veins
            </text>
            <path
              d="M204 180 V218 M197 210 L204 218 L211 210"
              className="alveolar-oxygen"
              data-current={current.id === "exchange"}
            />
            <path
              d="M279 218 V180 M272 188 L279 180 L286 188"
              className="alveolar-carbon"
              data-current={current.id === "exchange"}
            />
            <text x="189" y="204" textAnchor="end" className="alveolar-small">
              O₂
            </text>
            <text x="294" y="204" className="alveolar-small">
              CO₂
            </text>
          </svg>
          <figcaption>
            Original teaching schematic, not anatomy to scale. The alveolus and
            capillary are not meshes in the current 3D model.
          </figcaption>
        </figure>
        <div className="alveolar-study">
          <p className="muted">
            Step {index + 1} of {exchangeSteps.length}
          </p>
          <h3>{current.label}</h3>
          <p aria-live="polite">{current.text}</p>
          <nav
            aria-label="Gas exchange study steps"
            className="alveolar-controls"
          >
            <button
              className="btn-quiet"
              type="button"
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
            >
              Previous
            </button>
            {index < exchangeSteps.length - 1 ? (
              <button
                className="btn"
                type="button"
                onClick={() => setIndex(index + 1)}
              >
                Next step
              </button>
            ) : (
              <button className="btn" type="button" onClick={() => setIndex(0)}>
                Start again
              </button>
            )}
          </nav>
          <p>
            Both ventilation and perfusion matter. This schematic does not
            calculate gas transfer or represent a patient.
          </p>
          {(alveolusHref || circulationHref || morePhysiologyHref) && (
            <p>
              {alveolusHref && (
                <>
                  <Link href={alveolusHref}>
                    Read the alveoli anatomy record
                  </Link>
                  {(circulationHref || morePhysiologyHref) && " · "}
                </>
              )}
              {circulationHref?.startsWith("#") ? (
                <a href={circulationHref}>Continue to the blood-flow diagram</a>
              ) : circulationHref ? (
                <Link href={circulationHref} prefetch={false}>
                  Continue to the blood-flow diagram
                </Link>
              ) : null}
              {morePhysiologyHref && (
                <>
                  {circulationHref && " · "}
                  <Link href={morePhysiologyHref}>
                    More physiology diagrams
                  </Link>
                </>
              )}
            </p>
          )}
        </div>
      </div>
      <details>
        <summary>Check your understanding</summary>
        <LessonChecks checks={exchangeChecks} />
      </details>
      <details>
        <summary>Sources and review status</summary>
        <p>
          This original schematic and teaching text await qualified clinical
          review. Sources checked December 1, 2026.
        </p>
        <ul>
          {alveolarExchange.references.map((reference) => (
            <li key={reference.url}>
              <a href={reference.url}>
                {reference.source}: {reference.title}
              </a>{" "}
              — {reference.note}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
