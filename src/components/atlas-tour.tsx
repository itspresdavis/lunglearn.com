import Link from "next/link";
import { getAnatomy } from "@/content/anatomy";
import { airwayStops } from "@/lib/atlas-exploration";
import type { AtlasTourId } from "@/lib/atlas-location";

const tours = {
  airway: {
    title: "Trachea and main bronchi",
    objective: "Identify the trachea and the two main bronchi.",
    meshes: ["FMA7394", "FMA68418", "FMA7396"],
  },
  breathing: {
    title: "Diaphragm and airways",
    objective:
      "Locate the diaphragm and compare its position with the main airways.",
    meshes: ["FMA13295", "FMA7394", "FMA68418", "FMA7396"],
  },
  landmarks: {
    title: "Upper-airway landmarks",
    objective:
      "Identify the modeled epiglottis, laryngeal cartilages and trachea.",
    meshes: ["FMA55130", "FMA55099", "FMA9615", "FMA7394"],
  },
} as const;
export function AtlasTour({
  selected,
  onSelect,
  tour = "airway",
  onTourChange,
}: {
  selected: string | undefined;
  onSelect: (mesh: string) => void;
  tour?: AtlasTourId;
  onTourChange?: (tour: AtlasTourId) => void;
}) {
  const current = tours[tour];
  const index = current.meshes.findIndex((mesh) => mesh === selected);
  const stop =
    index >= 0
      ? airwayStops.find((item) => item.mesh === current.meshes[index])
      : undefined;
  const record = stop ? getAnatomy(`fma-${stop.mesh.slice(3)}`) : undefined;
  return (
    <section className="atlas-tour" aria-label="Guided anatomy study">
      <label className="field">
        Study module
        <select
          value={tour}
          onChange={(event) => {
            const next = event.target.value as AtlasTourId;
            onTourChange?.(next);
            onSelect(tours[next].meshes[0]);
          }}
        >
          {Object.entries(tours).map(([id, item]) => (
            <option key={id} value={id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <h2>{current.title}</h2>
      <p>{current.objective}</p>
      <p className="atlas-tour-progress">
        {index < 0
          ? "Choose Start study to focus the first structure."
          : `Structure ${index + 1} of ${current.meshes.length}: ${stop?.label}`}
      </p>
      {record && <p>{record.function ?? record.location}</p>}
      <div className="atlas-camera">
        <button
          className="btn-quiet"
          type="button"
          disabled={index <= 0}
          onClick={() => onSelect(current.meshes[index - 1])}
        >
          Previous structure
        </button>
        <button
          className="btn"
          type="button"
          onClick={() =>
            onSelect(
              current.meshes[
                index === current.meshes.length - 1 ? 0 : index + 1
              ],
            )
          }
        >
          {index === current.meshes.length - 1
            ? "Restart study"
            : index < 0
              ? "Start study"
              : "Next structure"}
        </button>
      </div>
      {index === current.meshes.length - 1 && (
        <p>
          You have reached the last structure.{" "}
          <Link href="/atlas?mode=practice">Try anatomy practice</Link> or
          return to Explore.
        </p>
      )}
      <p className="muted">
        Uses the available reference geometry. Teaching notes await clinical
        review; this is not a complete airway model.
      </p>
    </section>
  );
}
