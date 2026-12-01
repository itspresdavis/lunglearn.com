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
import {
  isNavigationPath,
  manageMobileNavigation,
  primaryNavigation,
  siteNavigationLocation,
} from "@/lib/site-navigation";
const audiences = [
  ["/patients", "Patients & families"],
  ["/students", "Students"],
  ["/professionals", "Healthcare professionals"],
] as const;
const secondary = [
  ["/resources", "Tool guide"],
  ["/explore", "Career pathways"],
  ["/diseases", "Disease library"],
  ["/pharmacology", "Medication library"],
  ["/simulations", "Case simulations"],
  ["/schools", "Find a school"],
  ["/educators", "For educators"],
  ["/shift", "Quick reference"],
] as const;

export function Mark() {
  return <Icon name="lungs" size={30} />;
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("light");
  const menuButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const returnToTrigger = useRef(true);
  const current = (href: string) => isNavigationPath(pathname, href);
  const location = siteNavigationLocation(pathname);

  const closeNavigation = useCallback(() => {
    returnToTrigger.current = true;
    setOpen(false);
  }, []);
  function followNavigation(
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    // Let route navigation manage destination focus, rather than pulling it
    // back to the menu button after the user has chosen another page.
    returnToTrigger.current = pathname === href;
    setOpen(false);
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ll-theme");
      if (saved === "dark") {
        setTheme(saved);
        document.documentElement.dataset.theme = saved;
      }
    } catch {
      /* Storage may be disabled; light mode remains usable. */
    }
  }, []);
  useEffect(() => {
    returnToTrigger.current = false;
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    const viewport = window.matchMedia("(min-width: 761px)");
    const resized = () => {
      if (viewport.matches) setOpen(false);
    };
    viewport.addEventListener("change", resized);
    return () => viewport.removeEventListener("change", resized);
  }, []);
  useEffect(() => {
    if (!open || !panel.current) return;
    return manageMobileNavigation({
      panel: panel.current,
      trigger: menuButton.current,
      background: [
        ...document.querySelectorAll<HTMLElement>(
          "main, .app-toolbar, .app-footer, .skip",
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
  return (
    <>
      {open && (
        <button
          className="navigation-scrim"
          tabIndex={-1}
          aria-label="Close navigation"
          onClick={closeNavigation}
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
          className="brand"
          onClick={(event) => followNavigation(event, "/")}
          aria-current={pathname === "/" ? "page" : undefined}
        >
          <Mark />
          <strong>Lung Learn</strong>
        </Link>
        <button
          className="mobile-close icon-button"
          onClick={closeNavigation}
          aria-label="Close navigation"
        >
          <Icon name="close" />
        </button>
        <nav aria-label="Primary" className="sidebar-links">
          {primaryNavigation.map(({ href, label: title, icon }) => (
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
              <Icon name={icon} />
              <span>{title}</span>
            </Link>
          ))}
        </nav>
        <Link
          href="/search"
          className="mobile-nav-search"
          onClick={(event) => followNavigation(event, "/search")}
        >
          <Icon name="search" />
          Search Lung Learn
        </Link>
        <div className="sidebar-audiences">
          <p>Find resources for</p>
          <nav aria-label="Browse by audience">
            {audiences.map(([href, title]) => (
              <Link
                key={href}
                href={href}
                aria-current={
                  current(href)
                    ? pathname === href
                      ? "page"
                      : "location"
                    : undefined
                }
                onClick={(event) => followNavigation(event, href)}
              >
                {title}
              </Link>
            ))}
          </nav>
        </div>
        <details
          className="sidebar-more"
          key={`more-${pathname}`}
          open={secondary.some(([href]) => current(href))}
        >
          <summary>More resources</summary>
          <nav aria-label="More resources">
            {secondary.map(([href, title]) => (
              <Link
                key={href}
                href={href}
                aria-current={
                  current(href)
                    ? pathname === href
                      ? "page"
                      : "location"
                    : undefined
                }
                onClick={(event) => followNavigation(event, href)}
              >
                {title}
              </Link>
            ))}
          </nav>
        </details>
        <div className="sidebar-bottom">
          <Link
            href="/report"
            onClick={(event) => followNavigation(event, "/report")}
          >
            <Icon name="help" />
            Help & feedback
          </Link>
          <button onClick={toggleTheme}>
            <Icon name={theme === "dark" ? "sun" : "moon"} />
            {theme === "dark" ? "Light appearance" : "Dark appearance"}
          </button>
        </div>
      </aside>
      <header className="app-toolbar">
        <button
          ref={menuButton}
          className="mobile-toggle icon-button"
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
        <Link href="/" className="mobile-brand brand">
          <Mark />
          <strong>Lung Learn</strong>
        </Link>
        <nav className="toolbar-location" aria-label="Breadcrumb">
          <ol>
            {pathname !== "/" && (
              <li>
                <Link href="/">Home</Link>
              </li>
            )}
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
        <form
          action="/search"
          method="get"
          role="search"
          className="global-search"
        >
          <Icon name="search" size={18} />
          <label className="sr-only" htmlFor="site-search">
            Search Lung Learn
          </label>
          <input
            id="site-search"
            type="search"
            name="q"
            maxLength={160}
            placeholder="Search a topic or tool"
            required
          />
          <button type="submit" aria-label="Search Lung Learn">
            <Icon name="arrow" size={18} />
          </button>
        </form>
        <Link
          className="toolbar-desk"
          href="/resources"
          aria-label="Tool guide"
        >
          <Icon name="help" size={18} />
          <span>Guide</span>
        </Link>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="app-footer">
      <div>
        <span>Education only</span>
        <nav aria-label="Footer">
          <Link href="/resources">Start here & availability</Link>
          <Link href="/pricing">Library access</Link>
          <Link href="/legal/terms">Terms</Link>
          <Link href="/legal/privacy">Privacy</Link>
        </nav>
      </div>
      <p>
        Clinical drafts are pending review. Not affiliated with the NBRC, CoARC,
        or AARC.
      </p>
    </footer>
  );
}
