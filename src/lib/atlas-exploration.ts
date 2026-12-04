import manifest from "@/content/generated/anatomy-meshes.json";
import { heartChamberMeshes } from "@/content/atlas-tours";

// BodyParts3D's Y-up export swaps two axes. Normalize its display basis so
// patient left appears on the viewer's right in an anterior view.
export const atlasDisplayAxes = {
  scaleX: manifest.patientLeftXSign * manifest.anteriorZSign,
  anteriorZ: manifest.anteriorZSign,
  patientLeftX: manifest.anteriorZSign,
} as const;

export const atlasCameraViews = {
  anterior: { label: "Front", direction: [0, 0, atlasDisplayAxes.anteriorZ] },
  posterior: { label: "Back", direction: [0, 0, -atlasDisplayAxes.anteriorZ] },
  left: {
    label: "Patient’s left",
    direction: [atlasDisplayAxes.patientLeftX, 0, 0],
  },
  right: {
    label: "Patient’s right",
    direction: [-atlasDisplayAxes.patientLeftX, 0, 0],
  },
  superior: { label: "Above", direction: [0, 1, 0] },
} as const;

export type AtlasCameraView = keyof typeof atlasCameraViews;
export const atlasCameraViewNames = Object.keys(
  atlasCameraViews,
) as AtlasCameraView[];

/** Optional side markers only apply when looking straight at the front or back. */
export function atlasCameraOrientation(
  x: number,
  y: number,
  z: number,
): AtlasCameraView | "rotated" {
  const length = Math.hypot(x, y, z);
  if (!length) return "rotated";
  return (
    atlasCameraViewNames.find((view) => {
      const [dx, dy, dz] = atlasCameraViews[view].direction;
      return (x * dx + y * dy + z * dz) / length > 0.999;
    }) ?? "rotated"
  );
}

// These three head meshes sit apart from the larynx in the source subset.
const nasalStructures = ["FMA54737", "FMA54738", "FMA59503"] as const;

/** Curated views use only structures actually present in the licensed asset. */
export const atlasViews = [
  {
    id: "airways",
    title: "Airway tree",
    description: "Start with the trachea and branching bronchi.",
    layers: ["respiratory"],
    exclude: ["FMA13295", ...nasalStructures],
    focus: "FMA7394",
  },
  {
    id: "breathing",
    title: "Breathing muscles",
    description: "See the diaphragm in relation to the airways and chest wall.",
    layers: ["respiratory", "skeletal", "muscular"],
    exclude: nasalStructures,
    focus: "FMA13295",
  },
  {
    id: "circulation",
    title: "Heart & pulmonary vessels",
    description:
      "Compare chamber cavities, large pulmonary vessels and airways.",
    layers: ["respiratory", "cardiovascular", "pulmonary_circulation"],
    exclude: ["FMA13295", ...nasalStructures],
    focus: "FMA8612",
  },
  {
    id: "heart",
    title: "Heart chambers",
    description: "View the four chamber cavities without surrounding vessels.",
    layers: ["cardiovascular"],
    exclude: manifest.meshes
      .filter((mesh) => !heartChamberMeshes.some((id) => id === mesh.mesh))
      .map((mesh) => mesh.mesh),
    focus: "FMA11359",
  },
  {
    id: "coronary",
    title: "Coronary arteries",
    description:
      "View two coronary trunks and the anterior interventricular branch. This is a partial coronary tree.",
    layers: ["coronary"],
    exclude: [],
    focus: "FMA3855",
  },
  {
    id: "all",
    title: "Whole model",
    description: `Explore all ${manifest.structures} structures in this thoracic subset.`,
    layers: [...new Set(manifest.meshes.flatMap((mesh) => mesh.layers))],
    exclude: [],
    focus: "FMA7394",
  },
] as const;
export type AtlasViewId = (typeof atlasViews)[number]["id"];

export const airwayStops = [
  { mesh: "FMA55130", label: "Epiglottis" },
  { mesh: "FMA55099", label: "Thyroid cartilage" },
  { mesh: "FMA9615", label: "Cricoid cartilage" },
  { mesh: "FMA7394", label: "Trachea" },
  { mesh: "FMA68418", label: "Right main bronchus" },
  { mesh: "FMA7396", label: "Left main bronchus" },
  { mesh: "FMA13295", label: "Diaphragm" },
] as const;

export function revealStructure(
  id: string,
  enabled: string[],
  hidden: string[],
) {
  const mesh = manifest.meshes.find((item) => item.mesh === id);
  if (!mesh) return { enabled, hidden };
  return {
    enabled: mesh.layers.some((layer) => enabled.includes(layer))
      ? enabled
      : [...new Set([...enabled, ...mesh.layers])],
    hidden: hidden.filter((item) => item !== id),
  };
}

export function isSelectionGesture(
  start: { x: number; y: number },
  end: { x: number; y: number },
  pointerType?: string,
) {
  return (
    Math.hypot(end.x - start.x, end.y - start.y) <=
    (pointerType === "touch" ? 10 : 5)
  );
}

/** Perspective fit for half-extents measured in the camera's own axes. */
export function atlasFitDistance(
  halfWidth: number,
  halfHeight: number,
  halfDepth: number,
  aspect: number,
  fieldOfViewRadians: number,
) {
  const slope = Math.tan(fieldOfViewRadians / 2);
  const screenDistance = Math.max(
    halfWidth / (Math.max(0.1, aspect) * slope),
    halfHeight / slope,
  );
  return Math.max(0.025, halfDepth + Math.max(0.015, screenDistance * 1.2));
}
