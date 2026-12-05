import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PerspectiveCamera, Vector3 } from "three";
import manifest from "@/content/generated/anatomy-meshes.json";
import { anatomyRecords } from "@/content/anatomy";
import {
  atlasCameraOrientation,
  atlasCameraViews,
  atlasDisplayAxes,
  atlasFitDistance,
  atlasViews,
  airwayStops,
  revealStructure,
  isSelectionGesture,
} from "@/lib/atlas-exploration";
import { ATLAS_GLB_PATH, readGlbMeshes } from "@/lib/atlas";
import { visibleMeshIds } from "@/lib/atlas-model";
import { AtlasViewer } from "@/components/atlas-viewer";
import { FeatureAvailability } from "@/components/feature-availability";
import { BookmarkButton } from "@/components/learning/study-actions";

describe("respiratory exploration", () => {
  it("starts each preset with an existing, visible teaching focus", () => {
    for (const view of atlasViews) {
      const visible = visibleMeshIds(
        manifest.meshes,
        [...view.layers],
        [...view.exclude],
      );
      expect(visible).toContain(view.focus);
      expect(visible.length).toBeGreaterThan(0);
      expect(
        anatomyRecords.find((record) => record.mesh === view.focus)?.location,
      ).toBeTruthy();
    }
    expect(
      visibleMeshIds(
        manifest.meshes,
        [...atlasViews[0].layers],
        [...atlasViews[0].exclude],
      ),
    ).not.toContain("FMA13295");
  });
  it("excludes the three detached nasal meshes from the airway view and can reveal each by name", () => {
    const preset = atlasViews[0];
    const enabled = [...preset.layers];
    const hidden = [...preset.exclude];
    const visible = visibleMeshIds(manifest.meshes, enabled, hidden);
    for (const id of ["FMA54737", "FMA54738", "FMA59503"]) {
      expect(visible).not.toContain(id);
      const revealed = revealStructure(id, enabled, hidden);
      expect(
        visibleMeshIds(manifest.meshes, revealed.enabled, revealed.hidden),
      ).toContain(id);
    }
  });
  it("links every landmark to real geometry and an authored record", () => {
    for (const stop of airwayStops) {
      expect(manifest.meshes.some((mesh) => mesh.mesh === stop.mesh)).toBe(
        true,
      );
      expect(anatomyRecords.some((record) => record.mesh === stop.mesh)).toBe(
        true,
      );
    }
  });
  it("shows actual chamber and coronary coverage without adding missing anatomy", () => {
    const chamberView = atlasViews.find((view) => view.id === "heart")!;
    expect(
      visibleMeshIds(
        manifest.meshes,
        [...chamberView.layers],
        [...chamberView.exclude],
      ).sort(),
    ).toEqual(["FMA11359", "FMA9291", "FMA9465", "FMA9466"].sort());
    const coronary = atlasViews.find((view) => view.id === "coronary")!;
    expect(
      visibleMeshIds(
        manifest.meshes,
        [...coronary.layers],
        [...coronary.exclude],
      ).sort(),
    ).toEqual(["FMA3855", "FMA3802", "FMA74912"].sort());
    expect(atlasViews.find((view) => view.id === "circulation")?.focus).toBe(
      "FMA8612",
    );
  });
  it("reveals a selected structure without hiding unrelated choices", () => {
    const enabled = ["skeletal"],
      hidden = ["FMA7394", "FMA13295"];
    const next = revealStructure("FMA7394", enabled, hidden);
    expect(
      visibleMeshIds(manifest.meshes, next.enabled, next.hidden),
    ).toContain("FMA7394");
    expect(next.hidden).toContain("FMA13295");
    expect(next.enabled).toContain("skeletal");
    expect(enabled).toEqual(["skeletal"]);
    expect(hidden).toEqual(["FMA7394", "FMA13295"]);
    expect(revealStructure("missing", enabled, hidden)).toEqual({
      enabled,
      hidden,
    });
  });
  it("keeps a coronary selection within the already visible coronary layer", () => {
    const view = atlasViews.find((item) => item.id === "coronary")!;
    const next = revealStructure("FMA3802", [...view.layers], []);
    expect(next.enabled).toEqual(["coronary"]);
    expect(
      visibleMeshIds(manifest.meshes, next.enabled, next.hidden),
    ).toHaveLength(3);
  });
  it("distinguishes a click from an orbit drag", () => {
    expect(isSelectionGesture({ x: 100, y: 100 }, { x: 103, y: 104 })).toBe(
      true,
    );
    expect(isSelectionGesture({ x: 100, y: 100 }, { x: 106, y: 100 })).toBe(
      false,
    );
    expect(isSelectionGesture({ x: 100, y: 100 }, { x: 180, y: 200 })).toBe(
      false,
    );
  });
  it("accepts normal touch jitter without interpreting a drag as a selection", () => {
    const hit = { x: 100, y: 100 };
    expect(isSelectionGesture(hit, { x: 106, y: 106 }, "touch")).toBe(true);
    expect(isSelectionGesture(hit, { x: 110, y: 106 }, "touch")).toBe(false);
    expect(isSelectionGesture(hit, { x: 106, y: 106 }, "mouse")).toBe(false);
  });
  it("fits the closest edge of wide geometry within a portrait camera", () => {
    const fieldOfView = Math.PI * (40 / 180);
    const halfWidth = 0.24;
    const halfDepth = 0.09;
    const fit = atlasFitDistance(halfWidth, 0.13, halfDepth, 0.75, fieldOfView);
    expect(
      (fit - halfDepth) * Math.tan(fieldOfView / 2) * 0.75,
    ).toBeGreaterThan(halfWidth);
    expect(atlasFitDistance(0, 0, 0, 1, fieldOfView)).toBe(0.025);
  });
  it("projects the labeled left and right structures on the correct sides of real front and back views", () => {
    const meshes = readGlbMeshes(ATLAS_GLB_PATH);
    const center = (name: string) => {
      const { positions } = meshes.find((mesh) => mesh.name === name)!;
      const vector = new Vector3();
      for (let i = 0; i < positions.length; i += 3) {
        vector.x += positions[i];
        vector.y += positions[i + 1];
        vector.z += positions[i + 2];
      }
      vector.multiplyScalar(3 / positions.length);
      vector.x *= atlasDisplayAxes.scaleX;
      return vector;
    };
    const front = new PerspectiveCamera(40, 1, 0.01, 50);
    front.position.set(...atlasCameraViews.anterior.direction);
    front.lookAt(0, 0, 0);
    front.updateMatrixWorld();
    const back = new PerspectiveCamera(40, 1, 0.01, 50);
    back.position.set(...atlasCameraViews.posterior.direction);
    back.lookAt(0, 0, 0);
    back.updateMatrixWorld();
    const fromPatientLeft = new Vector3(...atlasCameraViews.left.direction);
    for (const [left, right] of [
      ["FMA8202", "FMA8175"], // sixth ribs
      ["FMA7396", "FMA68418"], // main bronchi
      ["FMA50873", "FMA50872"], // pulmonary arteries
    ]) {
      const l = center(left);
      const r = center(right);
      expect(l.clone().project(front).x).toBeGreaterThan(0);
      expect(r.clone().project(front).x).toBeLessThan(0);
      expect(l.clone().project(back).x).toBeLessThan(0);
      expect(r.clone().project(back).x).toBeGreaterThan(0);
      expect(l.distanceTo(fromPatientLeft)).toBeLessThan(
        r.distanceTo(fromPatientLeft),
      );
    }
    expect(center("FMA54738").z * atlasDisplayAxes.anteriorZ).toBeGreaterThan(
      center("FMA7394").z * atlasDisplayAxes.anteriorZ,
    );
  });
  it("reports the actual camera orientation and removes frontal markers after rotation", () => {
    expect(atlasCameraOrientation(...atlasCameraViews.anterior.direction)).toBe(
      "anterior",
    );
    expect(
      atlasCameraOrientation(...atlasCameraViews.posterior.direction),
    ).toBe("posterior");
    expect(atlasCameraOrientation(...atlasCameraViews.left.direction)).toBe(
      "left",
    );
    expect(atlasCameraOrientation(0.4, 0.1, atlasDisplayAxes.anteriorZ)).toBe(
      "rotated",
    );
  });
});

