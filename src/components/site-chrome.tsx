"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { Icon } from "@/components/ui/icon";
import { correctionHref } from "@/lib/corrections";
import {
  audienceNavigation,
  isNavigationPath,
  manageMobileNavigation,
  primaryNavigation,
  siteNavigationLocation,
} from "@/lib/site-navigation";

const secondary = [
  ["/resources", "Tool guide"],
  ["/explore", "Career pathways"],
  ["/diseases", "Disease library"],
  ["/pharmacology", "Medication library"],
  ["/simulations", "Case simulations"],
  ["/schools", "Find a school"],
  ["/shift", "Quick reference"],
] as const;
const desktopWidth = "(min-width: 901px)";

function currentLink(pathname: string, href: string) {
  return pathname === href
    ? "page"
    : isNavigationPath(pathname, href)
      ? "location"
      : undefined;
}

function isModified(event: MouseEvent<HTMLAnchorElement>) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

export function Mark() {
  return <Icon name="lungs" size={30} />;
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("light");
  const menuButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const tools = useRef<HTMLDetailsElement>(null);
  const toolsTrigger = useRef<HTMLElement>(null);
  const returnToTrigger = useRef(true);
  const focusSearch = useRef<number | null>(null);
  const location = siteNavigationLocation(pathname);
  const onSearch = pathname === "/search";
  const searchHref = onSearch ? "#library-query" : "/search";
  const reportHref = correctionHref(pathname);

  const closeNavigation = useCallback(() => {
    returnToTrigger.current = true;
    setOpen(false);
  }, []);

  function followNavigation(
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) {
    if (isModified(event)) return;
    returnToTrigger.current = pathname === href;
    setOpen(false);
    if (tools.current) tools.current.open = false;
  }

  function followSearch(event: MouseEvent<HTMLAnchorElement>) {
    if (isModified(event)) return;
    if (!onSearch) {
      followNavigation(event, "/search");
      return;
    }
    event.preventDefault();
    returnToTrigger.current = false;
    setOpen(false);
    // Give the mobile drawer time to release the search field from its inert background.
    if (focusSearch.current !== null) cancelAnimationFrame(focusSearch.current);
    focusSearch.current = requestAnimationFrame(() => {
      focusSearch.current = null;
      document.getElementById("library-query")?.focus();
    });
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ll-theme");
      if (saved === "dark") {
        setTheme(saved);
        document.documentElement.dataset.theme = saved;
      }
    } catch {
      /* A browser may block storage. */
    }
  }, []);

  useEffect(() => {
    returnToTrigger.current = false;
    setOpen(false);
    if (tools.current) tools.current.open = false;
  }, [pathname]);

  useEffect(() => {
    const viewport = window.matchMedia(desktopWidth);
    const resized = () => {
      if (viewport.matches) setOpen(false);
      else if (tools.current) tools.current.open = false;
    };
    const outsideTools = (event: PointerEvent) => {
      if (
        tools.current?.open &&
        event.target instanceof Node &&
        !tools.current.contains(event.target)
      ) {
        tools.current.open = false;
      }
    };
    viewport.addEventListener("change", resized);
    document.addEventListener("pointerdown", outsideTools);
    return () => {
      viewport.removeEventListener("change", resized);
      document.removeEventListener("pointerdown", outsideTools);
      if (focusSearch.current !== null)
        cancelAnimationFrame(focusSearch.current);
    };
  }, []);

  useEffect(() => {
    if (!open || !panel.current) return;
    return manageMobileNavigation({
      panel: panel.current,
      trigger: menuButton.current,
      background: [
        ...document.querySelectorAll<HTMLElement>(
          "main, .app-toolbar, .toolbar-location, .app-footer, .skip",
        ),
      ],
      dismiss: closeNavigation,
      restoreFocus: () => returnToTrigger.current,
    });
  }, [open, closeNavigation]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("ll-theme", next);
    } catch {
      /* Theme still works for this page. */
    }
  }

  const toolsLinks = primaryNavigation.map(({ href, label, icon }) => (
    <Link
      key={href}
      href={href}
      aria-current={
        pathname === href
          ? "page"
          : location.primaryHref === href
            ? "location"
            : undefined
      }
      onClick={(event) => followNavigation(event, href)}
    >
      <Icon name={icon} size={18} />
      {label}
    </Link>
  ));

  const moreLinks = secondary.map(([href, label]) => (
    <Link
      key={href}
      href={href}
      aria-current={currentLink(pathname, href)}
      onClick={(event) => followNavigation(event, href)}
    >
      {label}
    </Link>
  ));

  const utilities = (
    <div className="site-navigation-utilities">
      <Link
        href={reportHref}
        onClick={(event) => followNavigation(event, "/report")}
      >
        <Icon name="help" size={18} />
        Help & feedback
      </Link>
      <button onClick={toggleTheme} type="button">
        <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
        {theme === "dark" ? "Light appearance" : "Dark appearance"}
      </button>
    </div>
  );

  return (
    <>
      <header className="app-toolbar">
        <div className="site-toolbar-inner">
          <button
            ref={menuButton}
            className="mobile-toggle icon-button"
            type="button"
            aria-label="Open navigation"
            aria-expanded={open}
            aria-controls="site-navigation"
            onClick={() => {
              returnToTrigger.current = true;
              setOpen(true);
            }}
          >
            <Icon name="menu" />
          </button>
          <Link
            href="/"
            className="site-brand brand"
            aria-current={pathname === "/" ? "page" : undefined}
          >
            <Mark />
            <strong>Lung Learn</strong>
          </Link>
          <nav className="site-audiences" aria-label="Audiences">
            {audienceNavigation.map(({ href, shortLabel }) => (
              <Link
                key={href}
                href={href}
                aria-current={currentLink(pathname, href)}
              >
                {shortLabel}
              </Link>
            ))}
          </nav>
          <Link
            href="/simulator"
            className="site-simulator-link"
            aria-current={currentLink(pathname, "/simulator")}
          >
            Simulator
          </Link>
          <details
            className="site-tools"
            ref={tools}
            onBlur={(event) => {
              if (
                event.relatedTarget &&
                !event.currentTarget.contains(event.relatedTarget)
              ) {
                event.currentTarget.open = false;
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && event.currentTarget.open) {
                event.preventDefault();
                event.currentTarget.open = false;
                toolsTrigger.current?.focus();
              }
            }}
          >
            <summary ref={toolsTrigger}>
              Tools
              <Icon name="chevron" size={15} />
            </summary>
            <div className="site-tools-panel">
              <nav aria-label="Learning tools" className="site-tool-links">
                {toolsLinks}
              </nav>
              <nav aria-label="More resources" className="site-more-links">
                {moreLinks}
              </nav>
              {utilities}
            </div>
          </details>
          <div className="site-toolbar-actions">
            <Link
              className="site-search-link"
              href={searchHref}
              aria-label="Search Lung Learn"
              aria-current={onSearch ? "page" : undefined}
              onClick={followSearch}
            >
              <Icon name="search" size={19} />
              <span>Search</span>
            </Link>
            <Link
              className="site-learning-link"
              href="/learn"
              aria-label="My learning"
              aria-current={currentLink(pathname, "/learn")}
            >
              <Icon name="book" size={19} />
              <span>My learning</span>
            </Link>
          </div>
        </div>
      </header>
      {pathname !== "/" && (
        <nav className="toolbar-location no-print" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            {location.section && (
              <li>
                <Link href={location.section.href}>
                  {location.section.label}
                </Link>
              </li>
            )}
            <li>
              <strong aria-current="page">{location.title}</strong>
            </li>
          </ol>
        </nav>
      )}
      {open && (
        <button
          className="navigation-scrim"
          tabIndex={-1}
          aria-label="Dismiss navigation"
          onClick={closeNavigation}
          type="button"
        />
      )}
      <aside
        ref={panel}
        id="site-navigation"
        className={`app-sidebar${open ? " is-open" : ""}`}
        aria-label="Learning navigation"
        role={open ? "dialog" : undefined}
        aria-modal={open ? true : undefined}
      >
        <Link
          href="/"
          className="brand site-brand"
          onClick={(event) => followNavigation(event, "/")}
          aria-current={pathname === "/" ? "page" : undefined}
        >
          <Mark />
          <strong>Lung Learn</strong>
        </Link>
        <button
          className="mobile-close icon-button"
          type="button"
          onClick={closeNavigation}
          aria-label="Close navigation"
        >
          <Icon name="close" />
        </button>
        <nav aria-label="Browse by audience" className="drawer-audiences">
          <p>Audiences</p>
          {audienceNavigation.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={currentLink(pathname, href)}
              onClick={(event) => followNavigation(event, href)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Primary" className="site-tool-links drawer-tools">
          <p>Learning tools</p>
          {toolsLinks}
        </nav>
        <details
          className="drawer-more"
          key={pathname}
          open={secondary.some(([href]) => isNavigationPath(pathname, href))}
        >
          <summary>More resources</summary>
          <nav aria-label="More resources" className="site-more-links">
            {moreLinks}
          </nav>
        </details>
        <div className="drawer-actions">
          <Link
            href={searchHref}
            className="mobile-nav-search"
            aria-current={onSearch ? "page" : undefined}
            onClick={followSearch}
          >
            <Icon name="search" size={18} />
            Search Lung Learn
          </Link>
          <Link
            href="/learn"
            aria-current={currentLink(pathname, "/learn")}
            onClick={(event) => followNavigation(event, "/learn")}
          >
            <Icon name="book" size={18} /> My learning
          </Link>
        </div>
        {utilities}
      </aside>
    </>
  );
}

export function SiteFooter() {
  const reportHref = correctionHref(usePathname());
  return (
    <footer className="app-footer">
      <div className="site-footer-content">
        <div>
          <Link href="/" className="site-brand brand">
            <Mark />
            <strong>Lung Learn</strong>
          </Link>
          <p>Free respiratory education</p>
        </div>
        <nav aria-label="Audiences in footer">
          <h2>Audiences</h2>
          {audienceNavigation.map(({ href, label }) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Resources in footer">
          <h2>Resources</h2>
          <Link href="/topics">Study by topic</Link>
          <Link href="/calculators">Calculators</Link>
          <Link href="/professionals/ce-finder">CEU Finder</Link>
          <Link href="/resources">Tool guide</Link>
        </nav>
        <nav aria-label="About Lung Learn">
          <h2>About Lung Learn</h2>
          <Link href="/editorial">Editorial standards</Link>
          <Link href="/pricing">Library access</Link>
          <Link href={reportHref}>Help & feedback</Link>
        </nav>
      </div>
      <div className="site-footer-legal">
        <p>
          Education only. Clinical drafts are pending review. Not affiliated
          with the NBRC, CoARC, or AARC.
        </p>
        <nav aria-label="Policies">
          <Link href="/legal/terms">Terms</Link>
          <Link href="/legal/privacy">Privacy</Link>
        </nav>
      </div>
    </footer>
  );
}
