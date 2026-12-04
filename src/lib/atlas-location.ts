import manifest from "@/content/generated/anatomy-meshes.json";
import {
  atlasTourIds,
  atlasTours,
  type AtlasTourId,
} from "@/content/atlas-tours";
import {
  CIRCULATION_STAGE_IDS,
  type CirculationStageId,
} from "@/content/circulation";
export { isCirculationTour } from "@/content/atlas-tours";
export type { AtlasTourId } from "@/content/atlas-tours";
import {
  findTopicPosition,
  lessonReturnSource,
  type LessonSource,
  type TopicContext,
} from "@/lib/topic-navigation";

export const ATLAS_MODES = ["explore", "guided", "practice"] as const;
export type AtlasMode = (typeof ATLAS_MODES)[number];
export const ATLAS_TOURS = atlasTourIds;
export type AtlasView = "text" | "3d";
export type AtlasDiagramSource =
  "airways" | "gas-exchange" | CirculationStageId;

export function atlasCirculationStage(value: unknown) {
  return CIRCULATION_STAGE_IDS.find((stage) => stage === value);
}
const HISTORY_VIEW_KEY = "lunglearnAtlasView";
export function atlasHistoryView(state: unknown): AtlasView | undefined {
  const value =
    state && typeof state === "object" && !Array.isArray(state)
      ? (state as Record<string, unknown>)[HISTORY_VIEW_KEY]
      : undefined;
  return value === "text" || value === "3d" ? value : undefined;
}
export function withAtlasHistoryView(state: unknown, view: AtlasView) {
  return {
    ...(state && typeof state === "object" && !Array.isArray(state)
      ? state
      : {}),
    [HISTORY_VIEW_KEY]: view,
  };
}
export type AtlasNavigationSources = {
  lessons?: readonly LessonSource[];
  topics?: readonly TopicContext[];
};
export const ATLAS_TOUR_START = Object.fromEntries(
  atlasTourIds.map((id) => [id, atlasTours[id].stops[0].mesh]),
) as Record<AtlasTourId, string>;
export type AtlasLocation = {
  mode: AtlasMode;
  tour: AtlasTourId;
  structure?: string;
  highlight?: string;
  lightweight: boolean;
  view?: AtlasView;
  topic?: string;
  from?: string;
  atlasFrom?: AtlasDiagramSource;
};
const structures = new Map(manifest.meshes.map((mesh) => [mesh.id, mesh.mesh]));

/** Only stable record IDs from the shipped geometry can select a mesh. */
export function parseAtlasLocation(
  params: {
    mode?: unknown;
    tour?: unknown;
    structure?: unknown;
    view?: unknown;
    topic?: unknown;
    from?: unknown;
    atlasFrom?: unknown;
  },
  sources: AtlasNavigationSources = {},
): AtlasLocation {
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
  const view =
    params.view === "text" || params.view === "3d" ? params.view : undefined;
  const from = lessonReturnSource(params.from, sources.lessons ?? [])?.href;
  const atlasFrom =
    params.atlasFrom === "airways" || params.atlasFrom === "gas-exchange"
      ? params.atlasFrom
      : atlasCirculationStage(params.atlasFrom);
  const topic =
    typeof params.topic === "string" &&
    (findTopicPosition(
      sources.topics ?? [],
      params.topic,
      "/atlas",
      structure ? `?structure=${structure}` : "",
    ) ||
      (from && findTopicPosition(sources.topics ?? [], params.topic, from)))
      ? params.topic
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
    lightweight: view === "text",
    view,
    topic,
    from,
    atlasFrom,
  };
}
export function atlasHref(
  input: {
    structure?: string;
    mode?: AtlasMode;
    tour?: AtlasTourId;
    lightweight?: boolean;
    view?: AtlasView;
    topic?: string;
    from?: string;
    atlasFrom?: AtlasDiagramSource;
  } = {},
  options: {
    search?: string | URLSearchParams;
    hash?: string;
    sources?: AtlasNavigationSources;
  } = {},
) {
  const location = parseAtlasLocation(input, options.sources);
  const params = new URLSearchParams(options.search);
  const owned = new Set([
    "structure",
    "mode",
    "tour",
    "view",
    "topic",
    "from",
    "atlasFrom",
  ]);
  for (const [key, value] of [...params])
    if (
      owned.has(key) ||
      key.length > 80 ||
      value.length > 2000 ||
      /[\u0000-\u001f\u007f]/.test(key + value)
    )
      params.delete(key);
  if (input.structure && structures.has(input.structure))
    params.set("structure", input.structure);
  if (location.mode !== "explore") params.set("mode", location.mode);
  if (location.mode === "guided") params.set("tour", location.tour);
  const view = input.view ?? (input.lightweight ? "text" : undefined);
  if (view === "text" || view === "3d") params.set("view", view);
  if (location.topic) params.set("topic", location.topic);
  if (location.from) params.set("from", location.from);
  if (location.atlasFrom) params.set("atlasFrom", location.atlasFrom);
  const query = params.toString();
  const hash =
    options.hash?.startsWith("#") && !/[\u0000-\u001f\u007f]/.test(options.hash)
      ? options.hash
      : "";
  return `/atlas${query ? `?${query}` : ""}${hash}`;
}
export function shouldLoadAtlas(preferences: {
  explicitView?: AtlasView;
  userChoice?: AtlasView;
  savedView?: AtlasView;
  saveData: boolean;
  reducedData: boolean;
}) {
  if (preferences.explicitView) return preferences.explicitView === "3d";
  if (preferences.userChoice) return preferences.userChoice === "3d";
  return (
    preferences.savedView === "3d" &&
    !preferences.saveData &&
    !preferences.reducedData
  );
}