describe("model selection record", () => {
  const props = {
    highlight: "FMA7396",
    recordHref: (id: string) => `/atlas/${id}?structure=${id}&view=3d`,
    onTourChange: vi.fn(),
    onSelectionChange: vi.fn(),
    practiceSession: null,
    onPracticeSessionChange: vi.fn(),
    onRetry: vi.fn(),
  };

  it("keeps one named record link beside the model even while it loads", () => {
    const html = renderToStaticMarkup(<AtlasViewer {...props} />);
    const stage = html.slice(0, html.indexOf('aria-label="Structure details"'));
    expect(stage).toContain('<p role="status">Left main bronchus</p>');
    expect(stage).toContain('aria-label="Read record for Left main bronchus"');
    expect(
      html.match(/href="\/atlas\/fma-7396\?structure=fma-7396&amp;view=3d"/g),
    ).toHaveLength(1);
  });

  it("does not reveal a practice selection next to the model", () => {
    const html = renderToStaticMarkup(
      <AtlasViewer {...props} mode="practice" />,
    );
    expect(html).not.toContain('class="atlas-model-selection"');
    expect(html).not.toContain(
      'aria-label="Read record for Left main bronchus"',
    );
  });
});

describe("study feature availability", () => {
  it("provides an explanation instead of a failing save action when accounts are unconfigured", () => {
    const html = renderToStaticMarkup(
      <FeatureAvailability accounts={false}>
        <BookmarkButton href="/atlas" title="Anatomy" />
      </FeatureAvailability>,
    );
    expect(html).not.toContain("<button");
    expect(html).toContain('href="/resources#availability-title"');
    expect(html).toContain("Bookmark · unavailable");
  });
  it("preserves the save action when account infrastructure is configured", () => {
    const html = renderToStaticMarkup(
      <FeatureAvailability accounts>
        <BookmarkButton href="/atlas" title="Anatomy" />
      </FeatureAvailability>,
    );
    expect(html).toContain("<button");
    expect(html).not.toContain("unavailable");
  });
});

