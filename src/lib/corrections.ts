import { internalLearningUrl } from "@/lib/topic-navigation";

export const correctionCategoryIds = [
  "accuracy",
  "accessibility",
  "technical",
  "other",
] as const;
export type CorrectionCategory = (typeof correctionCategoryIds)[number];
export const correctionCategories: Record<CorrectionCategory, string> = {
  accuracy: "Accuracy or citation",
  accessibility: "Accessibility",
  technical: "Broken feature",
  other: "Other issue",
};

export const CORRECTION_MESSAGE_LIMIT = 1500;
export const CORRECTION_QUEUE_LIMIT = 50;

export function correctionSource(value: unknown): string | null {
  const url = internalLearningUrl(value);
  if (!url || url.pathname.length > 300) return null;
  // Keep only the shape of a public resource path. Search terms, fragments,
  // percent-encoded user input and private application routes stay out.
  const path = url.pathname === "/" ? "/" : url.pathname.replace(/\/$/, "");
  if (!/^\/(?:[a-z0-9_-]+(?:\/[a-z0-9_-]+)*)?$/.test(path)) return null;
  if (/^\/(?:account|admin|api)(?:\/|$)/.test(path)) return null;
  return path;
}

export function correctionHref(value: unknown) {
  const path = correctionSource(value);
  if (!path || path === "/" || path === "/report") return "/report";
  return `/report?${new URLSearchParams({ href: path })}`;
}

export function hasContactDetails(message: string) {
  return (
    /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(message) ||
    /(?:\+1[ .-]?)?(?:\(\d{3}\)[ .-]?|\b\d{3}[ .-])\d{3}[ .-]\d{4}\b/.test(
      message,
    )
  );
}
