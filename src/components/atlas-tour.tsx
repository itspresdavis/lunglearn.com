import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { getAnatomy } from "@/content/anatomy";
import { anatomyPracticeActivity } from "@/content/anatomy-practice";
import { hemodynamicsTeaching } from "@/content/hemodynamics";
import { AtlasAirwayCheck } from "@/components/atlas-airway-check";
import { Icon } from "@/components/ui/icon";
import {
  atlasTourIds,
  atlasTours,
  atlasTourPosition,
  isCirculationTour,
  isPubliclyReadableTour,
} from "@/content/atlas-tours";
import { isPubliclyReadableItem } from "@/lib/editorial";
import type { AtlasMode, AtlasTourId } from "@/lib/atlas-location";
import "@/styles/atlas-tour.css";

// Cues restate the locations taught in the linked structure records.
const airwayCues: Record<string, string> = {
  FMA7394: "Look for the single central tube before it divides.",
  FMA68418: "Find the split and follow the branch toward the model’s right.",
  FMA7396: "Find the split and follow the branch toward the model’s left.",
};

export function AtlasTour({
  selected,
  onSelect,
  tour = "airway",
  onTourChange,
  onModeChange,
  recordHref,
  renderPlate,
}: {
  selected: string | undefined;
  onSelect: (mesh: string) => void;
  tour?: AtlasTourId;
  onTourChange?: (tour: AtlasTourId) => void;
  onModeChange?: (mode: AtlasMode) => void;
  recordHref?: (id: string) => string;
  renderPlate?: (mesh: string) => ReactNode;
}) {
  const guide = atlasTours[tour];
  const index = atlasTourPosition(tour, selected);
  const stop = guide.stops[index];
  const branch = stop?.choices?.find((choice) => choice.mesh === selected);
  const mesh = branch?.mesh ?? stop?.mesh;
  const record = mesh ? getAnatomy(`fma-${mesh.slice(3)}`) : undefined;
  const readableRecord = isPubliclyReadableItem(record) ? record : null;
  const plate = readableRecord && mesh ? renderPlate?.(mesh) : null;
  const circulatory = isCirculationTour(tour);
  const unit = circulatory ? "Study step" : "Structure";
  const position = index + 1;
  const last = position === guide.stops.length;
  const currentLabel = branch?.label ?? stop?.label ?? guide.title;
  const canPractice =
    !circulatory && isPubliclyReadableItem(anatomyPracticeActivity);
  const canStudyFlow =
    circulatory && isPubliclyReadableItem(hemodynamicsTeaching);
  const airwayCue = tour === "airway" && mesh ? airwayCues[mesh] : undefined;
  const explainAfterControls = Boolean(airwayCue && plate);

  function selectStep(nextMesh: string, event?: MouseEvent<HTMLButtonElement>) {
    const heading = event?.currentTarget
      .closest(".atlas-guided")
      ?.querySelector<HTMLElement>(".atlas-tour-current > h3");
    onSelect(nextMesh);
    if (heading) requestAnimationFrame(() => heading.focus());
  }

  return (
    <section
      className="atlas-tour atlas-guided"
      aria-label="Guided anatomy study"
    >
      <header className="atlas-tour-heading">
        <h2 className={onTourChange ? "sr-only" : undefined}>{guide.title}</h2>
        {onTourChange && (
          <label className="field atlas-tour-topic">
            <span className="sr-only">Study topic</span>
            <select
              value={tour}
              onChange={(event) => {
                const next = event.target.value as AtlasTourId;
                if (
                  !Object.hasOwn(atlasTours, next) ||
                  !isPubliclyReadableTour(next)
                )
                  return;
                onTourChange(next);
                onSelect(atlasTours[next].stops[0].mesh);
              }}
            >
              {atlasTourIds.filter(isPubliclyReadableTour).map((id) => (
                <option key={id} value={id}>
                  {atlasTours[id].title}
                </option>
              ))}
            </select>
          </label>
        )}
      </header>
      <p role="status" className="sr-only">
        {stop
          ? `${unit} ${position} of ${guide.stops.length}. ${currentLabel}`
          : ""}
      </p>
      <div className="atlas-tour-status">
        <p className="atlas-tour-progress">
          {stop
            ? `Step ${position} of ${guide.stops.length}`
            : `${guide.stops.length} steps`}
        </p>
        <progress
          className="atlas-tour-meter"
          max={guide.stops.length}
          value={position}
          aria-label={
            stop
              ? `Current ${unit.toLowerCase()}: ${position} of ${guide.stops.length}`
              : "Guide progress"
          }
        />
      </div>
      <div className="atlas-tour-current">
        <h3 tabIndex={-1}>{currentLabel}</h3>
        {readableRecord && mesh ? (
          <>
            {airwayCue && <p className="atlas-tour-cue">{airwayCue}</p>}
            {plate}
            {!explainAfterControls && (
              <p className="atlas-tour-explanation">
                {stop.explanation ?? readableRecord.location}
              </p>
            )}
            {!plate && !stop.explanation && readableRecord.function && (
              <p className="atlas-tour-function">{readableRecord.function}</p>
            )}
            {stop.choices && (
              <div className="atlas-tour-branches">
                <p>Compare the vessels</p>
                <ul aria-label="Parallel vessels in this step">
                  {stop.choices.map((choice) => (
                    <li key={choice.mesh}>
                      <button
                        type="button"
                        aria-pressed={mesh === choice.mesh}
                        onClick={() => onSelect(choice.mesh)}
                      >
                        {choice.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {stop.gapAfter && <p className="atlas-tour-gap">{stop.gapAfter}</p>}
          </>
        ) : (
          <p className="atlas-tour-explanation">{guide.objective}</p>
        )}
        {last && guide.takeaway && (
          <p className="atlas-tour-gap">{guide.takeaway}</p>
        )}
        {last && tour === "airway" && canPractice && <AtlasAirwayCheck />}
        <div
          className="atlas-tour-controls"
          aria-label="Guide controls"
          role="group"
        >
          {index > 0 && (
            <button
              className="btn-quiet"
              type="button"
              aria-label={circulatory ? "Previous step" : "Previous structure"}
              onClick={(event) =>
                selectStep(guide.stops[index - 1].mesh, event)
              }
            >
              <Icon name="back" size={15} />
              Previous
            </button>
          )}
          {!last ? (
            <button
              className="btn"
              type="button"
              aria-label={
                stop
                  ? circulatory
                    ? "Next step"
                    : "Next structure"
                  : undefined
              }
              onClick={(event) => selectStep(guide.stops[position].mesh, event)}
            >
              {stop ? "Next" : "Start study"}
              <Icon name="arrow" size={15} />
            </button>
          ) : canStudyFlow ? (
            <a className="btn" href="#hemodynamics">
              Explore pressure and flow
            </a>
          ) : canPractice ? (
            onModeChange ? (
              <button
                type="button"
                className="btn"
                onClick={() => onModeChange("practice")}
              >
                Practice anatomy
              </button>
            ) : (
              <Link className="btn" href="/atlas?mode=practice">
                Practice anatomy
              </Link>
            )
          ) : (
            <button
              className="btn"
              type="button"
              onClick={(event) => selectStep(guide.stops[0].mesh, event)}
            >
              Restart study
            </button>
          )}
        </div>
        {readableRecord && (
          <>
            {explainAfterControls && (
              <details className="atlas-tour-index">
                <summary>Where it sits</summary>
                <p>{readableRecord.location}</p>
              </details>
            )}
            <Link
              className="atlas-tour-record-link"
              href={
                recordHref?.(readableRecord.id) ?? `/atlas/${readableRecord.id}`
              }
            >
              Read anatomy and sources
              <Icon name="arrow" size={14} />
            </Link>
          </>
        )}
        {last && (canPractice || canStudyFlow) && (
          <div className="atlas-tour-finish">
            <button
              type="button"
              className="atlas-tour-text-link"
              onClick={(event) => selectStep(guide.stops[0].mesh, event)}
            >
              Restart study
            </button>
            {onModeChange ? (
              <button
                type="button"
                className="atlas-tour-text-link"
                onClick={() => onModeChange("explore")}
              >
                Browse anatomy
              </button>
            ) : (
              <Link className="atlas-tour-text-link" href="/atlas">
                Browse anatomy
              </Link>
            )}
          </div>
        )}
      </div>
      <details className="atlas-tour-index">
        <summary>Guide outline</summary>
        <p>{guide.objective}</p>
        <nav className="atlas-tour-steps" aria-label="Steps in this guide">
          <ol>
            {guide.stops.map((step, stepIndex) => (
              <li key={step.mesh}>
                <button
                  type="button"
                  aria-current={stepIndex === index ? "step" : undefined}
                  onClick={(event) => selectStep(step.mesh, event)}
                >
                  <span>{stepIndex + 1}</span>
                  {step.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </details>
      <details className="atlas-tour-index">
        <summary>Sources and model coverage</summary>
        {guide.scope && <p>{guide.scope}</p>}
        <p>
          Clinical review of these teaching notes is pending. The reference
          model shows selected{" "}
          {circulatory ? "cardiovascular" : "airway and nearby"} structures.
        </p>
        {guide.references && (
          <>
            <p>Source links checked November 30, 2026.</p>
            <ul>
              {guide.references.map((reference) => (
                <li key={reference.url}>
                  <a href={reference.url}>{reference.title}</a> ·{" "}
                  {reference.source}
                  {reference.published
                    ? ` · Updated ${reference.published}`
                    : ""}
                </li>
              ))}
            </ul>
          </>
        )}
      </details>
    </section>
  );
}
