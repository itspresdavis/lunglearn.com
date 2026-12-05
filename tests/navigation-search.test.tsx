import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { searchDocuments, type SearchDocument } from "@/lib/search";
import { queryCatalog } from "@/lib/catalog";
import SearchPage from "@/app/search/page";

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
    expect(queryCatalog("teaching outlines")[0]?.href).toBe(
      "/educators/resources",
    );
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
});

describe("search discovery", () => {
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
});
