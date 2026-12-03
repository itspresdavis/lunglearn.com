import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { CirculationExplorer } from "@/components/learning/circulation-explorer";
import {
  adjacentCirculationStage,
  circulationContent,
  circulationSources,
  circulationStage,
  circulationStages,
} from "@/content/circulation";
import manifest from "@/content/generated/anatomy-meshes.json";
import { getAnatomy } from "@/content/anatomy";
import { isIndexable, publishBlockers } from "@/lib/editorial";

describe("adult circulation teaching sequence", () => {
  it("traces the pulmonary circuit, then systemic return, in physiological order", () => {
    // Independently specified anatomical sequence, not derived from the implementation.
    expect(circulationStages.map((stage) => stage.id)).toEqual([
      "right-ventricle",
      "pulmonary-arteries",
      "lung-capillaries",
      "pulmonary-veins",
      "left-atrium",
      "left-ventricle",
      "systemic-circuit",
      "right-atrium",
    ]);
    expect(new Set(circulationStages.map((stage) => stage.id)).size).toBe(8);
    expect(circulationStage("right-atrium").onward).toContain(
      "right ventricle",
    );
    expect(circulationStage("right-ventricle").onward).toContain(
      "Pulmonary valve",
    );
    expect(circulationStage("left-atrium").onward).toContain("Mitral valve");
    expect(circulationStage("left-ventricle").onward).toContain("Aortic valve");
    expect(circulationStage("right-atrium").onward).toContain(
      "Tricuspid valve",
    );
  });

  it("does not equate vessel name with oxygen level or lower oxygen with no oxygen", () => {
    expect(circulationStage("pulmonary-arteries").oxygen).toBe("lower");
    expect(circulationStage("pulmonary-veins").oxygen).toBe("higher");
    expect(circulationStage("lung-capillaries").oxygen).toBe("exchange");
    expect(circulationStage("systemic-circuit").oxygen).toBe("delivery");
    expect(circulationContent.vesselRule).toContain(
      "direction, not oxygen level",
    );
    expect(circulationStage("right-atrium").oxygenDescription).toContain(
      "not zero oxygen",
    );
  });

  it("links only shipped cardiovascular meshes and actual anatomy records", () => {
    const meshes = new Map(manifest.meshes.map((mesh) => [mesh.id, mesh]));
    const references = circulationStages.flatMap((stage) => stage.meshes);
    expect(references).toHaveLength(11); // 4 cavities + trunk + 2 arteries + 4 veins.
    expect(new Set(references.map((mesh) => mesh.id)).size).toBe(11);
    for (const reference of references) {
      const mesh = meshes.get(reference.id);
      expect(mesh?.system).toBe("cardiovascular");
      expect(mesh?.mesh).toMatch(/^FMA\d+$/);
      expect(getAnatomy(reference.id)?.mesh).toBe(mesh?.mesh);
    }
  });

  it("keeps unavailable capillaries, systemic beds and valves schematic", () => {
    for (const id of ["lung-capillaries", "systemic-circuit"]) {
      expect(circulationStage(id).meshes).toEqual([]);
      expect(circulationStage(id).modelNote).toContain("Schematic only");
    }
    for (const id of [
      "right-atrium",
      "right-ventricle",
      "left-atrium",
      "left-ventricle",
    ]) {
      const stage = circulationStage(id);
      expect(stage.modelNote).toContain("cavity");
      expect(stage.modelNote).toMatch(/valve.*not modeled|valve.*schematic/);
    }
    expect(circulationContent.geometryNote).toContain(
      "not complete heart walls",
    );
    expect(
      manifest.meshes.some((mesh) =>
        /\b(aorta|vena cava|valve|capillar)/i.test(mesh.name),
      ),
    ).toBe(false);
  });

  it("retains dated source provenance and cannot claim qualified publication", () => {
    expect(circulationContent.editorial.version).toBe(1);
    expect(circulationContent.editorial.status).toBe(
      "clinical_review_required",
    );
    expect(circulationContent.editorial.reviewer).toBeNull();
    expect(isIndexable(circulationContent)).toBe(false);
    expect(publishBlockers(circulationContent).length).toBeGreaterThan(0);
    for (const stage of circulationStages) {
      expect(stage.sources.length).toBeGreaterThan(0);
      for (const id of stage.sources) {
        const source = circulationSources[id];
        expect(source.url).toMatch(
          /^https:\/\/(www\.nhlbi\.nih\.gov|openstax\.org)\//,
        );
        expect(source.accessed).toBe("2026-12-01");
      }
    }
  });

  it("validates unknown stages, traverses each stage once and clamps both ends", () => {
    for (const invalid of [
      undefined,
      null,
      "missing",
      "https://example.invalid",
      {},
      4,
    ])
      expect(circulationStage(invalid).id).toBe("right-ventricle");
    let current = circulationStages[0].id;
    const visited = [current];
    for (let step = 1; step < 8; step++) {
      current = adjacentCirculationStage(current, 1);
      visited.push(current);
    }
    expect(visited).toEqual(circulationStages.map((stage) => stage.id));
    expect(adjacentCirculationStage("right-atrium", 1)).toBe("right-atrium");
    expect(adjacentCirculationStage("right-ventricle", -1)).toBe(
      "right-ventricle",
    );
    expect(adjacentCirculationStage("pulmonary-veins", -1)).toBe(
      "lung-capillaries",
    );
  });
});

