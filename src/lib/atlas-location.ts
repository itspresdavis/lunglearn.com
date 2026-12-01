import manifest from "@/content/generated/anatomy-meshes.json";

export const ATLAS_MODES = ["explore", "guided", "practice"] as const;
export type AtlasMode = (typeof ATLAS_MODES)[number];
export const ATLAS_TOURS = ["airway", "breathing", "landmarks"] as const;
export type AtlasTourId = (typeof ATLAS_TOURS)[number];
export const ATLAS_TOUR_START: Record<AtlasTourId, string> = {
  airway: "FMA7394",
  breathing: "FMA13295",
  landmarks: "FMA55130",
};
export type AtlasLocation = {
  mode: AtlasMode;
  tour: AtlasTourId;
  structure?: string;
  highlight?: string;
  lightweight: boolean;
};
const structures = new Map(manifest.meshes.map((mesh) => [mesh.id, mesh.mesh]));

/** Only stable record IDs from the shipped geometry can select a mesh. */
export function parseAtlasLocation(params: {
  mode?: unknown;
  tour?: unknown;
  structure?: unknown;
  view?: unknown;
}): AtlasLocation {
  const mode = ATLAS_MODES.includes(params.mode as AtlasMode)
    ? (params.mode as AtlasMode)
    : "explore";
  const tour = ATLAS_TOURS.includes(params.tour as AtlasTourId)
    ? (params.tour as AtlasTourId)
    : "airway";
  const structure =
    typeof params.structure === "string" && structures.has(params.structure)
      ? params.structure
      : undefined;
  return {
    mode,
    tour,
    structure,
    highlight: structure
      ? structures.get(structure)
      : mode === "guided"
        ? ATLAS_TOUR_START[tour]
        : undefined,
    lightweight: params.view === "text",
  };
}
export function atlasHref(
  input: {
    structure?: string;
    mode?: AtlasMode;
    tour?: AtlasTourId;
    lightweight?: boolean;
  } = {},
) {
  const params = new URLSearchParams();
  if (input.structure && structures.has(input.structure))
    params.set("structure", input.structure);
  if (input.mode && input.mode !== "explore") params.set("mode", input.mode);
  if (input.mode === "guided" && input.tour) params.set("tour", input.tour);
  if (input.lightweight) params.set("view", "text");
  const query = params.toString();
  return `/atlas${query ? `?${query}` : ""}`;
}
export function shouldLoadAtlas(preferences: {
  explicitLightweight: boolean;
  savedLightweight: boolean;
  saveData: boolean;
  reducedData: boolean;
}) {
  return !Object.values(preferences).some(Boolean);
}
