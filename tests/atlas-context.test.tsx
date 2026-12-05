import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import AnatomyPage from "@/app/atlas/[id]/page";
import {
  AtlasRecordActions,
  AtlasRelatedRecords,
} from "@/components/learning/atlas-record-actions";
import {
  HydratedTopicTrail,
  TopicTrail,
} from "@/components/learning/topic-trail";
import { AtlasRecords } from "@/components/atlas-records";
import { topicContexts } from "@/content/topic-paths";
import { lessons } from "@/content/curriculum";
import { anatomyRecords } from "@/content/anatomy";
import { findAtlasRecords } from "@/lib/atlas-directory";

const location = vi.hoisted(() => ({ pathname: "/atlas/fma-7394", query: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => location.pathname,
  useSearchParams: () => new URLSearchParams(location.query),
}));
const lessonSources = lessons.map((lesson) => ({
  href: `/academy/${lesson.course}/${lesson.slug}`,
  title: lesson.title,
}));
const airwaySource = lessonSources.find((lesson) =>
  lesson.href.endsWith("/airway-nose-to-alveolus"),
)!;
beforeEach(() => {
  location.pathname = "/atlas/fma-7394";
  location.query = "";
});

function links(html: string) {
  return [...html.matchAll(/href="([^"]+)"/g)].map(
    (match) =>
      new URL(match[1].replaceAll("&amp;", "&"), "https://lunglearn.com"),
  );
}

