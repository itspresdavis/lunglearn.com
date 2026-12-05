import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runInNewContext } from "node:vm";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  isNavigationPath,
  manageMobileNavigation,
  primaryNavigation,
  siteNavigationLocation,
} from "@/lib/site-navigation";
import { initializeSiteTheme } from "@/lib/site-theme";

const route = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));
beforeEach(() => {
  route.pathname = "/";
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("site orientation", () => {
  it("matches route boundaries without treating similarly named URLs as children", () => {
    expect(isNavigationPath("/practice/abg", "/practice")).toBe(true);
    expect(isNavigationPath("/practice-old", "/practice")).toBe(false);
    expect(isNavigationPath("/patients", "/")).toBe(false);
  });
  it.each([
    ["/practice/abg", "ABG laboratory", "/practice"],
    ["/practice/ventilation", "Ventilation laboratory", "/practice"],
    ["/board-prep/exam", "Question practice", "/practice"],
    ["/board-prep/questions/q2", "Practice question", "/practice"],
    ["/simulations/abg-ward-round", "Case simulation", "/practice"],
    ["/atlas/fma-7394", "Anatomy record", "/atlas"],
    ["/diseases/copd", "Disease reference", "/reference"],
    ["/pharmacology/albuterol", "Medication reference", "/reference"],
    ["/academy/cardiopulmonary", "Course", "/academy"],
    ["/academy/cardiopulmonary/airways", "Lesson", "/academy"],
  ])("labels %s with its real learning section", (pathname, title, href) => {
    const location = siteNavigationLocation(pathname);
    expect(location.title).toBe(title);
    expect(location.primaryHref).toBe(href);
    expect(location.section?.href).toBe(href);
  });
  it("does not label unrelated or patient routes as personal learning or a clinical section", () => {
    expect(siteNavigationLocation("/legal/privacy").title).toBe("Privacy");
    expect(siteNavigationLocation("/patients/asthma")).toMatchObject({
      title: "Patient guide",
      primaryHref: undefined,
    });
    expect(siteNavigationLocation("/missing-resource")).toMatchObject({
      title: "Lung Learn",
      primaryHref: undefined,
    });
  });
  it.each([
    ["/educators/resources", "Teaching outlines", "/educators"],
    [
      "/educators/resources/cardiopulmonary/airway-nose-to-alveolus",
      "Teaching outline",
      "/educators/resources",
    ],
  ])("provides the real breadcrumb for %s", (pathname, title, href) => {
    expect(siteNavigationLocation(pathname)).toMatchObject({
      title,
      section: { href },
      primaryHref: undefined,
    });
  });
  it("offers a real parent breadcrumb for a laboratory and one active primary section", () => {
    route.pathname = "/practice/abg";
    const html = renderToStaticMarkup(<SiteHeader />);
    const primary = html.match(
      /<nav aria-label="Primary"[^>]*>(.*?)<\/nav>/s,
    )![1];
    const breadcrumb = html.match(
      /<nav class="toolbar-location" aria-label="Breadcrumb">(.*?)<\/nav>/s,
    )![1];
    expect(primary.match(/aria-current=/g)).toHaveLength(1);
    const active = primary.match(/<a[^>]*aria-current="location"[^>]*>/)![0];
    expect(active).toContain('href="/practice"');
    expect(breadcrumb).toContain('href="/practice">Practice</a>');
    expect(breadcrumb).toContain('aria-current="page">ABG laboratory');
  });
  it("keeps the direct learning destinations and a single labelled GET search", () => {
    const html = renderToStaticMarkup(<SiteHeader />);
    const primary = html.match(
      /<nav aria-label="Primary"[^>]*>(.*?)<\/nav>/s,
    )![1];
    expect(
      [...primary.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
    ).toEqual(primaryNavigation.map((item) => item.href));
    expect(primaryNavigation).toHaveLength(8);
    expect(html.match(/role="search"/g)).toHaveLength(1);
    expect(html).toContain('action="/search" method="get"');
    expect(html).toContain('for="site-search">Search Lung Learn</label>');
    expect(html).toContain('aria-controls="site-navigation"');
    expect(html).toContain('aria-controls="site-search-form"');
    expect(primary).toContain('href="/practice/abg/quick"');
    expect(html).not.toContain('href="/sign-up"');
  });
  it("puts the theme control and direct learning links in the header", () => {
    const html = renderToStaticMarkup(<SiteHeader />);
    const header = html.match(
      /<header class="app-toolbar">(.*?)<\/header>/s,
    )![1];
    expect(header).toContain('class="toolbar-theme" aria-pressed="false"');
    expect(header).toContain('aria-label="Dark mode"');
    expect(header).toContain('aria-label="Open navigation menu"');
    expect(header).toContain('<span class="mobile-toggle-label">Menu</span>');
    expect(header).toContain('href="/academy">Courses</a>');
    expect(header).toContain('href="/learn">My learning</a>');
  });
  it("marks the direct ABG drill as the only active drawer item", () => {
    route.pathname = "/practice/abg/quick";
    const html = renderToStaticMarkup(<SiteHeader />);
    const primary = html.match(
      /<nav aria-label="Primary"[^>]*>(.*?)<\/nav>/s,
    )![1];
    expect(primary.match(/aria-current=/g)).toHaveLength(1);
    const active = primary.match(/<a[^>]*aria-current="page"[^>]*>/)![0];
    expect(active).toContain('href="/practice/abg/quick"');
    expect(siteNavigationLocation(route.pathname).title).toBe("ABG practice");
  });
  it("provides a direct CEU Finder link and marks it as the current page", () => {
    route.pathname = "/professionals/ce-finder";
    const html = renderToStaticMarkup(<SiteHeader />);
    const primary = html.match(
      /<nav aria-label="Primary"[^>]*>(.*?)<\/nav>/s,
    )![1];
    const active = primary.match(/<a[^>]*aria-current="page"[^>]*>/)![0];
    expect(active).toContain('href="/professionals/ce-finder"');
    expect(primary).toContain("CEU Finder");
    expect(siteNavigationLocation(route.pathname).primaryHref).toBe(
      "/professionals/ce-finder",
    );
  });
  it("keeps audience entry points visible and marks the current audience", () => {
    route.pathname = "/patients/asthma";
    const html = renderToStaticMarkup(<SiteHeader />);
    const audience = html.match(
      /<nav aria-label="Browse by audience">(.*?)<\/nav>/s,
    )![1];
    expect(audience).toContain('href="/patients"');
    expect(audience).toContain('aria-current="location"');
    expect(audience).toContain('href="/students"');
    expect(audience).toContain('href="/professionals"');
    expect(html.indexOf('aria-label="Browse by audience"')).toBeLessThan(
      html.indexOf('aria-label="More resources"'),
    );
    expect(html).toContain('class="mobile-nav-search"');
    expect(html).toContain('href="/search"');
  });
  it("prioritizes search, the guide and saved learning in the drawer and keeps a footer search link", () => {
    route.pathname = "/learn";
    const html = renderToStaticMarkup(<SiteHeader />);
    const startingLinks = html.match(
      /<nav [^>]*aria-label="Find and continue learning"[^>]*>(.*?)<\/nav>/s,
    )![1];
    expect(
      [...startingLinks.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
    ).toEqual(["/search", "/resources", "/learn"]);
    expect(startingLinks).toMatch(
      /<a[^>]*aria-current="page"[^>]*href="\/learn"/,
    );
    expect(html.indexOf("Find and continue learning")).toBeLessThan(
      html.indexOf('aria-label="Browse by audience"'),
    );
    expect(html.indexOf('aria-label="Browse by audience"')).toBeLessThan(
      html.indexOf('aria-label="Primary"'),
    );
    expect(renderToStaticMarkup(<SiteFooter />)).toContain(
      'href="/search">Search Lung Learn</a>',
    );
  });
});

describe("theme before page paint", () => {
  it.each([
    [null, true, "dark"],
    ["light", true, "light"],
    ["dark", false, "dark"],
    ["unknown", false, "light"],
    [undefined, true, "dark"],
  ])(
    "resolves a saved value of %s with a dark device setting of %s",
    (saved, dark, expected) => {
      const dataset: { theme?: string } = {};
      runInNewContext(initializeSiteTheme, {
        localStorage: {
          getItem: () => {
            if (saved === undefined) throw new Error("Storage unavailable");
            return saved;
          },
        },
        document: { documentElement: { dataset } },
        window: { matchMedia: () => ({ matches: dark }) },
      });
      expect(dataset.theme).toBe(expected);
    },
  );
});

function drawer(hasExactPage = false) {
  let active: unknown = null;
  const handlers = new Map<string, (event: KeyboardEvent) => void>();
  const frames = new Map<number, FrameRequestCallback>();
  const doc = {
    body: { style: { overflow: "clip" } },
    get activeElement() {
      return active;
    },
    addEventListener: (name: string, handler: (event: KeyboardEvent) => void) =>
      handlers.set(name, handler),
    removeEventListener: (name: string) => handlers.delete(name),
  };
  function element(visible = true, inert = false) {
    const item = {
      inert,
      focus: vi.fn(() => {
        active = item;
      }),
      getClientRects: () => (visible ? [{}] : []),
    };
    return item;
  }
  const first = element();
  const current = element();
  const exact = element();
  const hidden = element(false);
  const last = element();
  const trigger = element();
  const background = [element(true, true), element()];
  const focusable = [
    first,
    current,
    ...(hasExactPage ? [exact] : []),
    hidden,
    last,
  ];
  const panel = {
    querySelector: (selector: string) => {
      if (selector.includes('"page"')) return hasExactPage ? exact : null;
      if (selector.includes('"location"')) return current;
      return first;
    },
    querySelectorAll: () => focusable,
    contains: (value: unknown) => focusable.includes(value as typeof first),
  };
  vi.stubGlobal("document", doc);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.set(1, callback);
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  function key(key: string, shiftKey = false) {
    const event = { key, shiftKey, preventDefault: vi.fn() };
    handlers.get("keydown")?.(event as unknown as KeyboardEvent);
    return event;
  }
  return {
    first,
    current,
    exact,
    hidden,
    last,
    trigger,
    background,
    doc,
    handlers,
    frames,
    key,
    open(restoreFocus = () => true, dismiss = vi.fn()) {
      return {
        dismiss,
        cleanup: manageMobileNavigation({
          panel: panel as unknown as HTMLElement,
          trigger: trigger as unknown as HTMLElement,
          background: background as unknown as HTMLElement[],
          restoreFocus,
          dismiss,
        }),
      };
    },
  };
}

describe("mobile navigation focus and cleanup", () => {
  it("opens on the current destination and temporarily isolates the background", () => {
    const state = drawer();
    state.open();
    expect(state.doc.body.style.overflow).toBe("hidden");
    expect(state.background.every((item) => item.inert)).toBe(true);
    state.frames.get(1)?.(0);
    expect(state.current.focus).toHaveBeenCalledOnce();
  });
  it("focuses the exact current page ahead of an earlier active audience", () => {
    const state = drawer(true);
    state.open();
    state.frames.get(1)?.(0);
    expect(state.exact.focus).toHaveBeenCalledOnce();
    expect(state.current.focus).not.toHaveBeenCalled();
  });
  it("wraps Tab and Shift+Tab and recovers focus that moves outside the drawer", () => {
    const state = drawer();
    state.open();
    state.last.focus();
    expect(state.key("Tab").preventDefault).toHaveBeenCalledOnce();
    expect(state.doc.activeElement).toBe(state.first);
    expect(state.key("Tab", true).preventDefault).toHaveBeenCalledOnce();
    expect(state.doc.activeElement).toBe(state.last);
    state.trigger.focus();
    state.key("Tab");
    expect(state.doc.activeElement).toBe(state.first);
    state.current.focus();
    expect(state.key("Tab").preventDefault).not.toHaveBeenCalled();
    expect(state.hidden.focus).not.toHaveBeenCalled();
  });
  it("dismisses with Escape and restores the existing scroll and inert state", () => {
    const state = drawer();
    const { cleanup, dismiss } = state.open();
    expect(state.key("Escape").preventDefault).toHaveBeenCalledOnce();
    expect(dismiss).toHaveBeenCalledOnce();
    cleanup();
    expect(state.background.map((item) => item.inert)).toEqual([true, false]);
    expect(state.doc.body.style.overflow).toBe("clip");
    expect(state.trigger.focus).toHaveBeenCalledOnce();
    expect(state.frames.size).toBe(0);
    expect(state.handlers.size).toBe(0);
  });
  it("does not steal focus from a chosen destination during route navigation", () => {
    const state = drawer();
    const { cleanup } = state.open(() => false);
    cleanup();
    expect(state.trigger.focus).not.toHaveBeenCalled();
  });
});
