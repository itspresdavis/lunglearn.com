import { describe, expect, it } from "vitest";
import {
  ceActionSchema,
  ceCsv,
  ceSummary,
  CE_ENTRY_LIMIT,
  type CeEntry,
} from "@/lib/continuing-education";
import { changeContinuingEducation } from "@/server/continuing-education";
import { emptyDatabase } from "@/server/store-model";
const id = "1466ca70-83e8-4d74-b79a-d1ac199e1e73";
const entry = {
  title: "Course fixture",
  provider: "Provider fixture",
  completedOn: "2026-01-15",
  credits: 1.25,
  category: "General",
  documentation: "Certificate reference",
  expiresOn: null,
  notes: "",
};
const record: CeEntry = {
  ...entry,
  id,
  userId: "u1",
  revision: 1,
  updatedAt: "2026-11-29T00:00:00Z",
};
const now = "2026-11-29T00:00:00Z";
describe("continuing education records", () => {
  it("validates real dates, credit precision, limits and ownership fields", () => {
    for (const patch of [
      { credits: -1 },
      { credits: 0 },
      { credits: 1.234 },
      { credits: Infinity },
      { completedOn: "2026-02-30" },
      { expiresOn: "2025-01-01" },
      { userId: "intruder" },
      { title: " " },
      { notes: "x".repeat(2001) },
    ]) {
      expect(
        ceActionSchema.safeParse({
          action: "save",
          id,
          expectedRevision: 0,
          entry: { ...entry, ...patch },
        }).success,
      ).toBe(false);
    }
  });
  it("handles creation, stale/retried saves, editing, deletion and cross-owner attempts", () => {
    const db = emptyDatabase();
    const create = { action: "save" as const, id, expectedRevision: 0, entry };
    expect(changeContinuingEducation(db, "u1", create, now)).toEqual({
      ok: true,
    });
    expect(changeContinuingEducation(db, "u1", create, now)).toMatchObject({
      status: 409,
    });
    expect(db.ceEntries).toHaveLength(1);
    expect(
      changeContinuingEducation(
        db,
        "u2",
        { ...create, expectedRevision: 1 },
        now,
      ),
    ).toMatchObject({ status: 404 });
    expect(
      changeContinuingEducation(
        db,
        "u2",
        { action: "delete", id, expectedRevision: 1 },
        now,
      ),
    ).toMatchObject({ status: 404 });
    expect(
      changeContinuingEducation(
        db,
        "u1",
        { ...create, expectedRevision: 1, entry: { ...entry, credits: 2 } },
        now,
      ),
    ).toEqual({ ok: true });
    expect(db.ceEntries[0]).toMatchObject({ credits: 2, revision: 2 });
    expect(
      changeContinuingEducation(
        db,
        "u1",
        { action: "delete", id, expectedRevision: 1 },
        now,
      ),
    ).toMatchObject({ status: 409 });
    expect(
      changeContinuingEducation(
        db,
        "u1",
        { action: "delete", id, expectedRevision: 2 },
        now,
      ),
    ).toEqual({ ok: true });
    expect(db.ceEntries).toEqual([]);
  });
  it("rejects future completions and bounds storage per owner", () => {
    const db = emptyDatabase();
    expect(
      changeContinuingEducation(
        db,
        "u1",
        {
          action: "save",
          id,
          expectedRevision: 0,
          entry: { ...entry, completedOn: "2027-01-01" },
        },
        now,
      ),
    ).toMatchObject({ status: 400 });
    db.ceEntries = Array.from({ length: CE_ENTRY_LIMIT }, (_, i) => ({
      ...record,
      id: `existing-${i}`,
    }));
    expect(
      changeContinuingEducation(
        db,
        "u1",
        { action: "save", id, expectedRevision: 0, entry },
        now,
      ),
    ).toMatchObject({ status: 409 });
    expect(
      changeContinuingEducation(
        db,
        "u2",
        { action: "save", id, expectedRevision: 0, entry },
        now,
      ),
    ).toEqual({ ok: true });
  });
  it("tracks a user-defined window without claiming credential eligibility", () => {
    const plan = {
      id: "u1",
      userId: "u1",
      revision: 1,
      updatedAt: now,
      label: "Personal cycle",
      startsOn: "2026-01-01",
      renewsOn: "2026-12-31",
      requiredCredits: 10,
      source: "Official source checked by user",
    };
    const entries = [
      record,
      { ...record, credits: 2.5 },
      { ...record, completedOn: "2025-12-31" },
      { ...record, completedOn: "2026-12-30" },
      { ...record, expiresOn: "2026-12-01" },
    ];
    expect(ceSummary(entries, plan, "2026-11-29")).toEqual({
      completed: 3.75,
      remaining: 6.25,
      included: 2,
      overdue: false,
    });
    expect(
      ceSummary([record], { ...plan, requiredCredits: 1 }, "2027-01-01"),
    ).toMatchObject({ remaining: 0, overdue: true });
    expect(ceSummary(entries, null, "2026-11-29")).toBeNull();
  });
  it("does not erase courses when removing a renewal target", () => {
    const db = emptyDatabase();
    db.ceEntries = [record];
    const plan = {
      label: "Cycle",
      startsOn: "2026-01-01",
      renewsOn: "2026-12-31",
      requiredCredits: 20,
      source: "Personal source",
    };
    expect(
      changeContinuingEducation(
        db,
        "u1",
        { action: "plan", id, plan, expectedRevision: 0 },
        now,
      ),
    ).toEqual({ ok: true });
    expect(
      changeContinuingEducation(
        db,
        "u1",
        { action: "plan", id, plan, expectedRevision: 0 },
        now,
      ),
    ).toMatchObject({ status: 409 });
    expect(
      changeContinuingEducation(
        db,
        "u2",
        { action: "deletePlan", id, expectedRevision: 1 },
        now,
      ),
    ).toMatchObject({ status: 409 });
    expect(
      changeContinuingEducation(
        db,
        "u1",
        { action: "deletePlan", id, expectedRevision: 1 },
        now,
      ),
    ).toEqual({ ok: true });
    expect(db.ceEntries).toEqual([record]);
    expect(db.cePlans).toEqual([]);
    const nextId = "3466ca70-83e8-4d74-b79a-d1ac199e1e73";
    expect(
      changeContinuingEducation(
        db,
        "u1",
        { action: "plan", id: nextId, plan, expectedRevision: 0 },
        now,
      ),
    ).toEqual({ ok: true });
    expect(
      changeContinuingEducation(
        db,
        "u1",
        { action: "deletePlan", id, expectedRevision: 1 },
        now,
      ),
    ).toMatchObject({ status: 409 });
    expect(db.cePlans[0].id).toBe(nextId);
  });
  it("quotes CSV and blocks formula execution in every user-entered cell", () => {
    const csv = ceCsv([
      {
        ...record,
        title: '=HYPERLINK("bad")',
        provider: " \t+formula",
        notes: 'Line one\n"Line two", text',
        documentation: "@SUM(1)",
      },
    ]);
    expect(csv).toContain('"\'=HYPERLINK(""bad"")"');
    expect(csv).toContain('"\' \t+formula"');
    expect(csv).toContain('"\'@SUM(1)"');
    expect(csv).toContain('"Line one\n""Line two"", text"');
    expect(csv).not.toContain("u1");
  });
});
