import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  searchDocuments,
  suggestSearchQuery,
  type SearchDocument,
} from "@/lib/search";
import {
  indexablePaths,
  queryCatalog,
  suggestCatalogQuery,
} from "@/lib/catalog";
import SearchPage from "@/app/search/page";
import { LibrarySearchForm } from "@/components/library-search-form";

function document(id: string, title: string, text = ""): SearchDocument {
  return { id, title, text, href: `/${id}`, type: "Lesson", access: "free" };
}

describe("learning search", () => {
  it("finds expanded abbreviations while requiring the other query words", () => {
    const docs = [
      document("gas", "Arterial blood gas interpretation", "compensation"),
      document("other", "Arterial blood gas", "oxygen"),
      document("unrelated", "Compensation", "a different subject"),
    ];
    expect(
      searchDocuments(docs, "ABG compensation").map((hit) => hit.id),
    ).toEqual(["gas"]);
  });
  it("matches subscript notation and familiar airway terminology", () => {
    const docs = [
      document("co2", "Carbon dioxide"),
      document("bronchus", "Right main bronchus"),
    ];
    expect(searchDocuments(docs, "CO₂")[0]?.id).toBe("co2");
    expect(searchDocuments(docs, "right mainstem")[0]?.id).toBe("bronchus");
  });
  it("ranks exact titles first without rewarding repeated query words", () => {
    const docs = [
      document("long", "Oxygen transport and oxygen delivery"),
      document("exact", "Oxygen"),
    ];
    expect(searchDocuments(docs, "oxygen")[0]?.id).toBe("exact");
    expect(searchDocuments(docs, "oxygen oxygen").map((hit) => hit.id)).toEqual(
      ["exact", "long"],
    );
  });
  it("ranks a title that starts with the query before an equally strong mention inside a title", () => {
    const docs = [
      document("case", "A fictional oxygen case"),
      document("lesson", "Oxygen content and delivery"),
    ];
    expect(searchDocuments(docs, "oxygen").map(({ id }) => id)).toEqual([
      "lesson",
      "case",
    ]);
  });
  it("marks truncated excerpts even when only a title matches", () => {
    const hit = searchDocuments(
      [document("a", "Trachea", "A long explanation. ".repeat(20))],
      "trachea",
    )[0];
    expect(hit.excerpt.endsWith("…")).toBe(true);
    expect(hit.excerpt.length).toBeLessThanOrEqual(161);
  });
  it("shows link labels rather than Markdown destinations in excerpts", () => {
    const hit = searchDocuments(
      [
        document(
          "gas",
          "ABG practice",
          "Try the [ABG reasoning lab](/practice/abg) or [source](https://example.org/clinical-guide).",
        ),
      ],
      "ABG",
    )[0];
    expect(hit.excerpt).toBe("Try the ABG reasoning lab or source.");
    expect(hit.excerpt).not.toContain("/practice/abg");
    expect(hit.excerpt).not.toContain("example.org");
  });
  it("returns nothing for empty or punctuation-only queries and honors limits", () => {
    const docs = [document("a", "Oxygen"), document("b", "Oxygen delivery")];
    expect(searchDocuments(docs, "   -- ")).toEqual([]);
    expect(searchDocuments(docs, "oxygen", 1)).toHaveLength(1);
  });
  it("finds actual authored blood-gas resources for ABG", () => {
    expect(queryCatalog("ABG").some((hit) => hit.type === "Lesson")).toBe(true);
    expect(
      queryCatalog("ABG").some(
        (hit) => hit.href === "/simulations/abg-ward-round",
      ),
    ).toBe(true);
    const lesson = queryCatalog("ABG").find(
      (hit) =>
        hit.href ===
        "/academy/gases-and-ventilation/arterial-blood-gas-framework",
    );
    expect(lesson?.excerpt).toContain("Open the ABG reasoning laboratory");
    expect(lesson?.excerpt).not.toContain("](/practice/abg)");
  });
  it.each(["ABGs", "blood gasses", "what are arterial blood gases"])(
    "finds the existing quick practice for %s",
    (query) => {
      expect(
        queryCatalog(query).some((hit) => hit.href === "/practice/abg/quick"),
      ).toBe(true);
    },
  );
  it("handles plural shorthand and question wording using real learning routes", () => {
    expect(
      queryCatalog("PFTs").some(
        (hit) => hit.href === "/patients/breathing-tests",
      ),
    ).toBe(true);
    expect(
      queryCatalog("what is PEEP").some(
        (hit) => hit.href === "/practice/ventilation",
      ),
    ).toBe(true);
    expect(
      queryCatalog("ventilators").some(
        (hit) => hit.href === "/topics/mechanical-ventilation",
      ),
    ).toBe(true);
  });

  it.each([
    ["teaching outlines", "/educators/resources"],
    ["printable teaching outline", "/educators/resources"],
    ["educator resources", "/educators/resources"],
    ["patient guides", "/patients"],
    ["patient education", "/patients"],
    ["asthma", "/patients/asthma"],
  ])("ranks the existing starting point for %s first", (query, href) => {
    expect(queryCatalog(query)[0]?.href).toBe(href);
  });

  it.each([
    ["airway teaching outline", "cardiopulmonary/airway-nose-to-alveolus"],
    ["airway anatomy teaching", "cardiopulmonary/airway-nose-to-alveolus"],
    ["airway handout", "cardiopulmonary/airway-nose-to-alveolus"],
    [
      "blood gas teaching outline",
      "gases-and-ventilation/arterial-blood-gas-framework",
    ],
  ])("ranks the exact outline for %s", (query, path) => {
    const href = `/educators/resources/${path}`;
    expect(queryCatalog(query)[0]).toMatchObject({
      href,
      type: "Teaching outline",
      publicationHref: `/academy/${path}`,
    });
    expect(indexablePaths()).not.toContain(href);
  });

  it.each(["daily practice", "question of the day"])(
    "opens the real daily activity for %s",
    (query) => {
      expect(queryCatalog(query)[0]).toMatchObject({
        href: "/practice/daily",
        title: "Daily practice",
        type: "Practice",
      });
    },
  );

  it.each([
    ["CPAP", "/patients/sleep-apnea"],
    ["lung rehab", "/patients/pulmonary-rehabilitation"],
    ["O₂ tank", "/patients/home-oxygen"],
    ["PE", "/patients/pulmonary-embolism"],
  ])("finds the same guide for %s from the whole library", (query, href) => {
    expect(queryCatalog(query)).toContainEqual(
      expect.objectContaining({ href, type: "Patient guide" }),
    );
  });

  it.each([
    ["ashtma", "asthma"],
    ["albuteral", "albuterol"],
    ["pulmonery embolism", "pulmonary embolism"],
    ["chonic bronchitis", "chronic bronchitis"],
  ])("offers a single useful spelling for %s", (query, corrected) => {
    expect(queryCatalog(query)).toEqual([]);
    expect(suggestCatalogQuery(query)).toBe(corrected);
    expect(queryCatalog(corrected).length).toBeGreaterThan(0);
  });

  it("skips ambiguous corrections, recognized words and short inputs", () => {
    const docs = [document("stack", "Stack"), document("slack", "Slack")];
    expect(suggestSearchQuery(docs, "sback")).toBeUndefined();
    expect(suggestSearchQuery(docs, "stack")).toBeUndefined();
    expect(suggestSearchQuery(docs, "sak")).toBeUndefined();
  });
});

