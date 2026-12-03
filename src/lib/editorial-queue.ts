import { publishBlockers } from "@/lib/editorial";
import type { PublicationRecord } from "@/lib/publication-records";

export const editorialGroups = {
  academy: "Lessons",
  atlas: "Anatomy and physiology",
  "board-prep": "Exam practice questions",
  calculators: "Calculators",
  diseases: "Disease references",
  explore: "Career education",
  patients: "Patient guides",
  pharmacology: "Medication references",
  practice: "Labs",
  reference: "Clinical references",
  simulations: "Cases",
  simulator: "Respiratory simulator",
} as const;

export const publicationStates = {
  pending: "Needs editorial work",
  ready: "Approved and ready",
  published: "Published and eligible",
  archived: "Archived",
} as const;

type ResourceGroup = keyof typeof editorialGroups;
type PublicationState = keyof typeof publicationStates;
export type EditorialQueueParams = Record<
  string,
  string | string[] | undefined
>;

const pageSize = 20;

export function editorialQueue(
  records: PublicationRecord[],
  params: EditorialQueueParams,
  now = new Date(),
) {
  const query =
    typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const group =
    typeof params.group === "string" &&
    Object.hasOwn(editorialGroups, params.group)
      ? (params.group as ResourceGroup)
      : "";
  const state =
    typeof params.state === "string" &&
    Object.hasOwn(publicationStates, params.state)
      ? (params.state as PublicationState)
      : "";
  const requestedPage =
    typeof params.page === "string" && /^\d{1,6}$/.test(params.page)
      ? Number(params.page)
      : 1;

  const counts = { pending: 0, ready: 0, published: 0, archived: 0 };
  let clinicalPublished = 0;
  let clinicalTotal = 0;
  const matches = [];
  const keyword = query.toLowerCase();

  for (const record of records) {
    const { href, item, title } = record;
    const { status, contentClass } = item.editorial;
    const resourceGroup = href.split(/[/?#]/)[1];
    const blockers = publishBlockers(item, now);
    let result: PublicationState = "pending";
    if (status === "archived") result = "archived";
    else if (status === "published" && blockers.length === 0)
      result = "published";
    else if (status === "approved" && blockers.length === 0) result = "ready";
    counts[result]++;

    if (contentClass !== "career_fact" && result !== "archived") {
      clinicalTotal++;
      if (result === "published") clinicalPublished++;
    }

    if (group && resourceGroup !== group) continue;
    if (state && state !== result) continue;
    if (keyword && !`${title} ${href}`.toLowerCase().includes(keyword))
      continue;
    matches.push({ ...record, blockers, state: result });
  }

  const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.max(1, Math.min(requestedPage, totalPages));
  const first = (page - 1) * pageSize;
  return {
    query,
    group,
    state,
    page,
    first,
    totalPages,
    total: matches.length,
    entries: matches.slice(first, first + pageSize),
    counts,
    clinicalPublished,
    clinicalTotal,
  };
}
