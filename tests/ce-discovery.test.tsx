import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ProfessionalsPage from "@/app/professionals/page";
import { queryCatalog } from "@/lib/catalog";
import { siteNavigationLocation } from "@/lib/site-navigation";

describe("continuing education discovery", () => {
  it("offers the free directory from professional resources and search", () => {
    const html = renderToStaticMarkup(<ProfessionalsPage />);
    expect(html).toContain('href="/professionals/ce-finder"');
    for (const query of ["CEU", "CRCE", "continuing education"]) {
      expect(
        queryCatalog(query).some(
          (result) => result.href === "/professionals/ce-finder",
        ),
      ).toBe(true);
    }
    expect(siteNavigationLocation("/professionals/ce-finder").title).toBe(
      "Continuing education finder",
    );
  });
});

import CeFinderPage, { metadata } from "@/app/professionals/ce-finder/page";

describe("public CE finder", () => {
  it("renders provider sources and eligibility guidance without requiring an account", () => {
    const html = renderToStaticMarkup(<CeFinderPage />);
    expect(html).toContain("Hamilton Medical e-Academy");
    expect(html).toContain("Passy-Muir recorded education");
    expect(html).toContain("Free for members");
    expect(html).toContain("Limited free offer");
    expect(html).toContain("not updated in real time");
    expect(html).toContain("state board and credential requirements");
    expect(html).toContain("does not award credit");
    expect(html).toContain(
      'aria-label="View Hamilton Medical e-Academy provider details"',
    );
    expect(html).not.toContain('href="/sign-in');
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });
});
