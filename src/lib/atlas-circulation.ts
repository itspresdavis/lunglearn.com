import manifest from "@/content/generated/anatomy-meshes.json";

/** Clear display transforms whenever an explicit focus command is requested. */
export function atlasFocusDisplay() {
  return {
    opacity: {} as Record<string, number>,
    clips: { sagittal: 0, coronal: 0, transverse: 0 },
    depth: 4,
    explode: 0,
    breathe: false,
  };
}

/** Illustrative adult postnatal pathway colors, never measured saturation. */
export function circulationOxygenation(
  mesh: string,
): "poorer" | "richer" | null {
  if (["FMA11359", "FMA9291", "FMA8612", "FMA50872", "FMA50873"].includes(mesh))
    return "poorer";
  if (
    [
      "FMA9465",
      "FMA9466",
      "FMA49911",
      "FMA49914",
      "FMA49913",
      "FMA49916",
      "FMA3855",
      "FMA3802",
      "FMA74912",
    ].includes(mesh)
  )
    return "richer";
  return null;
}

/** Direct cardiac links reveal the related vessels, not the obstructing diaphragm. */
export function circulationFocusVisibility(mesh: string) {
  const item = manifest.meshes.find((item) => item.mesh === mesh);
  if (!item?.layers.includes("cardiovascular")) return null;
  return { enabled: ["cardiovascular"], hidden: [] as string[] };
}
