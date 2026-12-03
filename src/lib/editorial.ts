export const EDITORIAL_STATUSES = [
  "draft",
  "source_verification_required",
  "clinical_review_required",
  "changes_requested",
  "approved",
  "published",
  "review_overdue",
  "archived",
] as const;

export type EditorialStatus = (typeof EDITORIAL_STATUSES)[number];

export type ContentClass =
  | "career_fact"
  | "educational_formula"
  | "clinical_education"
  | "anatomy_identity";

export type Reference = {
  title: string;
  source: string;
  url: string;
  published?: string;
  accessed?: string;
  note?: string;
};

export type Reviewer = {
  name: string;
  credentials: string;
  /** A real editor verifies credentials and records the review evidence. */
  verifiedOn?: string;
};

export type EditorialRecord = {
  status: EditorialStatus;
  version: number;
  contentClass: ContentClass;
  author: string;
  reviewer: Reviewer | null;
  reviewedOn: string | null;
  /** The exact content version covered by the recorded human approval. */
  reviewedVersion?: number;
  publishedOn: string | null;
  formulaVerified?: boolean;
  reviewDueOn?: string;
  reviewEvidenceUrl?: string;
  corrections: { on: string; note: string }[];
};

const TRANSITIONS: Record<EditorialStatus, EditorialStatus[]> = {
  draft: ["source_verification_required", "archived"],
  source_verification_required: [
    "clinical_review_required",
    "changes_requested",
    "archived",
  ],
  clinical_review_required: ["changes_requested", "approved", "archived"],
  changes_requested: ["draft", "clinical_review_required", "archived"],
  approved: ["published", "changes_requested", "archived"],
  published: ["review_overdue", "changes_requested", "archived"],
  review_overdue: ["clinical_review_required", "archived"],
  archived: ["draft"],
};

export function canTransition(
  from: EditorialStatus,
  to: EditorialStatus,
): boolean {
  return TRANSITIONS[from].includes(to);
}

export type Publishable = {
  references: Reference[];
  editorial: EditorialRecord;
};

export function publishBlockers(item: Publishable, now = new Date()): string[] {
  const reasons: string[] = [];
  if (item.references.length === 0) {
    reasons.push("A published item needs at least one real source.");
  }
  for (const reference of item.references) {
    if (!reference.url.startsWith("https://")) {
      reasons.push(`Reference “${reference.title}” needs an https source URL.`);
    }
  }
  if (item.editorial.reviewer) {
    const name = item.editorial.reviewer.name.trim();
    const credentials = item.editorial.reviewer.credentials.trim();
    if (!name || !credentials) {
      reasons.push("A reviewer record needs a name and credentials.");
    }
  }
  if (item.editorial.contentClass !== "career_fact") {
    if (
      !Number.isSafeInteger(item.editorial.version) ||
      item.editorial.version < 1 ||
      item.editorial.reviewedVersion !== item.editorial.version
    ) {
      reasons.push(
        "Human approval must identify the current positive integer content version.",
      );
    }
    if (!item.editorial.reviewer) {
      reasons.push(
        "Clinical content cannot be published until a named reviewer approves it.",
      );
    }
    const { reviewedOn, reviewDueOn, reviewEvidenceUrl, reviewer } =
      item.editorial;
    const day = now.toISOString().slice(0, 10);
    const validDate = (value: string | null | undefined): value is string =>
      Boolean(
        value &&
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        Number.isFinite(Date.parse(value)) &&
        new Date(value).toISOString().slice(0, 10) === value,
      );
    if (!validDate(reviewedOn) || reviewedOn > day)
      reasons.push(
        "A completed human review needs a valid review date, not a future date.",
      );
    if (
      !validDate(reviewDueOn) ||
      reviewDueOn <= day ||
      (reviewedOn && reviewDueOn <= reviewedOn)
    )
      reasons.push(
        "The next clinical review must be scheduled and not overdue.",
      );
    const verifiedOn = reviewer?.verifiedOn;
    if (!validDate(verifiedOn) || verifiedOn > day)
      reasons.push(
        "Reviewer credentials must be verified and dated by an editor.",
      );
    try {
      const evidence = new URL(reviewEvidenceUrl ?? "");
      if (evidence.protocol !== "https:") throw new Error();
    } catch {
      reasons.push(
        "Link the human review approval evidence using an HTTPS URL.",
      );
    }
  }
  if (
    item.editorial.contentClass === "educational_formula" &&
    !item.editorial.formulaVerified
  ) {
    reasons.push(
      "A formula is published only after its automated checks pass.",
    );
  }
  return reasons;
}

export function transition(
  item: Publishable,
  to: EditorialStatus,
  on: string,
): { ok: true; editorial: EditorialRecord } | { ok: false; reasons: string[] } {
  if (!canTransition(item.editorial.status, to)) {
    return {
      ok: false,
      reasons: [`Cannot move from ${item.editorial.status} to ${to}.`],
    };
  }
  if (to === "published" || to === "approved") {
    const reasons = publishBlockers(item);
    if (reasons.length) return { ok: false, reasons };
  }
  const editorial: EditorialRecord = {
    ...item.editorial,
    status: to,
    publishedOn: to === "published" ? on : item.editorial.publishedOn,
    reviewedOn: item.editorial.reviewedOn,
  };
  return { ok: true, editorial };
}

export function isIndexable(item: Publishable): boolean {
  return (
    item.editorial.status === "published" && publishBlockers(item).length === 0
  );
}

export function isPubliclyReadable(status: EditorialStatus): boolean {
  return status !== "archived" && status !== "draft";
}

export function isPubliclyReadableItem<Item extends Publishable>(
  item: Item | null | undefined,
): item is Item {
  return Boolean(item && isPubliclyReadable(item.editorial.status));
}
