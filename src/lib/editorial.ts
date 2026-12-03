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

function isDate(value: string | null | undefined): value is string {
  return Boolean(
    value &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value,
  );
}

function isHttpsUrl(value: string | undefined): boolean {
  if (!value || !/^https:\/\/[^/]/i.test(value) || /[\s\\]/.test(value))
    return false;
  try {
    const url = new URL(value);
    return !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function publishBlockers(item: Publishable, now = new Date()): string[] {
  if (!Number.isFinite(now.getTime())) return ["The current date is invalid."];
  const reasons: string[] = [];
  const { publishedOn, reviewedOn, reviewer, reviewDueOn, reviewEvidenceUrl } =
    item.editorial;
  const day = now.toISOString().slice(0, 10);
  if (item.editorial.status === "published") {
    if (!isDate(publishedOn) || publishedOn > day) {
      reasons.push("Publication needs a valid date on or before today.");
    } else if (
      item.editorial.contentClass !== "career_fact" &&
      ((isDate(reviewedOn) && publishedOn < reviewedOn) ||
        (isDate(reviewer?.verifiedOn) && publishedOn < reviewer.verifiedOn))
    ) {
      reasons.push(
        "Clinical publication must follow human review and credential verification.",
      );
    }
  }
  if (item.references.length === 0) {
    reasons.push("A published item needs at least one real source.");
  }
  for (const reference of item.references) {
    if (!isHttpsUrl(reference.url)) {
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
    if (!isDate(reviewedOn) || reviewedOn > day)
      reasons.push(
        "A completed human review needs a valid review date, not a future date.",
      );
    if (
      !isDate(reviewDueOn) ||
      reviewDueOn <= day ||
      (isDate(reviewedOn) && reviewDueOn <= reviewedOn)
    )
      reasons.push(
        "The next clinical review must be scheduled and not overdue.",
      );
    const verifiedOn = reviewer?.verifiedOn;
    if (!isDate(verifiedOn) || verifiedOn > day)
      reasons.push(
        "Reviewer credentials must be verified and dated by an editor.",
      );
    if (!isHttpsUrl(reviewEvidenceUrl)) {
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
  const editorial: EditorialRecord = {
    ...item.editorial,
    status: to,
    publishedOn: to === "published" ? on : item.editorial.publishedOn,
  };
  if (to === "published" || to === "approved") {
    const reasons = publishBlockers({ ...item, editorial });
    if (reasons.length) return { ok: false, reasons };
  }
  return { ok: true, editorial };
}

export function isIndexable(item: Publishable, now = new Date()): boolean {
  return displayedEditorialStatus(item, now) === "published";
}

export function displayedEditorialStatus(
  item: Publishable,
  now = new Date(),
): EditorialStatus {
  const { status, contentClass, reviewedVersion, version, reviewDueOn } =
    item.editorial;
  if (status !== "approved" && status !== "published") return status;
  if (publishBlockers(item, now).length === 0) return status;
  if (contentClass === "career_fact") return "source_verification_required";
  if (
    reviewedVersion === version &&
    isDate(reviewDueOn) &&
    Number.isFinite(now.getTime()) &&
    reviewDueOn <= now.toISOString().slice(0, 10)
  ) {
    return "review_overdue";
  }
  return "clinical_review_required";
}

export function isPubliclyReadable(status: EditorialStatus): boolean {
  return status !== "archived" && status !== "draft";
}

export function isPubliclyReadableItem<Item extends Publishable>(
  item: Item | null | undefined,
): item is Item {
  return Boolean(item && isPubliclyReadable(item.editorial.status));
}
