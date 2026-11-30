import {
  ceActionSchema,
  CE_ENTRY_LIMIT,
  type CeAction,
} from "@/lib/continuing-education";
import type { Database } from "@/server/store-model";

/** Called inside the owner's database transaction. Validate again at the persistence boundary. */
export function changeContinuingEducation(
  db: Database,
  userId: string,
  input: CeAction,
  now: string,
): { ok: true } | { error: string; status: number } {
  const parsed = ceActionSchema.safeParse(input);
  if (!parsed.success)
    return { error: "Check the submitted fields.", status: 400 };
  const action = parsed.data;
  const conflict = {
    error:
      "This record changed in another session. Reload the saved records before editing again.",
    status: 409,
  };
  if (action.action === "save") {
    if (action.entry.completedOn > now.slice(0, 10))
      return {
        error: "Record credits only after completing the course.",
        status: 400,
      };
    const existing = db.ceEntries.find(
      (entry) => entry.userId === userId && entry.id === action.id,
    );
    if (!existing && action.expectedRevision !== 0)
      return { error: "Record not found.", status: 404 };
    if (existing && existing.revision !== action.expectedRevision)
      return conflict;
    if (
      !existing &&
      db.ceEntries.filter((entry) => entry.userId === userId).length >=
        CE_ENTRY_LIMIT
    )
      return {
        error: `The organizer holds up to ${CE_ENTRY_LIMIT} records. Export and remove older records before adding more.`,
        status: 409,
      };
    if (existing)
      Object.assign(existing, action.entry, {
        revision: existing.revision + 1,
        updatedAt: now,
      });
    else
      db.ceEntries.push({
        ...action.entry,
        id: action.id,
        userId,
        revision: 1,
        updatedAt: now,
      });
  } else if (action.action === "delete") {
    const existing = db.ceEntries.find(
      (entry) => entry.userId === userId && entry.id === action.id,
    );
    if (!existing) return { error: "Record not found.", status: 404 };
    if (existing.revision !== action.expectedRevision) return conflict;
    db.ceEntries = db.ceEntries.filter((entry) => entry !== existing);
  } else {
    const existing = db.cePlans.find((plan) => plan.userId === userId);
    if (
      (existing && existing.id !== action.id) ||
      (existing?.revision ?? 0) !== action.expectedRevision
    )
      return conflict;
    if (action.action === "deletePlan")
      db.cePlans = db.cePlans.filter((plan) => plan !== existing);
    else if (existing)
      Object.assign(existing, action.plan, {
        revision: existing.revision + 1,
        updatedAt: now,
      });
    else
      db.cePlans.push({
        ...action.plan,
        id: action.id,
        userId,
        revision: 1,
        updatedAt: now,
      });
  }
  return { ok: true as const };
}
