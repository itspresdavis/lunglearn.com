import manifest from "@/content/generated/anatomy-meshes.json";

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
