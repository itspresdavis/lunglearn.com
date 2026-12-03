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
      "CEU Finder",
    );
  });

  it("keeps the professional directory's resources and separates discovery from account records", () => {
    const html = renderToStaticMarkup(<ProfessionalsPage />);
    for (const href of [
      "/reference/ventilator-modes",
      "/reference/waveforms",
      "/reference/oxygen-devices",
      "/reference/reference-intervals",
      "/pharmacology",
      "/calculators/predicted-body-weight",
      "/calculators/minute-ventilation",
      "/calculators/oxygen-content",
      "/calculators/static-compliance",
      "/calculators/acid-base",
      "/calculators",
      "/topics",
      "/simulations",
      "/atlas",
      "/patients",
      "/educators",
      "/editorial",
      "/resources",
      "/professionals/ce-finder",
      "/professionals/organizer",
      "https://www.aarc.org/resource/clinical-practice-guidelines/",
      "https://www.nhlbi.nih.gov/health/lungs",
      "https://medlineplus.gov/lungdiseases.html",
    ]) {
      expect(html, href).toContain(`href="${href}"`);
    }
    for (const section of [
      "references",
      "calculations",
      "teaching",
      "continuing-education",
    ]) {
      expect(html).toContain(`href="#${section}"`);
      expect(html).toContain(`id="${section}"`);
    }
    expect(html).toContain('action="/search"');
    expect(html).toContain('name="q"');
    expect(html).toContain("Clinical review pending.");
    expect(html).toContain("eligibility conditions");
    expect(html).toContain("saving depends on availability");
    expect(html).toContain(
      "does not award accredited continuing education credit",
    );
    expect(html).not.toContain('href="/sign-in');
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
      'aria-label="View course details for HYPERACT: Hypercapnia, A Randomized Controlled Trial"',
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
      'aria-label="View provider details for Hamilton Medical e-Academy"',
    );
    expect(html).not.toContain('href="/sign-in');
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });
});
