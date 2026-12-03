import type { IconName } from "@/components/ui/icon";

export const primaryNavigation: {
  href: string;
  label: string;
  icon: IconName;
}[] = [
  { href: "/simulator", label: "Simulator", icon: "pulse" },
  { href: "/topics", label: "Study by topic", icon: "book" },
  { href: "/academy", label: "Courses & lessons", icon: "layers" },
  { href: "/atlas", label: "Anatomy atlas", icon: "lungs" },
  { href: "/practice", label: "Practice", icon: "practice" },
  { href: "/calculators", label: "Calculators", icon: "calculator" },
  { href: "/professionals/ce-finder", label: "CEU Finder", icon: "briefcase" },
  { href: "/reference", label: "Clinical references", icon: "book" },
];

export const audienceNavigation = [
  { href: "/students", label: "Students", shortLabel: "Students" },
  {
    href: "/professionals",
    label: "Healthcare professionals",
    shortLabel: "Professionals",
  },
  { href: "/patients", label: "Patients & families", shortLabel: "Patients" },
  { href: "/educators", label: "Educators", shortLabel: "Educators" },
];

export function isNavigationPath(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

const titles: Record<string, string> = {
  "/": "Home",
  "/search": "Search",
  "/pricing": "Free access",
  "/resources": "Tool guide",
  "/patients": "Patients & families",
  "/students": "Students",
  "/professionals": "Healthcare professionals",
  "/professionals/ce-finder": "CEU Finder",
  "/professionals/organizer": "Continuing education records",
  "/explore": "Career pathways",
  "/diseases": "Disease library",
  "/pharmacology": "Medication library",
  "/simulations": "Case simulations",
  "/simulator/ventilator": "Ventilator workstation",
  "/simulator/blood-gas": "Blood gas laboratory",
  "/simulator/scenarios": "Guided scenarios",
  "/simulator/challenges": "Waveform challenges",
  "/simulator/modes": "Ventilator mode guide",
  "/simulator/equipment": "Ventilator equipment reference",
  "/schools": "Find a school",
  "/educators": "For educators",
  "/educators/resources": "Printable teaching resources",
  "/shift": "Quick reference",
  "/editorial": "Editorial standards",
  "/account": "Account",
  "/sign-in": "Sign in",
  "/sign-up": "Create account",
  "/study": "Study desk",
  "/learn": "My learning",
  "/report": "Help & feedback",
  "/practice/abg": "ABG laboratory",
  "/practice/ventilation": "Ventilation laboratory",
  "/atlas/physiology": "Physiology diagrams",
  "/board-prep": "Exam preparation",
  "/board-prep/exam": "Question practice",
  "/legal/privacy": "Privacy",
  "/legal/terms": "Terms",
};

/** Small route labels keep navigation independent of the clinical catalog. */
export function siteNavigationLocation(pathname: string) {
  const primaryPath =
    isNavigationPath(pathname, "/board-prep") ||
    isNavigationPath(pathname, "/simulations")
      ? "/practice"
      : isNavigationPath(pathname, "/diseases") ||
          isNavigationPath(pathname, "/pharmacology")
        ? "/reference"
        : pathname;
  const section = primaryNavigation.find((item) =>
    isNavigationPath(primaryPath, item.href),
  );
  const audience = audienceNavigation.find(
    ({ href }) => pathname !== href && isNavigationPath(pathname, href),
  );
  const fallback = [
    ["/academy", pathname.split("/").length === 3 ? "Course" : "Lesson"],
    ["/atlas", "Anatomy record"],
    ["/patients", "Patient guide"],
    ["/diseases", "Disease reference"],
    ["/pharmacology", "Medication reference"],
    ["/calculators", "Calculator"],
    ["/simulations", "Case simulation"],
    ["/board-prep/questions", "Practice question"],
    ["/topics", "Topic path"],
    ["/account", "Account settings"],
  ].find(([href]) => isNavigationPath(pathname, href))?.[1];
  return {
    title:
      titles[pathname] ??
      (pathname === section?.href ? section.label : fallback) ??
      section?.label ??
      "Lung Learn",
    section: section && pathname !== section.href ? section : audience,
    primaryHref: section?.href,
  };
}

/** Own only the drawer's temporary focus, scroll and background state. */
export function manageMobileNavigation({
  panel,
  trigger,
  background,
  dismiss,
  restoreFocus,
}: {
  panel: HTMLElement;
  trigger: HTMLElement | null;
  background: HTMLElement[];
  dismiss: () => void;
  restoreFocus: () => boolean;
}) {
  const previousOverflow = document.body.style.overflow;
  const previousInert = background.map((element) => element.inert);
  document.body.style.overflow = "hidden";
  background.forEach((element) => {
    element.inert = true;
  });
  const frame = requestAnimationFrame(() => {
    const current = panel.querySelector<HTMLElement>(
      'nav [aria-current], .mobile-nav-search[aria-current="page"]',
    );
    (current ?? panel.querySelector<HTMLElement>("nav a"))?.focus();
  });
  const keyboard = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
      return;
    }
    if (event.key !== "Tab") return;
    const visible = [
      ...panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
      ),
    ].filter(
      (element) => element.getClientRects().length > 0 && !element.inert,
    );
    const first = visible[0];
    const last = visible.at(-1);
    if (!first || !last) return;
    const outside = !panel.contains(document.activeElement);
    if ((event.shiftKey && document.activeElement === first) || outside) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  document.addEventListener("keydown", keyboard);
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("keydown", keyboard);
    background.forEach((element, index) => {
      element.inert = previousInert[index];
    });
    document.body.style.overflow = previousOverflow;
    if (restoreFocus() && trigger?.getClientRects().length) trigger.focus();
  };
}