describe("accessible circulation explorer", () => {
  it("renders the full textual route and working structure links without WebGL or an account", () => {
    const html = renderToStaticMarkup(<CirculationExplorer />);
    expect(html).toContain('id="circulation"');
    expect(html).toContain('role="img"');
    expect(html).toContain('role="status"');
    expect(html).toContain("Flow schematic, not anatomical position or scale");
    expect(html).toContain("Clinical review pending");
    expect(html).toContain('href="/atlas?structure=fma-9291&amp;view=3d"');
    expect(html).toContain('href="/atlas/fma-9291"');
    expect(html).not.toContain(".glb");
    expect(html).not.toContain('href="/sign-up"');
    expect(html).toContain('disabled=""'); // Previous stage at the first stage.
  });

  it.each(circulationStages)(
    "selects $id consistently in the ordered controls and compact picker",
    (stage) => {
      const html = renderToStaticMarkup(
        <CirculationExplorer initialStage={stage.id} />,
      );
      expect((html.match(/aria-current="step"/g) ?? []).length).toBe(1);
      expect(html).toContain(`value="${stage.id}" selected=""`);
      expect(html).toContain(stage.explanation);
      for (const mesh of stage.meshes)
        expect(html).toContain(`href="/atlas/${mesh.id}"`);
    },
  );

  it("offers selection callbacks without promising 3D and preserves caller record context", () => {
    const html = renderToStaticMarkup(
      <CirculationExplorer
        onSelect={() => undefined}
        recordHref={(id) => `/atlas/${id}?view=text&from=circulation`}
      />,
    );
    expect(html).toContain("Select in atlas");
    expect(html).toContain(
      'aria-label="Select in atlas (Right ventricular cavity)"',
    );
    expect(html).toContain(
      'aria-label="Read record for Right ventricular cavity"',
    );
    expect(html).toContain(
      'href="/atlas/fma-9291?view=text&amp;from=circulation"',
    );
    expect(html).not.toContain("Open in 3D");
  });

  it.each(["lung-capillaries", "systemic-circuit"] as const)(
    "leaves education available at schematic-only %s without a fake atlas action",
    (id) => {
      const html = renderToStaticMarkup(
        <CirculationExplorer initialStage={id} onSelect={() => undefined} />,
      );
      expect(html).toContain("There is no 3D structure");
      expect(html).not.toContain("Select in atlas");
      expect(html).not.toContain("Read record");
      expect(html).toContain(circulationStage(id).explanation);
    },
  );

  it("restarts the route after its last stage without awarding an assessment result", () => {
    const html = renderToStaticMarkup(
      <CirculationExplorer initialStage="right-atrium" />,
    );
    expect(html).toContain("Stage 8 of 8");
    expect(html).toContain("Return to right ventricle");
    expect(html).not.toContain("Next stage");
    expect(html).not.toContain("mastery");
    expect(html).not.toContain("score");
  });
});
