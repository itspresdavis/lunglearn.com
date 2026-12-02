import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { paginateSearch, searchHref } from "@/lib/search-page";
import { queryCatalog } from "@/lib/catalog";
import SearchPage from "@/app/search/page";
import {
  GuestLearningDesk,
  GuestLearningProvider,
} from "@/components/learning/guest-learning";

describe("complete, addressable library search", () => {
  const inventory = Array.from(
    { length: 53 },
    (_, index) => `resource-${index}`,
  );
  it("makes every ranked result reachable once without changing its order", () => {
    const pages = ["1", "2", "3"].map((page) =>
      paginateSearch(inventory, page),
    );
    expect(pages.flatMap((page) => page.items)).toEqual(inventory);
    expect(pages[1]).toMatchObject({ page: 2, pages: 3, start: 25, end: 48 });
    expect(pages[2].items).toHaveLength(5);
    expect(new Set(pages.flatMap((page) => page.items)).size).toBe(53);
  });
  it.each([undefined, "0", "-1", "1.5", "garbage", ["2"], "1000000"])(
    "handles an invalid page %s safely",
    (value) => {
      expect(paginateSearch(inventory, value).page).toBe(1);
    },
  );
  it("clamps stale high pages and handles an empty result set", () => {
    expect(paginateSearch(inventory, "99999").page).toBe(3);
    expect(paginateSearch([], "2")).toMatchObject({
      page: 1,
      pages: 1,
      start: 0,
      end: 0,
      items: [],
    });
  });
  it("preserves query and resource type without interpreting embedded URL syntax", () => {
    const href = searchHref(
      "oxygen & flow? next=https://example.com",
      "Patient guide",
      2,
    );
    const url = new URL(href, "https://lunglearn.com");
    expect(url.pathname).toBe("/search");
    expect(url.searchParams.get("q")).toBe(
      "oxygen & flow? next=https://example.com",
    );
    expect(url.searchParams.get("type")).toBe("Patient guide");
    expect(url.searchParams.get("page")).toBe("2");
    expect(searchHref("oxygen", "Lesson")).not.toContain("page=");
  });
  it("renders the next ranked real resources with usable Previous and Next links", async () => {
    const all = queryCatalog("respiratory", Infinity);
    expect(all.length).toBeGreaterThan(24);
    const html = renderToStaticMarkup(
      await SearchPage({
        searchParams: Promise.resolve({ q: "respiratory", page: "2" }),
      }),
    );
    expect(html).toContain(`href="${all[24].href}"`);
    expect(html).toContain('rel="prev"');
    expect(html).toContain('href="/search?q=respiratory#search-results"');
    expect(html).toContain('id="search-results" role="status" tabindex="-1"');
    expect(html).toContain('aria-label="Search result pages"');
    expect(html).toContain("Showing 25–");
    expect(html).not.toContain("Showing the best 24");
  });
  it("honors the explicit 3D action even when a visitor has saved lightweight mode", async () => {
    const html = renderToStaticMarkup(
      await SearchPage({ searchParams: Promise.resolve({ q: "trachea" }) }),
    );
    const modelLinks = [
      ...html.matchAll(/href="([^\"]+)"[^>]*>Open in 3D atlas/g),
    ];
    expect(modelLinks.length).toBeGreaterThan(0);
    expect(html).toContain('aria-label="Open in 3D atlas: Trachea"');
    for (const match of modelLinks) {
      const url = new URL(
        match[1].replaceAll("&amp;", "&"),
        "https://lunglearn.com",
      );
      expect(url.pathname).toBe("/atlas");
      expect(url.searchParams.get("view")).toBe("3d");
      expect(url.searchParams.get("structure")).toBeTruthy();
    }
  });
});

describe("first-visit homepage storage controls", () => {
  it("keeps optional saving available without an empty dashboard or made-up progress", () => {
    const html = renderToStaticMarkup(
      <GuestLearningProvider>
        <GuestLearningDesk compact lessons={[]} />
      </GuestLearningProvider>,
    );
    expect(html).toContain("<details");
    expect(html).toContain("Save your place in this browser");
    expect(html).toContain("Nothing is uploaded.");
    expect(html).not.toContain("<h2");
    expect(html).not.toContain("Open a lesson to add a real starting point");
  });
});
