import manifest from "@/content/generated/anatomy-meshes.json";
export const ATLAS_SELECTION_KEY = "ll-atlas-views";
export type AtlasSelection = { selected: string[]; enabled: string[] };
const meshes = new Set(manifest.meshes.map((mesh) => mesh.mesh));
const layers = new Set(manifest.meshes.flatMap((mesh) => mesh.layers));
/** Preserve the existing browser format, bounded and validated before restoring. */
export function parseAtlasSelections(
  value: unknown,
): Record<string, AtlasSelection> {
  const result: Record<string, AtlasSelection> = Object.create(null);
  if (!value || typeof value !== "object" || Array.isArray(value))
    return result;
  for (const [name, raw] of Object.entries(value).slice(0, 50)) {
    if (!name.trim() || name.length > 80 || !raw || typeof raw !== "object")
      continue;
    const record = raw as Partial<AtlasSelection>;
    if (!Array.isArray(record.selected) || !Array.isArray(record.enabled))
      continue;
    result[name] = {
      selected: [
        ...new Set(
          record.selected.filter(
            (id): id is string => typeof id === "string" && meshes.has(id),
          ),
        ),
      ],
      enabled: [
        ...new Set(
          record.enabled.filter(
            (id): id is string => typeof id === "string" && layers.has(id),
          ),
        ),
      ],
    };
  }
  return result;
}
