import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ProfessionalsPage from "@/app/professionals/page";
import { queryCatalog } from "@/lib/catalog";
import { siteNavigationLocation } from "@/lib/site-navigation";
import { professionalOrganizerAvailable } from "@/server/professional-availability";

vi.mock("@/server/professional-availability", () => ({
  professionalOrganizerAvailable: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(professionalOrganizerAvailable).mockReturnValue(false);
});

describe("continuing education discovery", () => {
  it("offers the free directory from professional resources and search", () => {
    const html = renderToStaticMarkup(<ProfessionalsPage />);
    expect(html).toContain('href="/professionals/ce-finder"');
    const quickAccess = html.indexOf('aria-label="Professional shortcuts"');
    expect(quickAccess).toBeGreaterThan(-1);
    expect(quickAccess).toBeLessThan(html.indexOf('action="/search"'));
    expect(html.indexOf('href="/reference/oxygen-devices"')).toBeLessThan(
      html.indexOf("Clinical reference"),
    );
    expect(html).toContain('href="/practice/abg/quick"');
    expect(html).not.toContain('href="/professionals/organizer"');
    for (const query of ["CEU", "CRCE", "continuing education"]) {
      expect(
        queryCatalog(query).some(
          (result) => result.href === "/professionals/ce-finder",
        ),
      ).toBe(true);
    }
    expect(siteNavigationLocation("/professionals/ce-finder").title).toBe(
      "CEU Finder",
    );
  });
  it("shows personal CE records when the organizer can save", () => {
    vi.mocked(professionalOrganizerAvailable).mockReturnValue(true);
    expect(renderToStaticMarkup(<ProfessionalsPage />)).toContain(
      'href="/professionals/organizer"',
    );
    expect(renderToStaticMarkup(<CeFinderPage />)).toContain(
      'href="/professionals/organizer"',
    );
  });
});

import CeFinderPage, { metadata } from "@/app/professionals/ce-finder/page";

describe("public CE finder", () => {
  it("renders provider sources and eligibility guidance without requiring an account", () => {
    const html = renderToStaticMarkup(<CeFinderPage />);
    expect(html).toContain("Hamilton Medical e-Academy");
    expect(html).toContain("Passy-Muir recorded education");
    expect(html).toContain("Free and paid options");
    expect(html).toContain("Paid options");
    expect(html).toContain("Individual courses");
    expect(html).toContain("Provider catalogs");
    expect(html).toContain('for="ce-finder-cost"');
    expect(html).toContain('for="ce-finder-format"');
    expect(html).toContain("Any cost");
    expect(html).toContain("Any format");
    expect(html).toContain("In person");
    expect(html).toContain(
      "HYPERACT: Hypercapnia, A Randomized Controlled Trial",
    );
    expect(html).toContain("eligibility conditions");
    expect(html).toContain(
      'href="https://academy.vapotherm.com/p/hyperact-a-randomized-controlled-trial"',
    );
    expect(html).toContain(
      'aria-label="View HYPERACT: Hypercapnia, A Randomized Controlled Trial course details"',
    );
    expect(html).toContain("not cover every course");
    expect(html).toContain("not updated in");
    expect(html).toContain('href="https://courses.cebroker.com/search"');
    expect(html).toContain("participating boards");
    expect(html).toContain("CEU Finder");
    for (const value of ["all", "free", "paid", "online"]) {
      expect(html).toContain(`value="${value}"`);
    }
    expect(html).toContain(
      "terms to Google. Do not include personal health information.",
    );
    expect(html).toContain("state board and credential requirements");
    expect(html).toContain("does not award credit");
    expect(html).toContain(
      'aria-label="View Hamilton Medical e-Academy provider details"',
    );
    expect(html).not.toContain('href="/sign-in');
    expect(html).not.toContain('href="/professionals/organizer"');
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });
});
