"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/ui/icon";

const navigation: { href: string; label: string; icon: IconName }[] = [
  { href: "/topics", label: "Study by topic", icon: "book" },
  { href: "/academy", label: "Courses & lessons", icon: "layers" },
  { href: "/atlas", label: "Anatomy atlas", icon: "lungs" },
  { href: "/board-prep", label: "Practice questions", icon: "practice" },
  { href: "/calculators", label: "Calculators", icon: "calculator" },
  { href: "/reference", label: "Clinical references", icon: "book" },
];
const audiences = [
  ["/patients", "Patients & families"],
  ["/students", "Students"],
  ["/professionals", "Healthcare professionals"],
] as const;
const secondary = [
  ["/resources", "Guide to the tools"],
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
  const current = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);
  const label =
    navigation.find((item) => current(item.href))?.label ??
    [...audiences, ...secondary].find(([href]) => current(href))?.[1] ??
    {
      "/": "Home",
      "/search": "Search",
      "/pricing": "Free access & memberships",
      "/editorial": "Editorial standards",
      "/account": "Account",
      "/sign-in": "Sign in",
      "/sign-up": "Create account",
      "/study": "Study desk",
      "/practice/abg": "ABG laboratory",
    }[pathname] ??
    "My learning";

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
    if (!open) return;
    const trigger = menuButton.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const background = document.querySelectorAll<HTMLElement>(
      "main, .app-toolbar, .app-footer",
    );
    background.forEach((element) => {
      element.inert = true;
    });
    const frame = requestAnimationFrame(() =>
      panel.current?.querySelector<HTMLElement>("a")?.focus(),
    );
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger?.focus();
      }
      if (event.key !== "Tab") return;
      const focusable = panel.current?.querySelectorAll<HTMLElement>(
        "a, button, input, summary",
      );
      if (!focusable?.length) return;
      const visible = [...focusable].filter(
        (element) => element.getClientRects().length > 0,
      );
      const first = visible[0],
        last = visible[visible.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", keyboard);
    return () => {
      cancelAnimationFrame(frame);
      background.forEach((element) => {
        element.inert = false;
      });
      document.body.style.overflow = previous;
      trigger?.focus();
      document.removeEventListener("keydown", keyboard);
    };
  }, [open]);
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
          onClick={() => {
            setOpen(false);
            menuButton.current?.focus();
          }}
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
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <Mark />
          <strong>Lung Learn</strong>
        </Link>
        <button
          className="mobile-close icon-button"
          onClick={() => {
            setOpen(false);
            menuButton.current?.focus();
          }}
          aria-label="Close navigation"
        >
          <Icon name="close" />
        </button>
        <nav aria-label="Primary" className="sidebar-links">
          {navigation.map(({ href, label: title, icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={current(href) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <Icon name={icon} />
              <span>{title}</span>
            </Link>
          ))}
        </nav>
        {[
          { title: "Browse by audience", links: audiences },
          { title: "More resources", links: secondary },
        ].map((group) => (
          <details
            className="sidebar-more"
            key={`${group.title}-${pathname}`}
            open={group.links.some(([href]) => current(href))}
          >
            <summary>{group.title}</summary>
            <nav aria-label={group.title}>
              {group.links.map(([href, title]) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={current(href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {title}
                </Link>
              ))}
            </nav>
          </details>
        ))}
        <div className="sidebar-bottom">
          <Link href="/report">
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
          onClick={() => setOpen(true)}
        >
          <Icon name="menu" />
        </button>
        <Link href="/" className="mobile-brand brand">
          <Mark />
          <strong>Lung Learn</strong>
        </Link>
        <div className="toolbar-location">
          <span>Learning</span>
          <span aria-hidden="true">/</span>
          <strong>{label}</strong>
        </div>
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
            placeholder="Search the library"
            required
          />
          <button type="submit" aria-label="Search the library">
            <Icon name="arrow" size={18} />
          </button>
        </form>
        <Link className="toolbar-desk" href="/resources">
          <Icon name="help" size={18} />
          Guide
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
