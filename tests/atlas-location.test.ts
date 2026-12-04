import { describe, expect, it } from "vitest";
import {
  atlasHref,
  parseAtlasLocation,
  shouldLoadAtlas,
  atlasHistoryView,
  withAtlasHistoryView,
} from "@/lib/atlas-location";
import { parseAtlasSelections } from "@/lib/atlas-selections";
import { topicContexts } from "@/content/topic-paths";
import { lessons } from "@/content/curriculum";
import { lessonReturnSource } from "@/lib/topic-navigation";

const lessonSources = lessons.map((lesson) => ({
  href: `/academy/${lesson.course}/${lesson.slug}`,
  title: lesson.title,
}));
const sources = { lessons: lessonSources, topics: topicContexts };

describe("atlas navigation and preferences", () => {
  it("opens a canonical supported structure in a validated mode", () => {
    expect(
      parseAtlasLocation({
        structure: "fma-7394",
        mode: "guided",
        tour: "airway",
      }),
    ).toMatchObject({ highlight: "FMA7394", mode: "guided", tour: "airway" });
    expect(
      parseAtlasLocation({
        structure: "FMA7394",
        mode: "__proto__",
        tour: ["airway"],
      }),
    ).toMatchObject({ highlight: undefined, mode: "explore", tour: "airway" });
    expect(
      parseAtlasLocation({ structure: "text-alveolus" }).highlight,
    ).toBeUndefined();
  });
  it("starts each guided module at its first real structure, preserving explicit links", () => {
    expect(
      parseAtlasLocation({ mode: "guided", tour: "landmarks" }).highlight,
    ).toBe("FMA55130");
    expect(
      parseAtlasLocation({ mode: "guided", tour: "breathing" }).highlight,
    ).toBe("FMA13295");
    expect(
      parseAtlasLocation({
        mode: "guided",
        tour: "landmarks",
        structure: "fma-7394",
      }).highlight,
    ).toBe("FMA7394");
    expect(
      parseAtlasLocation({ mode: "guided", tour: "pulmonary-circulation" }),
    ).toMatchObject({ tour: "pulmonary-circulation", highlight: "FMA9291" });
    expect(
      parseAtlasLocation({ mode: "guided", tour: "heart-chambers" }),
    ).toMatchObject({ tour: "heart-chambers", highlight: "FMA11359" });
    expect(
      atlasHref({
        mode: "guided",
        tour: "pulmonary-circulation",
        view: "text",
      }),
    ).toBe("/atlas?mode=guided&tour=pulmonary-circulation&view=text");
    expect(
      parseAtlasLocation({
        mode: "guided",
        tour: "heart-chambers",
        structure: "fma-9466",
      }).highlight,
    ).toBe("FMA9466");
  });
  it("builds only safe in-app URLs and retains mode and tour", () => {
    expect(
      atlasHref({ structure: "fma-7394", mode: "guided", tour: "airway" }),
    ).toBe("/atlas?structure=fma-7394&mode=guided&tour=airway");
    expect(atlasHref({ structure: "https://other.test" })).toBe("/atlas");
    expect(atlasHref({ mode: "practice", lightweight: true })).toBe(
      "/atlas?mode=practice&view=text",
    );
  });
  it("accepts only real diagrams and circulation stages as return context", () => {
    for (const atlasFrom of [
      "airways",
      "gas-exchange",
      "left-ventricle",
    ] as const) {
      const location = parseAtlasLocation({ atlasFrom, view: "text" });
      expect(location.atlasFrom).toBe(atlasFrom);
      expect(atlasHref(location)).toBe(
        `/atlas?view=text&atlasFrom=${atlasFrom}`,
      );
    }
    for (const atlasFrom of ["/patients", "https://other.test", ["airways"]])
      expect(parseAtlasLocation({ atlasFrom }).atlasFrom).toBeUndefined();
    expect(atlasHref({}, { search: "atlasFrom=unknown&keep=true" })).toBe(
      "/atlas?keep=true",
    );
  });
  it("starts in text on a first visit and respects data saving after a remembered 3D choice", () => {
    const base = { saveData: false, reducedData: false };
    expect(shouldLoadAtlas(base)).toBe(false);
    expect(shouldLoadAtlas({ ...base, savedView: "text" })).toBe(false);
    expect(shouldLoadAtlas({ ...base, savedView: "3d" })).toBe(true);
    expect(shouldLoadAtlas({ ...base, savedView: "3d", saveData: true })).toBe(
      false,
    );
    expect(
      shouldLoadAtlas({ ...base, savedView: "3d", reducedData: true }),
    ).toBe(false);
  });
  it("honors explicit URL view before in-visit choice and data preferences", () => {
    const preferences = {
      savedView: "text" as const,
      saveData: true,
      reducedData: true,
    };
    expect(
      shouldLoadAtlas({
        ...preferences,
        explicitView: "3d",
        userChoice: "text",
      }),
    ).toBe(true);
    expect(
      shouldLoadAtlas({
        ...preferences,
        explicitView: "text",
        userChoice: "3d",
      }),
    ).toBe(false);
    expect(shouldLoadAtlas({ ...preferences, userChoice: "3d" })).toBe(true);
    expect(
      shouldLoadAtlas({
        savedView: "3d",
        saveData: false,
        reducedData: false,
        userChoice: "text",
      }),
    ).toBe(false);
    expect(parseAtlasLocation({ view: "3d" })).toMatchObject({
      view: "3d",
      lightweight: false,
    });
    expect(parseAtlasLocation({ view: "automatic" }).view).toBeUndefined();
  });
  it("records each display choice without destroying framework history state", () => {
    const initial = { __NA: true, tree: ["existing router state"] };
    const threeD = withAtlasHistoryView(initial, "3d");
    const text = withAtlasHistoryView(threeD, "text");
    expect(threeD).toMatchObject(initial);
    expect(text).toMatchObject(initial);
    expect(initial).not.toHaveProperty("lunglearnAtlasView");
    expect(atlasHistoryView(threeD)).toBe("3d");
    expect(atlasHistoryView(text)).toBe("text");
    for (const state of [null, false, [], { lunglearnAtlasView: "invalid" }])
      expect(atlasHistoryView(state)).toBeUndefined();
  });
  it("preserves context and existing query/hash through view, mode and selection changes", () => {
    const lesson = lessonSources.find((source) =>
      source.href.endsWith("/airway-nose-to-alveolus"),
    )!;
    const initial = new URLSearchParams({
      topic: "airway-anatomy",
      from: `${lesson.href}?topic=airway-anatomy#key-concepts`,
      feature: "comparison",
      view: "text",
    });
    let location = parseAtlasLocation(Object.fromEntries(initial), sources);
    expect(location.topic).toBe("airway-anatomy");
    expect(location.from).toContain("#key-concepts");
    const href = atlasHref(
      { ...location, view: "3d", structure: "fma-7394" },
      { search: initial, hash: "#records", sources },
    );
    const changed = new URL(href, "https://lunglearn.com");
    expect(changed.searchParams.get("view")).toBe("3d");
    expect(changed.searchParams.get("feature")).toBe("comparison");
    expect(changed.searchParams.get("from")).toBe(location.from);
    expect(changed.hash).toBe("#records");
    location = parseAtlasLocation(
      Object.fromEntries(changed.searchParams),
      sources,
    );
    const practice = new URL(
      atlasHref(
        { ...location, structure: undefined, mode: "practice" },
        { search: changed.searchParams, sources },
      ),
      "https://lunglearn.com",
    );
    expect(practice.searchParams.has("structure")).toBe(false);
    expect(practice.searchParams.get("topic")).toBe("airway-anatomy");
    expect(practice.searchParams.get("view")).toBe("3d");
    // Parsing previous/next history entries restores their explicit choices.
    expect(parseAtlasLocation(Object.fromEntries(initial), sources).view).toBe(
      "text",
    );
    expect(
      parseAtlasLocation(Object.fromEntries(practice.searchParams), sources)
        .view,
    ).toBe("3d");
  });
  it("accepts source context only for actual internal lessons and related topics", () => {
    const source = lessonSources[0];
    expect(
      lessonReturnSource(
        `${source.href}?topic=airway-anatomy&from=%2Faccount#references`,
        lessonSources,
      )?.href,
    ).toBe(`${source.href}?topic=airway-anatomy#references`);
    for (const from of [
      "https://evil.test/academy/foundations/x",
      "//evil.test/academy/foundations/x",
      "/account",
      "/academy/missing/lesson",
      "/\\evil.test",
      "/academy/foundations/x\n",
    ])
      expect(
        parseAtlasLocation({ from, topic: "unknown" }, sources),
      ).toMatchObject({ from: undefined, topic: undefined });
    expect(
      parseAtlasLocation({ topic: "blood-gases" }, sources).topic,
    ).toBeUndefined();
    const bloodGasSource = lessonSources.find((item) =>
      item.href.endsWith("/arterial-blood-gas-framework"),
    )!;
    expect(
      parseAtlasLocation(
        { topic: "blood-gases", from: bloodGasSource.href },
        sources,
      ).topic,
    ).toBe("blood-gases");
  });
  it("retains supported legacy saved selections without accepting unknown geometry or layers", () => {
    const result = parseAtlasSelections({
      legacy: {
        selected: ["FMA7394", "fake", "FMA7394"],
        enabled: ["respiratory", "fake"],
      },
      bad: { selected: "FMA7394", enabled: [] },
    });
    expect(result.legacy).toEqual({
      selected: ["FMA7394"],
      enabled: ["respiratory"],
    });
    expect(result.bad).toBeUndefined();
    expect(Object.keys(parseAtlasSelections(Array(60).fill({})))).toHaveLength(
      0,
    );
  });
});
