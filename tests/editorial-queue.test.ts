import { describe, expect, it } from "vitest";
import { editorialQueue } from "@/lib/editorial-queue";
import type { EditorialRecord } from "@/lib/editorial";
import type { PublicationRecord } from "@/lib/publication-records";

const today = new Date("2026-12-03T00:00:00Z");

const verified: EditorialRecord = {
  status: "published",
  version: 2,
  reviewedVersion: 2,
  contentClass: "clinical_education",
  author: "Editorial desk",
  reviewer: {
    name: "Fixture reviewer",
    credentials: "RRT",
    verifiedOn: "2026-12-01",
  },
  reviewedOn: "2026-12-01",
  publishedOn: "2026-12-02",
  reviewDueOn: "2027-12-01",
  reviewEvidenceUrl: "https://example.test/evidence",
  corrections: [],
};

function record(
  title: string,
  href: string,
  editorial = verified,
): PublicationRecord {
  return {
    title,
    href,
    item: {
      editorial,
      references: [
        {
          title: "Fixture source",
          source: "Fixture authors",
          url: "https://example.test/source",
        },
      ],
    },
  };
}

describe("editorial inventory", () => {
  it("counts eligibility rather than accepting raw approval or publication labels", () => {
    const records = [
      record("Ready", "/academy/course/ready", {
        ...verified,
        status: "approved",
      }),
      record("Stale", "/academy/course/stale", { ...verified, version: 3 }),
      record("Published", "/patients/published"),
      record("Retired", "/patients/retired", {
        ...verified,
        status: "archived",
      }),
    ];
    const queue = editorialQueue(records, { state: "pending" }, today);
    expect(queue.counts).toEqual({
      pending: 1,
      ready: 1,
      published: 1,
      archived: 1,
    });
    expect(queue.clinicalPublished).toBe(1);
    expect(queue.clinicalTotal).toBe(3);
    expect(queue.entries.map(({ href }) => href)).toEqual([
      "/academy/course/stale",
    ]);
  });

  it("paginates safely, with bounded input and filter-based counts", () => {
    const records = Array.from({ length: 25 }, (_, index) =>
      record(`Guide ${index}`, `/patients/guide-${index}`),
    );
    const queue = editorialQueue(
      records,
      { page: "99", group: "patients" },
      today,
    );
    expect(queue).toMatchObject({
      page: 2,
      totalPages: 2,
      total: 25,
      first: 20,
    });
    expect(queue.entries).toHaveLength(5);
    expect(
      editorialQueue(
        records,
        {
          q: ["Guide 1", "Guide 2"],
          group: "unknown",
          state: "unknown",
          page: "-1",
        },
        today,
      ),
    ).toMatchObject({ query: "", group: "", state: "", page: 1, total: 25 });
    expect(
      editorialQueue(records, { q: "GUIDE 24", group: "patients" }, today)
        .entries,
    ).toHaveLength(1);
  });
});
