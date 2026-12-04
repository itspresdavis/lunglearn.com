import { describe, expect, it } from "vitest";
import { anatomyRecords, getAnatomy } from "@/content/anatomy";
import manifest from "@/content/generated/anatomy-meshes.json";
import { isIndexable, publishBlockers } from "@/lib/editorial";

const cardiovascularMeshes = manifest.meshes.filter(
  (mesh) => mesh.system === "cardiovascular",
);
const chamberIds = ["fma-11359", "fma-9291", "fma-9465", "fma-9466"];
const pulmonaryVeinIds = ["fma-49914", "fma-49911", "fma-49916", "fma-49913"];

describe("cardiopulmonary anatomy teaching and scope", () => {
  it("enriches all fourteen existing cardiovascular records without adding or replacing geometry", () => {
    expect(cardiovascularMeshes).toHaveLength(14);
    expect(anatomyRecords.filter((record) => record.mesh)).toHaveLength(
      manifest.structures,
    );
    expect(new Set(anatomyRecords.map((record) => record.id)).size).toBe(
      anatomyRecords.length,
    );
    for (const mesh of cardiovascularMeshes) {
      const record = getAnatomy(mesh.id)!;
      expect(record.mesh).toBe(mesh.mesh);
      expect(record.fma).toBe(mesh.fma);
      expect(record.layers).toEqual(mesh.layers);
      expect(record.sex).toBe("male");
      expect(record.triangles).toBe(mesh.triangles);
      expect(record.location).not.toContain("This record is the BodyParts3D");
      expect(record.function).toBeTruthy();
      expect(record.respiratoryRelevance).toBeTruthy();
      expect(record.relationships.length).toBeGreaterThan(0);
      expect(record.related.length).toBeGreaterThan(0);
      expect(record.related.every((id) => getAnatomy(id))).toBe(true);
    }
  });
  it("versions materially expanded teaching and preserves the human-review publication gate", () => {
    for (const mesh of cardiovascularMeshes) {
      const record = getAnatomy(mesh.id)!;
      expect(record.editorial).toMatchObject({
        status: "clinical_review_required",
        version: 2,
        contentClass: "clinical_education",
        reviewer: null,
        reviewedOn: null,
        publishedOn: null,
      });
      expect(record.editorial.corrections).toHaveLength(1);
      expect(isIndexable(record)).toBe(false);
      expect(publishBlockers(record)).toContain(
        "Clinical content cannot be published until a named reviewer approves it.",
      );
      const teachingSources = record.references.filter(
        (reference) =>
          reference.source === "OpenStax" ||
          reference.source === "National Heart, Lung, and Blood Institute, NIH",
      );
      expect(teachingSources.length).toBeGreaterThanOrEqual(2);
      expect(
        teachingSources.every(
          (reference) => reference.accessed === "2026-11-30",
        ),
      ).toBe(true);
      expect(
        record.references.some(
          (reference) => reference.title === "BodyParts3D",
        ),
      ).toBe(true);
    }
    // The circulation revision does not silently approve or re-version unrelated teaching.
    expect(getAnatomy("fma-54738")!.editorial.version).toBe(1);
    expect(getAnatomy("fma-9615")!.editorial.version).toBe(1);
  });
  it("identifies the chamber meshes as cavities rather than implying complete heart anatomy", () => {
    for (const id of chamberIds) {
      const record = getAnatomy(id)!;
      expect(record.composition).toContain("internal space");
      expect(record.composition).toContain("not its muscular wall");
      expect(record.composition).toContain("not separate meshes");
    }
    const meshNames = cardiovascularMeshes.map((mesh) =>
      mesh.name.toLowerCase(),
    );
    expect(meshNames.some((name) => name.includes("valve"))).toBe(false);
    expect(meshNames.some((name) => name === "aorta")).toBe(false);
  });
  it("connects the existing records through the pulmonary route in both lungs", () => {
    expect(getAnatomy("fma-11359")!.related).toContain("fma-9291");
    expect(getAnatomy("fma-9291")!.related).toContain("fma-8612");
    expect(getAnatomy("fma-8612")!.related).toEqual(
      expect.arrayContaining(["fma-50872", "fma-50873"]),
    );
    const right = getAnatomy("fma-50872")!;
    const left = getAnatomy("fma-50873")!;
    expect(right.related).toEqual(
      expect.arrayContaining([
        "fma-68418",
        "fma-49914",
        "fma-49911",
        "text-alveolus",
      ]),
    );
    expect(left.related).toEqual(
      expect.arrayContaining([
        "fma-7396",
        "fma-49916",
        "fma-49913",
        "text-alveolus",
      ]),
    );
    for (const id of pulmonaryVeinIds) {
      const vein = getAnatomy(id)!;
      expect(vein.related).toContain("fma-9465");
      expect(vein.composition).toContain("capillary network are not modeled");
      expect(getAnatomy("fma-9465")!.related).toContain(id);
    }
    expect(getAnatomy("fma-9465")!.related).toContain("fma-9466");
  });
  it("provides common coronary names while retaining exact source identity and incomplete-tree limits", () => {
    expect(getAnatomy("fma-3855")!.synonyms).toContain(
      "Left main coronary artery",
    );
    expect(getAnatomy("fma-74912")!.synonyms).toEqual(
      expect.arrayContaining(["LAD", "Anterior interventricular artery"]),
    );
    expect(getAnatomy("fma-3802")!.synonyms).toContain("RCA");
    expect(getAnatomy("fma-3855")!.related).toContain("fma-74912");
    for (const id of ["fma-3855", "fma-74912", "fma-3802"]) {
      const record = getAnatomy(id)!;
      expect(record.mesh).toBe(
        manifest.meshes.find((mesh) => mesh.id === id)!.mesh,
      );
      expect(record.name).toMatch(/\((main trunk|modeled segment)\)/);
    }
  });
});

