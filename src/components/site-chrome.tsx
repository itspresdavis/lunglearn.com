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
import { ThemeToggle } from "@/components/theme-toggle";
import {
  abgPracticeHref,
  isNavigationPath,
  manageMobileNavigation,
  primaryNavigation,
  siteNavigationLocation,
} from "@/lib/site-navigation";
const audiences = [
  ["/students", "Students"],
  ["/professionals", "Professionals"],
  ["/patients", "Patients & families"],
  ["/educators", "Educators"],
] as const;
const headerLinks = [
  ["/academy", "Courses"],
  ["/atlas", "Atlas"],
  [abgPracticeHref, "ABG practice"],
  ["/calculators", "Calculators"],
  ["/learn", "My learning"],
] as const;
const secondary = [
  ["/explore", "Career pathways"],
  ["/diseases", "Disease library"],
  ["/pharmacology", "Medication library"],
  ["/simulations", "Case simulations"],
  ["/schools", "Find a school"],
  ["/shift", "Quick reference"],
] as const;

export function Mark() {
  return <Icon name="lungs" size={30} />;
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchRegion = useRef<HTMLDivElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const searchField = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLElement>(null);
  const returnToTrigger = useRef(true);
  const navigationPath = useRef(pathname);
  const current = (href: string) => isNavigationPath(pathname, href);
  const location = siteNavigationLocation(pathname);
  const drawerPrefetch = open ? undefined : false;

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
    if (navigationPath.current === pathname) return;
    navigationPath.current = pathname;
    returnToTrigger.current = false;
    setOpen(false);
    setSearchOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!searchOpen) return;
    searchField.current?.focus();
    function dismissOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !searchRegion.current?.contains(event.target)
      )
        setSearchOpen(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [searchOpen]);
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
          prefetch={drawerPrefetch}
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
        <nav className="sidebar-start" aria-label="Find and continue learning">
          <Link
            href="/search"
            prefetch={drawerPrefetch}
            className="mobile-nav-search"
            aria-current={pathname === "/search" ? "page" : undefined}
            onClick={(event) => followNavigation(event, "/search")}
          >
            <Icon name="search" /> Search Lung Learn
          </Link>
          <Link
            href="/resources"
            prefetch={drawerPrefetch}
            aria-current={pathname === "/resources" ? "page" : undefined}
            onClick={(event) => followNavigation(event, "/resources")}
          >
            <Icon name="help" /> Site guide
          </Link>
          <Link
            href="/learn"
            prefetch={drawerPrefetch}
            aria-current={pathname === "/learn" ? "page" : undefined}
            onClick={(event) => followNavigation(event, "/learn")}
          >
            <Icon name="book" /> My learning
          </Link>
        </nav>
        <div className="sidebar-audiences">
          <p className="sidebar-section-label" aria-hidden="true">
            Browse by audience
          </p>
          <nav aria-label="Browse by audience">
            {audiences.map(([href, title]) => (
              <Link
                key={href}
                href={href}
                prefetch={drawerPrefetch}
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
        <nav aria-label="Primary" className="sidebar-links">
          <p className="sidebar-section-label" aria-hidden="true">
            Study tools
          </p>
          {primaryNavigation.map(({ href, label: title, icon }) => (
            <Link
              key={href}
              href={href}
              prefetch={drawerPrefetch}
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
                prefetch={drawerPrefetch}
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
            href={`/report?${new URLSearchParams({ href: pathname })}`}
            prefetch={drawerPrefetch}
            onClick={(event) => followNavigation(event, "/report")}
          >
            <Icon name="help" />
            Report a correction
          </Link>
        </div>
      </aside>
      <header className="app-toolbar">
        <div className="app-toolbar-inner wrap-wide">
          <Link href="/" className="brand">
            <Mark />
            <strong>Lung Learn</strong>
          </Link>
          <nav className="header-links" aria-label="Study destinations">
            {headerLinks.map(([href, label]) => {
              const selected =
                current(href) ||
                (href === abgPracticeHref && current("/practice/abg"));
              return (
                <Link
                  key={href}
                  href={href}
                  aria-label={href === abgPracticeHref ? label : undefined}
                  className={
                    href === abgPracticeHref ? "header-abg" : undefined
                  }
                  aria-current={
                    selected
                      ? pathname === href
                        ? "page"
                        : "location"
                      : undefined
                  }
                >
                  {href === abgPracticeHref ? (
                    <>
                      <span>ABG</span>
                      <span className="header-abg-full">&nbsp;practice</span>
                    </>
                  ) : (
                    label
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="toolbar-actions">
            <div
              className="toolbar-search"
              ref={searchRegion}
              onBlur={(event) => {
                if (
                  event.relatedTarget &&
                  !event.currentTarget.contains(event.relatedTarget)
                )
                  setSearchOpen(false);
              }}
              onKeyDown={(event) => {
                if (searchOpen && event.key === "Escape") {
                  event.preventDefault();
                  setSearchOpen(false);
                  searchButton.current?.focus();
                }
              }}
            >
              <button
                ref={searchButton}
                type="button"
                className="icon-button toolbar-search-trigger"
                aria-label={searchOpen ? "Close search" : "Open search"}
                aria-expanded={searchOpen}
                aria-controls="site-search-form"
                onClick={() => setSearchOpen((previous) => !previous)}
              >
                <Icon name={searchOpen ? "close" : "search"} size={21} />
                <span aria-hidden="true">Search</span>
              </button>
              <form
                id="site-search-form"
                action="/search"
                method="get"
                role="search"
                className="global-search"
                hidden={!searchOpen}
              >
                <label className="sr-only" htmlFor="site-search">
                  Search Lung Learn
                </label>
                <input
                  ref={searchField}
                  id="site-search"
                  type="search"
                  name="q"
                  maxLength={160}
                  placeholder="Search lessons and tools"
                  required
                />
                <button type="submit" aria-label="Search Lung Learn">
                  <Icon name="arrow" size={19} />
                </button>
              </form>
            </div>
            <ThemeToggle />
            <button
              ref={menuButton}
              type="button"
              className="mobile-toggle icon-button"
              aria-label="Open navigation menu"
              aria-expanded={open}
              aria-controls="site-navigation"
              onClick={() => {
                returnToTrigger.current = true;
                setSearchOpen(false);
                setOpen(true);
              }}
            >
              <Icon name="menu" size={23} />
              <span className="mobile-toggle-label">Menu</span>
            </button>
          </div>
        </div>
      </header>
      {pathname !== "/" && !headerLinks.some(([href]) => href === pathname) && (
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
      )}
    </>
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  return (
    <footer className="app-footer">
      <div className="footer-inner wrap-wide">
        <div className="footer-main">
          <Link href="/" className="brand">
            <Mark />
            <strong>Lung Learn</strong>
          </Link>
          <nav aria-label="Footer">
            <Link href="/search">Search Lung Learn</Link>
            <Link href="/resources">Site guide</Link>
            <Link href="/editorial">Editorial standards</Link>
            <Link href={`/report?${new URLSearchParams({ href: pathname })}`}>
              Report a correction
            </Link>
            <Link href="/pricing">Free access</Link>
          </nav>
        </div>
        <div className="footer-fine-print">
          <p>
            Education only. Clinical drafts are pending review. Lung Learn is
            independent of the NBRC, CoARC, and AARC.
          </p>
          <nav aria-label="Legal">
            <Link href="/legal/terms">Terms</Link>
            <Link href="/legal/privacy">Privacy</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