vi.mock("@/server/runtime-store", () => ({
  accountsAvailable: vi.fn(() => false),
}));

describe("public feature configuration", () => {
  it("returns only a boolean with no-store and follows runtime configuration", async () => {
    const { GET } = await import("@/app/api/features/route");
    const { accountsAvailable } = await import("@/server/runtime-store");
    for (const configured of [false, true]) {
      vi.mocked(accountsAvailable).mockReturnValue(configured);
      const response = GET();
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(await response.json()).toEqual({ accounts: configured });
    }
  });
});

it("keeps account APIs blocked while allowing the public configuration endpoint", async () => {
  const { NextRequest } = await import("next/server");
  const { middleware } = await import("@/middleware");
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("SESSION_SECRET", "");
  vi.stubEnv("APP_ENCRYPTION_KEY", "");
  try {
    const features = middleware(
      new NextRequest("https://lunglearn.com/api/features"),
    );
    expect(features.headers.get("x-middleware-next")).toBe("1");
    for (const path of ["/api/billing/checkout", "/api/verification"]) {
      expect(
        middleware(new NextRequest(`https://lunglearn.com${path}`)).headers.get(
          "x-middleware-next",
        ),
      ).toBe("1");
    }
    for (const path of [
      "/api/billing/portal",
      "/api/verification/file",
      "/api/account/security",
    ]) {
      expect(
        middleware(new NextRequest(`https://lunglearn.com${path}`)).status,
      ).toBe(503);
    }
    const study = middleware(
      new NextRequest("https://lunglearn.com/api/study"),
    );
    expect(study.status).toBe(503);
  } finally {
    vi.unstubAllEnvs();
  }
});