describe("respiratory anatomy corrections", () => {
  it("distinguishes left mainstem tube malposition from an obstructing aspirated object", () => {
    const left = getAnatomy("fma-7396")!;
    expect(left.clinical).toContain("right lung underventilated");
    expect(left.clinical).toContain("obstruct airflow to the left lung");
    expect(left.references.map(({ url }) => url)).toEqual(
      expect.arrayContaining([
        expect.stringContaining("tracheal-intubation"),
        "https://doi.org/10.21037/jtd.2017.06.137",
      ]),
    );
  });

  it("keeps the alveolar and pleural records separate from bundled mesh coverage", () => {
    const alveoli = getAnatomy("text-alveolus")!;
    const pleura = getAnatomy("text-pleura")!;
    expect(alveoli.location).toContain(
      "respiratory bronchioles and alveolar ducts",
    );
    expect(alveoli.composition).toContain("capillary endothelium");
    expect(alveoli.arterial).toContain("pulmonary arteries");
    expect(alveoli.venous).toContain("Pulmonary venules");
    expect(pleura.relationships[0]).toContain(
      "lower than pressure inside the alveoli",
    );
    for (const record of [
      alveoli,
      pleura,
      getAnatomy("text-lung")!,
      getAnatomy("text-carina")!,
    ]) {
      expect(record.mesh).toBeNull();
    }
  });

  it("keeps corrected content versioned and pending exact-version approval", () => {
    for (const id of [
      "fma-7394",
      "fma-7396",
      "fma-68418",
      "fma-13295",
      "text-lung",
      "text-alveolus",
      "text-pleura",
      "text-carina",
    ]) {
      const record = getAnatomy(id)!;
      expect(record.editorial).toMatchObject({
        status: "clinical_review_required",
        version: 2,
        reviewer: null,
      });
      expect(record.editorial.corrections).toHaveLength(1);
      expect(isIndexable(record)).toBe(false);
    }
  });
});
