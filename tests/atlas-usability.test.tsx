import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import manifest from "@/content/generated/anatomy-meshes.json";
import { anatomyRecords } from "@/content/anatomy";
import {
  atlasFitDistance,
  atlasViews,
  airwayStops,
  revealStructure,
  isSelectionGesture,
} from "@/lib/atlas-exploration";
import { visibleMeshIds } from "@/lib/atlas-model";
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
        anatomyRecords.find((record) => record.mesh === view.focus)
          ?.respiratoryRelevance,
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