describe("anatomy learning continuity", () => {
  it("keeps one directory link per structure and retains the lesson context", () => {
    location.pathname = "/atlas";
    location.query = new URLSearchParams({
      topic: "airway-anatomy",
      from: `${airwaySource.href}#key-concepts`,
      view: "text",
      panel: "anatomy",
    }).toString();
    const html = renderToStaticMarkup(
      <AtlasRecords
        records={[
          {
            id: "fma-7394",
            name: "Trachea",
            synonyms: [],
            mesh: "FMA7394",
            respiratory: true,
          },
        ]}
        lessonSources={lessonSources}
        topics={topicContexts}
      />,
    );
    const [record] = links(html);
    expect(record.pathname).toBe("/atlas/fma-7394");
    expect(record.searchParams.get("view")).toBe("text");
    expect(record.searchParams.get("topic")).toBe("airway-anatomy");
    expect(record.searchParams.get("from")).toBe(
      `${airwaySource.href}#key-concepts`,
    );
    expect(record.searchParams.get("panel")).toBe("anatomy");
    expect(links(html)).toHaveLength(1);
  });
  it("starts with a manageable set across all structure groups", () => {
    const html = renderToStaticMarkup(
      <AtlasRecords
        records={anatomyRecords.map(({ id, name, synonyms, mesh, layers }) => ({
          id,
          name,
          synonyms,
          mesh,
          respiratory: layers.includes("respiratory"),
          cardiovascular: layers.includes("cardiovascular"),
        }))}
      />,
    );
    expect(html).toContain('<option value="all" selected="">');
    expect(html.match(/<li>/g)).toHaveLength(4);
    expect(html).toContain(`Showing 4 of ${anatomyRecords.length} structures`);
    expect(html).toContain("Show 8 more");
    expect(links(html)[0].pathname).toBe("/atlas/fma-7394");
  });

  it("ranks an exact alternate name before longer matches and accepts a formal structure ID", () => {
    const records = [
      {
        id: "example",
        name: "Lower end of windpipe",
        mesh: null,
        synonyms: [],
        respiratory: true,
      },
      {
        id: "fma-7394",
        name: "Trachea",
        mesh: "FMA7394",
        synonyms: ["Windpipe"],
        respiratory: true,
      },
    ];
    expect(
      findAtlasRecords(records, { query: "windpipe", group: "all" }).map(
        ({ record }) => record.id,
      ),
    ).toEqual(["fma-7394", "example"]);
    const [result] = findAtlasRecords(records, {
      query: "FMA 7394",
      group: "respiratory",
    });
    expect(result.record.name).toBe("Trachea");
  });

  it("restores the directory search and group on return from a structure", () => {
    location.pathname = "/atlas";
    location.query = "atlasQuery=windpipe&atlasGroup=respiratory";
    const [recordLink, inspectLink] = links(
      renderToStaticMarkup(
        <AtlasRecords
          records={[
            {
              id: "fma-7394",
              name: "Trachea",
              synonyms: ["Windpipe"],
              mesh: "FMA7394",
              respiratory: true,
            },
          ]}
        />,
      ),
    );
    expect(recordLink.pathname).toBe("/atlas/fma-7394");
    expect(inspectLink.pathname).toBe("/atlas");
    expect(inspectLink.searchParams.get("structure")).toBe("fma-7394");
    expect(inspectLink.searchParams.get("view")).toBe("3d");
    expect(inspectLink.searchParams.get("atlasQuery")).toBe("windpipe");
    expect(inspectLink.searchParams.get("atlasGroup")).toBe("respiratory");
    expect(inspectLink.hash).toBe("#atlas-model-workspace");
    location.pathname = recordLink.pathname;
    location.query = recordLink.search;
    const directory = links(
      renderToStaticMarkup(
        <AtlasRecordActions
          id="fma-7394"
          name="Trachea"
          lessonSources={lessonSources}
          topics={topicContexts}
        />,
      ),
    ).find(({ hash }) => hash === "#records")!;
    expect(directory.searchParams.get("atlasQuery")).toBe("windpipe");
    expect(directory.searchParams.get("atlasGroup")).toBe("respiratory");
    expect(directory.searchParams.get("view")).toBe("text");
  });
  it("keeps ordinary directory record links canonical without context", () => {
    const html = renderToStaticMarkup(
      <AtlasRecords
        records={[
          {
            id: "text-alveolus",
            name: "Alveolus",
            synonyms: [],
            mesh: null,
            respiratory: true,
          },
        ]}
      />,
    );
    expect(links(html).map((url) => url.pathname + url.search)).toEqual([
      "/atlas/text-alveolus",
    ]);
    expect(html).toContain(
      'aria-describedby="directory-context-text-alveolus"',
    );
    expect(html).toContain('id="directory-context-text-alveolus"');
    expect(html).not.toContain("Inspect in 3D");
  });
  it("keeps valid topic and source context from a record into 3D and practice", () => {
    location.query = new URLSearchParams({
      topic: "airway-anatomy",
      from: `${airwaySource.href}?topic=airway-anatomy#key-concepts`,
      view: "text",
      panel: "anatomy",
    }).toString();
    const html = renderToStaticMarkup(
      <AtlasRecordActions
        id="fma-7394"
        name="Trachea"
        lessonSources={lessonSources}
        topics={topicContexts}
      />,
    );
    const [model, practice, source, directory] = links(html);
    expect(html).toContain('aria-label="View in 3D (Trachea)"');
    expect(model.searchParams.get("view")).toBe("3d");
    expect(model.searchParams.get("structure")).toBe("fma-7394");
    expect(model.hash).toBe("#atlas-model-workspace");
    expect(practice.searchParams.get("mode")).toBe("practice");
    expect(practice.searchParams.has("structure")).toBe(false);
    for (const url of [model, practice]) {
      expect(url.searchParams.get("topic")).toBe("airway-anatomy");
      expect(url.searchParams.get("panel")).toBe("anatomy");
      expect(url.searchParams.get("from")).toContain("#key-concepts");
    }
    expect(source.pathname).toBe(airwaySource.href);
    expect(source.hash).toBe("#key-concepts");
    expect(directory.hash).toBe("#records");
  });
  it("returns to the same guided stop after reading a related record", () => {
    location.query = new URLSearchParams({
      mode: "guided",
      tour: "airway",
      structure: "fma-7394",
      topic: "airway-anatomy",
      from: `${airwaySource.href}#key-concepts`,
      view: "text",
    }).toString();
    const [related] = links(
      renderToStaticMarkup(
        <AtlasRelatedRecords
          records={[
            { id: "fma-7396", name: "Left main bronchus", available: true },
          ]}
          lessonSources={lessonSources}
          topics={topicContexts}
        />,
      ),
    );
    location.pathname = related.pathname;
    location.query = related.search;
    const html = renderToStaticMarkup(
      <AtlasRecordActions
        id="fma-7396"
        name="Left main bronchus"
        lessonSources={lessonSources}
        topics={topicContexts}
      />,
    );
    const [guide] = links(html);
    expect(html).toContain("Return to guided study");
    expect(guide.pathname).toBe("/atlas");
    expect(guide.hash).toBe("#atlas-model-workspace");
    expect(Object.fromEntries(guide.searchParams)).toEqual({
      mode: "guided",
      tour: "airway",
      structure: "fma-7394",
      topic: "airway-anatomy",
      from: `${airwaySource.href}#key-concepts`,
      view: "text",
    });
  });
  it("returns to the original model selection through a related record", () => {
    location.query = "structure=fma-7394&view=3d";
    const [related] = links(
      renderToStaticMarkup(
        <AtlasRelatedRecords
          records={[
            { id: "fma-7396", name: "Left main bronchus", available: true },
          ]}
          lessonSources={lessonSources}
          topics={topicContexts}
        />,
      ),
    );
    location.query = related.search;
    const html = renderToStaticMarkup(
      <AtlasRecordActions
        id="fma-7396"
        name="Left main bronchus"
        lessonSources={lessonSources}
        topics={topicContexts}
        placement="return"
      />,
    );
    expect(html).toContain("Return to the 3D model");
    const [back] = links(html);
    expect(back.pathname + back.search + back.hash).toBe(
      "/atlas?structure=fma-7394&view=3d#atlas-model-workspace",
    );
  });
  it.each([
    ["airways", "the airway diagram", "#atlas-model-workspace"],
    ["gas-exchange", "the gas-exchange diagram", "#gas-exchange"],
    ["left-ventricle", "the blood-flow diagram", "#circulation"],
  ])(
    "returns to the %s diagram and opens practice at its controls",
    (atlasFrom, label, hash) => {
      location.query = `atlasFrom=${atlasFrom}&view=text`;
      const props = {
        id: "text-alveolus",
        name: "Pulmonary alveoli",
        hasMesh: false,
        lessonSources,
        topics: topicContexts,
      };
      const html = renderToStaticMarkup(
        <AtlasRecordActions {...props} placement="return" />,
      );
      expect(html).toContain(`Return to ${label}`);
      const [back] = links(html);
      expect(back.hash).toBe(hash);
      expect(back.searchParams.get("atlasFrom")).toBe(atlasFrom);
      expect(back.searchParams.get("view")).toBe("text");
      const study = renderToStaticMarkup(
        <AtlasRecordActions {...props} placement="study" />,
      );
      expect(study).not.toContain("View in 3D");
      const [practice] = links(study);
      expect(practice.pathname + practice.search + practice.hash).toBe(
        "/atlas?mode=practice&view=text#atlas-model-workspace",
      );
    },
  );
  it("puts one contextual return above the record and keeps study actions separate", () => {
    location.query = new URLSearchParams({
      mode: "guided",
      tour: "airway",
      view: "text",
      structure: "fma-7394",
      atlasQuery: "bronchus",
      atlasGroup: "respiratory",
      from: `${airwaySource.href}#key-concepts`,
    }).toString();
    const props = {
      id: "fma-7396",
      name: "Left main bronchus",
      lessonSources,
      topics: topicContexts,
    };
    const introduction = renderToStaticMarkup(
      <AtlasRecordActions {...props} placement="return" />,
    );
    const actions = renderToStaticMarkup(
      <AtlasRecordActions {...props} placement="study" />,
    );
    expect(links(introduction)).toHaveLength(1);
    const [guide] = links(introduction);
    expect(guide.searchParams.get("structure")).toBe("fma-7394");
    expect(guide.hash).toBe("#atlas-model-workspace");
    expect(actions).not.toContain("Return to guided study");
    const [model, practice, lesson, directory] = links(actions);
    expect(model.searchParams.get("structure")).toBe("fma-7396");
    expect(practice.searchParams.get("mode")).toBe("practice");
    expect(lesson.hash).toBe("#key-concepts");
    expect(directory.searchParams.get("atlasQuery")).toBe("bronchus");
    expect(directory.searchParams.get("atlasGroup")).toBe("respiratory");
  });
  it("does not render a return destination for external or unknown sources", () => {
    for (const from of [
      "//evil.test",
      "https://evil.test",
      "/account",
      "/academy/missing/lesson",
    ]) {
      location.query = new URLSearchParams({
        from,
        topic: "unknown",
      }).toString();
      const html = renderToStaticMarkup(
        <AtlasRecordActions
          id="fma-7394"
          name="Trachea"
          lessonSources={lessonSources}
          topics={topicContexts}
        />,
      );
      expect(html).not.toContain("Return to");
      expect(links(html)).toHaveLength(3);
      for (const url of links(html)) {
        expect(url.origin).toBe("https://lunglearn.com");
        expect(url.searchParams.has("from")).toBe(false);
      }
    }
  });
  it("keeps source return access on text records without offering missing 3D geometry", () => {
    location.query = new URLSearchParams({
      topic: "airway-anatomy",
      from: airwaySource.href,
    }).toString();
    const html = renderToStaticMarkup(
      <AtlasRecordActions
        id="text-alveolus"
        name="Alveolus"
        hasMesh={false}
        lessonSources={lessonSources}
        topics={topicContexts}
      />,
    );
    expect(html).not.toContain("in 3D");
    expect(html).toContain(`Return to ${airwaySource.title}`);
    expect(links(html)[0].searchParams.get("mode")).toBe("practice");
  });
  it("carries context into another real anatomy record and preserves unknown plain labels", () => {
    location.query = new URLSearchParams({
      topic: "airway-anatomy",
      from: airwaySource.href,
      view: "text",
    }).toString();
    const html = renderToStaticMarkup(
      <AtlasRelatedRecords
        records={[
          { id: "fma-7396", name: "Left main bronchus", available: true },
          { id: "historical-label", name: "Historical text", available: false },
        ]}
        lessonSources={lessonSources}
        topics={topicContexts}
      />,
    );
    expect(links(html)).toHaveLength(1);
    expect(links(html)[0].pathname).toBe("/atlas/fma-7396");
    expect(links(html)[0].searchParams.get("from")).toBe(airwaySource.href);
    expect(links(html)[0].searchParams.get("topic")).toBe("airway-anatomy");
    expect(html).toContain("Historical text");
  });
  it("keeps the next topic action available in the atlas workspace", () => {
    location.pathname = "/atlas";
    location.query = "topic=airway-anatomy&structure=fma-7394&view=3d";
    const html = renderToStaticMarkup(<TopicTrail topics={topicContexts} />);
    const next = links(html).at(-1)!;
    expect(next.pathname).toBe("/board-prep/questions/q2");
    expect(next.searchParams.get("topic")).toBe("airway-anatomy");
    expect(html).toContain("Step 2 of");
    expect(html).toContain("Next in topic: Airway question");
  });
  it("continues from the structure recall to the next topic activity without a duplicate footer", async () => {
    const page = await AnatomyPage({
      params: Promise.resolve({ id: "fma-7394" }),
    });
    const nextLabel = "Next in topic: Airway question";
    expect(renderToStaticMarkup(page)).not.toContain(nextLabel);

    location.query = "topic=airway-anatomy";
    const html = renderToStaticMarkup(page);
    expect(html).toContain('aria-label="Continue your topic path"');
    expect(html).toContain(
      'href="/board-prep/questions/q2?topic=airway-anatomy"',
    );
    expect(html.indexOf(nextLabel)).toBeGreaterThan(
      html.indexOf("Reveal an answer"),
    );
    expect(html.indexOf(nextLabel)).toBeLessThan(
      html.indexOf('id="related-anatomy"'),
    );
    expect(
      renderToStaticMarkup(<TopicTrail topics={topicContexts} footer />),
    ).toBe("");
  });
  it("takes the end of the airway topic to text practice without looping back to a path step", () => {
    location.pathname = "/atlas/text-alveolus";
    location.query = "topic=airway-anatomy";
    const terminal = renderToStaticMarkup(
      <TopicTrail topics={topicContexts} />,
    );
    const [back, followUp] = links(terminal);
    expect(back.pathname).toBe("/topics/airway-anatomy");
    expect(followUp.pathname).toBe("/atlas");
    expect(Object.fromEntries(followUp.searchParams)).toEqual({
      mode: "practice",
      view: "text",
      topic: "airway-anatomy",
    });
    expect(terminal).toContain("Practice airway anatomy");
    const fallbackTopics = topicContexts.map((topic) => ({
      ...topic,
      followUp: undefined,
    }));
    expect(
      renderToStaticMarkup(<TopicTrail topics={fallbackTopics} />),
    ).toContain("Return to topic");
    location.pathname = followUp.pathname;
    location.query = followUp.search;
    const practice = renderToStaticMarkup(
      <TopicTrail topics={topicContexts} footer />,
    );
    expect(practice).toContain("Follow-up activity");
    expect(links(practice).map(({ pathname }) => pathname)).toEqual([
      "/topics/airway-anatomy",
    ]);
  });
  it("defers shared topic trails until the browser can render the current route", () => {
    location.query = new URLSearchParams({
      topic: "airway-anatomy",
      from: airwaySource.href,
    }).toString();
    expect(
      renderToStaticMarkup(
        <>
          <HydratedTopicTrail topics={topicContexts} />
          <HydratedTopicTrail topics={topicContexts} footer />
        </>,
      ),
    ).toBe("");
  });
  it("shows the named next topic activity beside lesson completion without a duplicate footer", () => {
    location.pathname = "/academy/cardiopulmonary/airway-nose-to-alveolus";
    location.query = "topic=airway-anatomy";
    const heading = renderToStaticMarkup(<TopicTrail topics={topicContexts} />);
    expect(heading).toContain("Step 1 of");
    expect(heading).not.toContain("Next in topic");
    const html = renderToStaticMarkup(
      <TopicTrail topics={topicContexts} inLesson />,
    );
    expect(html).toContain("Next in topic: Trachea");
    expect(links(html).at(-1)?.pathname).toBe("/atlas/fma-7394");
    expect(
      renderToStaticMarkup(<TopicTrail topics={topicContexts} footer />),
    ).toBe("");
    location.query = "";
    expect(
      renderToStaticMarkup(<TopicTrail topics={topicContexts} inLesson />),
    ).toBe("");
  });
  it("identifies a lesson detour without inventing an atlas step in another topic", () => {
    const source = lessonSources.find((lesson) =>
      lesson.href.endsWith("/arterial-blood-gas-framework"),
    )!;
    location.pathname = "/atlas";
    location.query = new URLSearchParams({
      topic: "blood-gases",
      from: source.href,
    }).toString();
    const html = renderToStaticMarkup(<TopicTrail topics={topicContexts} />);
    expect(html).toContain("Anatomy linked from");
    expect(html).not.toContain("Step 1 of");
    expect(links(html).at(-1)?.pathname).toBe("/practice/abg");
    location.pathname = "/account";
    expect(renderToStaticMarkup(<TopicTrail topics={topicContexts} />)).toBe(
      "",
    );
  });
});
