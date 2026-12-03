import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  audienceNavigation,
  isNavigationPath,
  manageMobileNavigation,
  primaryNavigation,
  siteNavigationLocation,
} from "@/lib/site-navigation";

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
      section: { href: "/patients", label: "Patients & families" },
    });
    expect(siteNavigationLocation("/educators/resources")).toMatchObject({
      title: "Printable teaching resources",
      primaryHref: undefined,
      section: { href: "/educators", label: "Educators" },
    });
    expect(siteNavigationLocation("/missing-resource")).toMatchObject({
      title: "Lung Learn",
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
      /<nav class="toolbar-location no-print" aria-label="Breadcrumb">(.*?)<\/nav>/s,
    )![1];
    expect(primary.match(/aria-current=/g)).toHaveLength(1);
    const active = primary.match(/<a[^>]*aria-current="location"[^>]*>/)![0];
    expect(active).toContain('href="/practice"');
    expect(breadcrumb).toContain('href="/practice">Practice</a>');
    expect(breadcrumb).toContain('aria-current="page">ABG laboratory');
  });
  it("keeps all learning destinations in the desktop Tools menu and mobile navigation", () => {
    const html = renderToStaticMarkup(<SiteHeader />);
    for (const label of ["Learning tools", "Primary"]) {
      const group = html.match(
        new RegExp(`<nav aria-label="${label}"[^>]*>(.*?)</nav>`, "s"),
      )![1];
      expect(
        [...group.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
      ).toEqual(primaryNavigation.map((item) => item.href));
    }
    expect(primaryNavigation[0]).toMatchObject({
      href: "/simulator",
      label: "Simulator",
    });
    expect(html).toMatch(
      /<a[^>]*class="site-simulator-link"[^>]*href="\/simulator"/,
    );
    expect(html).toContain('aria-controls="site-navigation"');
    expect(html).toContain('href="/resources"');
  });
  it("offers clear global search and guest learning links without adding a second search form", () => {
    const html = renderToStaticMarkup(<SiteHeader />);
    expect(html).toMatch(/<a[^>]*class="site-search-link"[^>]*href="\/search"/);
    expect(html).toMatch(
      /<a[^>]*class="site-learning-link"[^>]*href="\/learn"/,
    );
    expect(html).not.toContain('role="search"');
    expect(html).not.toContain('href="/sign-up"');
  });
  it("keeps the current search route and its query when invoking search again", () => {
    route.pathname = "/search";
    const html = renderToStaticMarkup(<SiteHeader />);
    expect(html).toMatch(
      /<a[^>]*class="site-search-link"[^>]*aria-current="page"[^>]*href="#library-query"/,
    );
    expect(html).not.toContain('href="/search"');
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
    for (const label of ["Audiences", "Browse by audience"]) {
      const audience = html.match(
        new RegExp(`<nav [^>]*aria-label="${label}"[^>]*>(.*?)</nav>`, "s"),
      )![1];
      expect(
        [...audience.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
      ).toEqual(audienceNavigation.map(({ href }) => href));
      expect(audience).toMatch(
        /<a[^>]*aria-current="location"[^>]*href="\/patients"/,
      );
    }
    const drawer = html.split('id="site-navigation"')[1];
    expect(drawer.indexOf('aria-label="Browse by audience"')).toBeLessThan(
      drawer.indexOf('aria-label="Primary"'),
    );
    expect(html).toContain('class="mobile-nav-search"');
    expect(html).toContain('href="/search"');
  });
  it("keeps feedback, editorial, access and policy destinations available from the footer", () => {
    const html = renderToStaticMarkup(<SiteFooter />);
    for (const href of [
      "/editorial",
      "/report",
      "/pricing",
      "/legal/terms",
      "/legal/privacy",
    ])
      expect(html).toContain(`href="${href}"`);
  });
});

function drawer() {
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
  const hidden = element(false);
  const last = element();
  const trigger = element();
  const background = [element(true, true), element()];
  const focusable = [first, current, hidden, last];
  const panel = {
    querySelector: (selector: string) =>
      selector.includes("aria-current") ? current : first,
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
