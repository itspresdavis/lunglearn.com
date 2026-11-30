import { airwayStops } from "@/lib/atlas-exploration";

/** A guided sequence through existing geometry; teaching notes come from the selected record. */
export function AtlasTour({
  selected,
  onSelect,
}: {
  selected: string | undefined;
  onSelect: (mesh: string) => void;
}) {
  const index = airwayStops.findIndex((stop) => stop.mesh === selected);
  return (
    <section className="atlas-tour" aria-label="Guided respiratory landmarks">
      <p className="kicker">Guided exploration</p>
      <h2>Follow the landmarks</h2>
      <p>
        {index < 0
          ? "Start at the epiglottis, explore the main airways, then locate the diaphragm."
          : `Landmark ${index + 1} of ${airwayStops.length}: ${airwayStops[index].label}. Read its location and function below.`}
      </p>
      <div className="atlas-camera">
        <button
          className="btn-quiet"
          type="button"
          disabled={index <= 0}
          onClick={() => onSelect(airwayStops[index - 1].mesh)}
        >
          Previous landmark
        </button>
        <button
          className="btn-quiet"
          type="button"
          onClick={() =>
            onSelect(
              airwayStops[index === airwayStops.length - 1 ? 0 : index + 1]
                .mesh,
            )
          }
        >
          {index === airwayStops.length - 1
            ? "Restart landmarks"
            : index < 0
              ? "Start landmarks"
              : "Next landmark"}
        </button>
      </div>
      <p className="muted">
        This is a sequence of landmarks, not a continuous airway or a complete
        anatomy course. The diaphragm is a breathing muscle.
      </p>
    </section>
  );
}
