import Link from "next/link";
import { getAnatomy } from "@/content/anatomy";
import { anatomyPracticeActivity } from "@/content/anatomy-practice";
import { hemodynamicsTeaching } from "@/content/hemodynamics";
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
  const lastStep = current.stops.length - 1;
  const finished = index === lastStep;
  const currentLabel = selectedChoice?.label ?? stop?.label;
  return (
    <section className="atlas-tour" aria-label="Guided anatomy study">
      <header className="atlas-tour-heading">
        <h2 className={onTourChange ? "sr-only" : undefined}>
          {current.title}
        </h2>
        {onTourChange && (
          <label className="field atlas-tour-topic">
            Study topic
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
        <p>{current.objective}</p>
      </header>
      <p role="status" className="sr-only">
        {currentLabel
          ? `${unit} ${index + 1} of ${current.stops.length}. ${currentLabel}`
          : ""}
      </p>
      <div className="atlas-tour-status">
        <p className="atlas-tour-progress">
          {index < 0
            ? `${current.stops.length} ${circulatory ? "study steps" : "structures"}`
            : `${unit} ${index + 1} of ${current.stops.length}`}
        </p>
        <progress
          className="atlas-tour-meter"
          max={current.stops.length}
          value={Math.max(0, index + 1)}
          aria-label={`Current ${unit.toLowerCase()}: ${index + 1} of ${current.stops.length}`}
        />
      </div>
      <div className="atlas-tour-current">
        {isPubliclyReadableItem(record) && (
          <>
            <h3>{currentLabel}</h3>
            <p className="atlas-tour-explanation">
              {stop?.explanation ?? record.function ?? record.location}
            </p>
            {!stop?.explanation && record.function && (
              <details className="atlas-tour-step-details">
                <summary>
                  <Icon name="info" size={17} /> Where to look
                </summary>
                <p>{record.location}</p>
              </details>
            )}
          </>
        )}
        <div className="atlas-tour-controls">
          {index >= 0 && (
            <button
              className="btn-quiet"
              type="button"
              aria-label={circulatory ? "Previous step" : "Previous structure"}
              disabled={index === 0}
              onClick={() => onSelect(current.stops[index - 1].mesh)}
            >
              <Icon name="back" size={15} />
              Previous
            </button>
          )}
          <button
            className={finished ? "btn-quiet" : "btn"}
            type="button"
            aria-label={
              !finished && index >= 0
                ? circulatory
                  ? "Next step"
                  : "Next structure"
                : undefined
            }
            onClick={() =>
              onSelect(current.stops[finished ? 0 : index + 1].mesh)
            }
          >
            {finished ? "Restart study" : index < 0 ? "Start study" : "Next"}
            {!finished && <Icon name="arrow" size={15} />}
          </button>
        </div>
        {isPubliclyReadableItem(record) && (
          <>
            {stop?.choices && (
              <nav
                className="atlas-tour-steps atlas-tour-branches"
                aria-label="Parallel vessels in this step"
              >
                <p>Compare the parallel vessels</p>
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
              <p className="atlas-tour-gap">
                <strong>Between these steps</strong> {stop.gapAfter}
              </p>
            )}
            <Link
              className="atlas-tour-record-link"
              href={recordHref?.(record.id) ?? `/atlas/${record.id}`}
            >
              Read anatomy and sources
              <Icon name="arrow" size={14} />
            </Link>
          </>
        )}
      </div>
      {finished && (
        <section className="atlas-tour-finish" aria-label="End of guided study">
          <h3>Study complete</h3>
          {current.takeaway && <p>{current.takeaway}</p>}
          <div className="atlas-tour-next">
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
        </section>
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
        <summary>Sources and review status</summary>
        {current.scope && <p>{current.scope}</p>}
        <p>
          Uses the available reference geometry. Teaching notes await clinical
          review;{" "}
          {circulatory
            ? "this is not a complete cardiovascular model."
            : "this is not a complete airway model."}
        </p>
        {current.references && (
          <>
            <p>
              Source links checked November 30, 2026. Clinical review of this
              teaching is pending; no reviewer approval is recorded.
            </p>
            <ul>
              {current.references.map((reference) => (
                <li key={reference.url}>
                  <a href={reference.url}>{reference.title}</a>{" "}
                  <span>· {reference.source}</span>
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
