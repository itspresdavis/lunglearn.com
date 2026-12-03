import Link from "next/link";
import { getAnatomy } from "@/content/anatomy";
import { anatomyPracticeActivity } from "@/content/anatomy-practice";
import { hemodynamicsTeaching } from "@/content/hemodynamics";
import {
  atlasTourIds,
  atlasTours,
  atlasTourPosition,
  isCirculationTour,
  isPubliclyReadableTour,
} from "@/content/atlas-tours";
import { isPubliclyReadableItem } from "@/lib/editorial";
import type { AtlasMode, AtlasTourId } from "@/lib/atlas-location";
export function AtlasTour({
  selected,
  onSelect,
  tour = "airway",
  onTourChange,
  onModeChange,
  recordHref,
}: {
  selected: string | undefined;
  onSelect: (mesh: string) => void;
  tour?: AtlasTourId;
  onTourChange?: (tour: AtlasTourId) => void;
  onModeChange?: (mode: AtlasMode) => void;
  recordHref?: (id: string) => string;
}) {
  const current = atlasTours[tour];
  const index = atlasTourPosition(tour, selected);
  const stop = current.stops[index];
  const selectedChoice = stop?.choices?.find(
    (choice) => choice.mesh === selected,
  );
  const record = stop
    ? getAnatomy(`fma-${(selectedChoice?.mesh ?? stop.mesh).slice(3)}`)
    : undefined;
  const circulatory = isCirculationTour(tour);
  const unit = circulatory ? "Study step" : "Structure";
  return (
    <section className="atlas-tour" aria-label="Guided anatomy study">
      <h2>{current.title}</h2>
      <p>{current.objective}</p>
      {current.scope && <p className="muted">{current.scope}</p>}
      <p className="atlas-tour-progress">
        {index < 0
          ? "Choose Start study to focus the first structure."
          : `${unit} ${index + 1} of ${current.stops.length}`}
      </p>
      <progress
        className="atlas-tour-meter"
        max={current.stops.length}
        value={Math.max(0, index + 1)}
        aria-label={`Current ${unit.toLowerCase()}: ${Math.max(0, index + 1)} of ${current.stops.length}`}
      />
      {isPubliclyReadableItem(record) && (
        <div className="atlas-tour-current">
          <h3>{selectedChoice?.label ?? stop?.label}</h3>
          <p role="status" className="sr-only">
            {unit} {index + 1} of {current.stops.length}.{" "}
            {selectedChoice?.label ?? stop?.label}
          </p>
          <p>{stop?.explanation ?? record.function ?? record.location}</p>
          {stop?.choices && (
            <nav
              className="atlas-tour-steps"
              aria-label="Parallel vessels in this step"
            >
              <p>Compare the parallel vessels:</p>
              <ol>
                {stop.choices.map((choice) => (
                  <li key={choice.mesh}>
                    <button
                      type="button"
                      aria-pressed={selected === choice.mesh}
                      onClick={() => onSelect(choice.mesh)}
                    >
                      {choice.label}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {stop?.gapAfter && (
            <p>
              <strong>Connection not shown in 3D:</strong> {stop.gapAfter}
            </p>
          )}
          <Link href={recordHref?.(record.id) ?? `/atlas/${record.id}`}>
            Read anatomy and sources
          </Link>
        </div>
      )}
      <div className="atlas-tour-controls">
        <button
          className="btn-quiet"
          type="button"
          disabled={index <= 0}
          onClick={() => onSelect(current.stops[index - 1].mesh)}
        >
          {circulatory ? "Previous step" : "Previous structure"}
        </button>
        <button
          className="btn"
          type="button"
          onClick={() =>
            onSelect(
              current.stops[index === current.stops.length - 1 ? 0 : index + 1]
                .mesh,
            )
          }
        >
          {index === current.stops.length - 1
            ? "Restart study"
            : index < 0
              ? "Start study"
              : circulatory
                ? "Next step"
                : "Next structure"}
        </button>
      </div>
      {index === current.stops.length - 1 && (
        <div className="atlas-tour-next">
          <p>
            {circulatory
              ? "This is the last study step."
              : "This is the last structure in this module."}
          </p>
          {current.takeaway && <p>{current.takeaway}</p>}
          {circulatory ? (
            <>
              {isPubliclyReadableItem(hemodynamicsTeaching) && (
                <a className="btn" href="#hemodynamics">
                  Explore pressure and flow
                </a>
              )}
              {onModeChange ? (
                <button
                  type="button"
                  className="btn-quiet"
                  onClick={() => onModeChange("explore")}
                >
                  Return to Explore
                </button>
              ) : (
                <Link className="btn-quiet" href="/atlas">
                  Return to Explore
                </Link>
              )}
            </>
          ) : onModeChange ? (
            <>
              {isPubliclyReadableItem(anatomyPracticeActivity) && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => onModeChange("practice")}
                >
                  Try anatomy practice
                </button>
              )}
              <button
                type="button"
                className="btn-quiet"
                onClick={() => onModeChange("explore")}
              >
                Return to Explore
              </button>
            </>
          ) : (
            <>
              {isPubliclyReadableItem(anatomyPracticeActivity) && (
                <Link className="btn" href="/atlas?mode=practice">
                  Try anatomy practice
                </Link>
              )}
              <Link className="btn-quiet" href="/atlas">
                Return to Explore
              </Link>
            </>
          )}
        </div>
      )}
      <details className="atlas-tour-index">
        <summary>
          {circulatory
            ? "See all study steps"
            : "See all structures in this study"}
        </summary>
        <nav
          className="atlas-tour-steps"
          aria-label={
            circulatory
              ? "Steps in this circulation study"
              : "Structures in this study module"
          }
        >
          <ol>
            {current.stops.map((step, stepIndex) => (
              <li key={step.mesh}>
                <button
                  type="button"
                  aria-current={stepIndex === index ? "step" : undefined}
                  onClick={() => onSelect(step.mesh)}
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
        <summary>Choose a different guided study</summary>
        <label className="field">
          Study module
          <select
            value={tour}
            onChange={(event) => {
              const next = event.target.value as AtlasTourId;
              if (
                !Object.hasOwn(atlasTours, next) ||
                !isPubliclyReadableTour(next)
              )
                return;
              onTourChange?.(next);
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
      </details>
      <p className="muted">
        Uses the available reference geometry. Teaching notes await clinical
        review;{" "}
        {circulatory
          ? "this is not a complete cardiovascular model."
          : "this is not a complete airway model."}
      </p>
      {current.references && (
        <details>
          <summary>Sources and review status</summary>
          <p>
            Source links checked November 30, 2026. Clinical review of this
            teaching is pending; no reviewer approval is recorded.
          </p>
          <ul>
            {current.references.map((reference) => (
              <li key={reference.url}>
                <a href={reference.url}>
                  {reference.source}: {reference.title}
                </a>
                {reference.published ? ` · Updated ${reference.published}` : ""}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
