import manifest from "@/content/generated/anatomy-meshes.json";

/** Curated views use only structures actually present in the licensed asset. */
export const atlasViews = [
  {
    id: "airways",
    title: "Airway tree",
    description: "Start with the trachea and branching bronchi.",
    layers: ["respiratory"],
    exclude: ["FMA13295"],
    focus: "FMA7394",
  },
  {
    id: "breathing",
    title: "Breathing muscles",
    description: "See the diaphragm in relation to the airways and chest wall.",
    layers: ["respiratory", "skeletal", "muscular"],
    exclude: [],
    focus: "FMA13295",
  },
  {
    id: "circulation",
    title: "Airways & vessels",
    description: "Compare the available airway and cardiovascular structures.",
    layers: ["respiratory", "cardiovascular", "pulmonary_circulation"],
    exclude: ["FMA13295"],
    focus: "FMA7394",
  },
  {
    id: "all",
    title: "Whole model",
    description: "Explore all 74 structures in this thoracic subset.",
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
    enabled: [...new Set([...enabled, ...mesh.layers])],
    hidden: hidden.filter((item) => item !== id),
  };
}

export function isSelectionGesture(
  start: { x: number; y: number },
  end: { x: number; y: number },
) {
  return Math.hypot(end.x - start.x, end.y - start.y) <= 5;
}