describe("search discovery", () => {
  it("gives a contextual search field its own matching label and keeps existing defaults", () => {
    const html = renderToStaticMarkup(
      <LibrarySearchForm
        id="home-library-query"
        ariaLabel="Search topics, lessons, and guides"
        placeholder="Try asthma or ABG"
      />,
    );
    expect(html).toContain('for="home-library-query"');
    expect(html).toContain('id="home-library-query"');
    expect(html).toContain("Search topics, lessons, and guides");
    expect(html).toContain('placeholder="Try asthma or ABG"');
    expect(html).toContain('action="/search"');

    const defaults = renderToStaticMarkup(<LibrarySearchForm query="oxygen" />);
    expect(defaults).toContain('for="library-query"');
    expect(defaults).toContain('id="library-query"');
    expect(defaults).toContain('name="q" value="oxygen"');
    expect(defaults).toContain("Search topic");
  });

  it("shows the source lesson's review notice on a teaching outline result", async () => {
    const html = renderToStaticMarkup(
      await SearchPage({
        searchParams: Promise.resolve({ q: "airway teaching outline" }),
      }),
    );
    expect(html).toContain("Teaching outline");
    expect(html).toContain("Draft or review required");
    expect(html).toContain(
      'href="/educators/resources/cardiopulmonary/airway-nose-to-alveolus"',
    );
  });

  it("filters the complete result set before limiting and preserves the query in the form", async () => {
    const all = queryCatalog("oxygen", Infinity);
    const expected = all.filter((hit) => hit.type === "Lesson");
    expect(expected.length).toBeGreaterThan(0);
    const html = renderToStaticMarkup(
      await SearchPage({
        searchParams: Promise.resolve({ q: "oxygen", type: "Lesson" }),
      }),
    );
    for (const lesson of expected.slice(0, 24))
      expect(html).toContain(`href="${lesson.href}"`);
    for (const other of all.filter((hit) => hit.type !== "Lesson"))
      expect(html).not.toContain(`href="${other.href}"`);
    expect(html).toContain('name="q" value="oxygen"');
    expect(html).toContain('id="search-result-type" name="type"');
    expect(html).toContain('value="Lesson" selected=""');
    expect(html).toContain('href="/search?q=oxygen"');
    expect(html).toContain("Draft or review required");
  });
  it("labels a single result accurately", async () => {
    const html = renderToStaticMarkup(
      await SearchPage({
        searchParams: Promise.resolve({ q: "ABG", type: "Simulation" }),
      }),
    );
    expect(html).toContain("1 result for");
    expect(html).not.toContain("1 results for");
  });
  it("provides useful recovery for empty searches and unmatched topics", async () => {
    for (const q of ["", "zzzznoresults"]) {
      const html = renderToStaticMarkup(
        await SearchPage({ searchParams: Promise.resolve({ q }) }),
      );
      expect(html).toContain('href="/academy"');
      expect(html).toContain('href="/resources"');
      expect(html).toContain('href="/search?q=ABG"');
    }
  });
  it("makes a possible spelling correction a deliberate native link", async () => {
    const html = renderToStaticMarkup(
      await SearchPage({ searchParams: Promise.resolve({ q: "ashtma" }) }),
    );
    expect(html).toContain('name="q" value="ashtma"');
    expect(html).toContain('href="/search?q=asthma">asthma</a>');
    expect(html).not.toContain('href="/search?q=Asthma"');
    expect(html).toContain("Try searching for");
  });

  it("names the selected anatomy models and links to the workspace", async () => {
    const html = renderToStaticMarkup(
      await SearchPage({
        searchParams: Promise.resolve({ q: "main bronchus", type: "Anatomy" }),
      }),
    );
    expect(html).toContain(
      'aria-label="Open in 3D atlas for Left main bronchus"',
    );
    expect(html).toContain(
      'aria-label="Open in 3D atlas for Right main bronchus"',
    );
    expect(html).toContain(
      "/atlas?structure=fma-7396&amp;view=3d#atlas-model-workspace",
    );
    expect(html).toContain('href="/atlas/fma-7396"');
  });
});
