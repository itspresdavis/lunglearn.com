"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const SECTIONS = [
  {
    label: "Study",
    links: [
      ["/atlas", "Atlas"],
      ["/academy", "Academy"],
      ["/diseases", "Diseases"],
      ["/pharmacology", "Pharmacology"],
    ],
  },
  {
    label: "Practice",
    links: [
      ["/shift", "On shift"],
      ["/calculators", "Calculators"],
      ["/board-prep", "Board prep"],
      ["/simulations", "Simulations"],
      ["/reference", "Reference"],
    ],
  },
  {
    label: "Career",
    links: [
      ["/explore", "Explore"],
      ["/schools", "Schools"],
      ["/study", "Study desk"],
      ["/educators", "Educators"],
      ["/pricing", "Pricing"],
    ],
  },
] as const;

export function Mark() {
  return (
    <svg
      width="34"
      height="40"
      viewBox="0 0 40 46"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M18 4v18l-6 5M22 1v21l6 5M16 13C11 9 4 22 3 32c-1 9 2 10 9 6l5-3V15M24 13c5-4 12 9 13 19 1 9-2 10-9 6l-5-3V15"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const stored = window.localStorage.getItem("ll-theme");
    if (stored === "dark" || stored === "light") {
      setTheme(stored);
      document.documentElement.dataset.theme = stored;
    }
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("ll-theme", next);
  }

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, []);

  function current(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const section = SECTIONS.find((group) =>
    group.links.some(([href]) => current(href)),
  );

  return (
    <header className="topbar">
      <div className="wrap-wide bar">
        <Link href="/" className="brand">
          <Mark />
          <strong>Lung Learn</strong>
        </Link>
        <nav className="primary" aria-label="Primary">
          {SECTIONS.map((group) => (
            <Link
              key={group.label}
              href={group.links[0][0]}
              aria-current={
                section?.label === group.label ? "location" : undefined
              }
            >
              {group.label}
            </Link>
          ))}
        </nav>
        <div className="mast-tools">
          <form
            className="search"
            action="/search"
            method="get"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              const term = query.trim();
              if (term) router.push(`/search?q=${encodeURIComponent(term)}`);
            }}
          >
            <label className="sr-only" htmlFor="site-search">
              Search Lung Learn
            </label>
            <input
              id="site-search"
              name="q"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the library"
              type="search"
              maxLength={160}
            />
          </form>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          <Link
            href="/learn"
            className="btn"
            aria-current={current("/learn") ? "page" : undefined}
          >
            My learning
          </Link>
          <button
            type="button"
            className="theme-toggle menu-btn"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {section ? (
        <nav className="subnav" aria-label={section.label}>
          <div className="wrap-wide subnav-row">
            {section.links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                aria-current={current(href) ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
      <nav
        id="mobile-navigation"
        className={open ? "mobile-menu open" : "mobile-menu"}
        aria-label="All sections"
        inert={open ? undefined : true}
      >
        {SECTIONS.map((group) => (
          <div key={group.label}>
            <p className="nav-label">{group.label}</p>
            {group.links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                aria-current={current(href) ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site">
      <div className="wrap-wide footer-main">
        <Link href="/" className="brand">
          <Mark />
          <strong>Lung Learn</strong>
        </Link>
        <p>Independent respiratory education.</p>
        <nav aria-label="Footer">
          <Link href="/pricing">Access</Link>
          <Link href="/report">Report an error</Link>
          <Link href="/legal/terms">Terms</Link>
          <Link href="/legal/privacy">Privacy</Link>
        </nav>
      </div>
      <p className="wrap-wide footer-disclosure">
        For education, not patient care. Clinical drafts are labeled pending
        review. Not affiliated with the NBRC, CoARC, AARC, or any school.
      </p>
    </footer>
  );
}
