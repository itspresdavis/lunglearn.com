import type { IconName } from "@/components/ui/icon";

export const abgPracticeHref = "/practice/abg/quick";
export const dailyPracticeHref = "/practice/daily";

export const primaryNavigation: {
  href: string;
  label: string;
  icon: IconName;
}[] = [
  { href: "/academy", label: "Courses", icon: "layers" },
  { href: "/atlas", label: "Anatomy atlas", icon: "lungs" },
  { href: abgPracticeHref, label: "ABG practice", icon: "practice" },
  { href: "/topics", label: "Study by topic", icon: "book" },
  { href: "/practice", label: "Practice", icon: "practice" },
  { href: "/calculators", label: "Calculators", icon: "calculator" },
  { href: "/professionals/ce-finder", label: "CEU Finder", icon: "briefcase" },
  { href: "/reference", label: "Clinical references", icon: "book" },
];

export function isNavigationPath(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

const titles: Record<string, string> = {
  "/": "Home",
  "/search": "Search",
  "/pricing": "Free access",
  "/resources": "Site guide",
  "/patients": "Patients & families",
  "/students": "Students",
  "/professionals": "Healthcare professionals",
  "/professionals/ce-finder": "CEU Finder",
  "/professionals/organizer": "Continuing education records",
  "/explore": "Career pathways",
  "/diseases": "Disease library",
  "/pharmacology": "Medication library",
  "/simulations": "Case simulations",
  "/schools": "Find a school",
  "/educators": "For educators",
  "/educators/resources": "Teaching outlines",
  "/shift": "Quick reference",
  "/editorial": "Editorial standards",
  "/account": "Account",
  "/sign-in": "Sign in",
  "/sign-up": "Create account",
  "/study": "Study desk",
  "/learn": "My learning",
  "/report": "Help & feedback",
  "/practice/abg": "ABG laboratory",
  [abgPracticeHref]: "ABG practice",
  [dailyPracticeHref]: "Daily practice",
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
    ["/educators/resources", "Teaching outline"],
    ["/account", "Account settings"],
  ].find(([href]) => isNavigationPath(pathname, href))?.[1];
  const breadcrumbSection =
    section ??
    ["/educators/resources", "/educators"]
      .filter((href) => pathname !== href)
      .map((href) => ({ href, label: titles[href] }))
      .find(({ href }) => isNavigationPath(pathname, href));
  return {
    title:
      titles[pathname] ??
      (pathname === section?.href ? section.label : fallback) ??
      section?.label ??
      "Lung Learn",
    section:
      breadcrumbSection && pathname !== breadcrumbSection.href
        ? breadcrumbSection
        : undefined,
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
    const current =
      panel.querySelector<HTMLElement>('nav [aria-current="page"]') ??
      panel.querySelector<HTMLElement>('nav [aria-current="location"]');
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
