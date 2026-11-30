import { z } from "zod";

const date = z.iso.date();
const text = (length: number) => z.string().trim().max(length);
const credits = z.number().finite().min(0.01).max(1000).multipleOf(0.01);
export const ceEntrySchema = z
  .strictObject({
    title: text(180).min(1),
    provider: text(180).min(1),
    completedOn: date,
    credits,
    category: text(100).min(1),
    documentation: text(500),
    expiresOn: date.nullable(),
    notes: text(2000),
  })
  .refine((value) => !value.expiresOn || value.expiresOn >= value.completedOn, {
    message: "Expiration cannot precede completion.",
    path: ["expiresOn"],
  });
export const cePlanSchema = z
  .strictObject({
    label: text(180).min(1),
    startsOn: date,
    renewsOn: date,
    requiredCredits: credits,
    source: text(500).min(1),
  })
  .refine((value) => value.renewsOn >= value.startsOn, {
    message: "Renewal must follow the start of the cycle.",
    path: ["renewsOn"],
  });
export type CeEntryInput = z.infer<typeof ceEntrySchema>;
export type CePlanInput = z.infer<typeof cePlanSchema>;
export type CeEntry = CeEntryInput & {
  id: string;
  userId: string;
  revision: number;
  updatedAt: string;
};
export type CePlan = CePlanInput & {
  id: string;
  userId: string;
  revision: number;
  updatedAt: string;
};
export const ceActionSchema = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("save"),
    id: z.uuid(),
    expectedRevision: z.number().int().min(0),
    entry: ceEntrySchema,
  }),
  z.strictObject({
    action: z.literal("delete"),
    id: z.uuid(),
    expectedRevision: z.number().int().min(1),
  }),
  z.strictObject({
    action: z.literal("plan"),
    id: z.uuid(),
    expectedRevision: z.number().int().min(0),
    plan: cePlanSchema,
  }),
  z.strictObject({
    action: z.literal("deletePlan"),
    id: z.uuid(),
    expectedRevision: z.number().int().min(1),
  }),
]);
export type CeAction = z.infer<typeof ceActionSchema>;
export const CE_ENTRY_LIMIT = 500;

/** A personal tally, not credential eligibility or a jurisdiction rules engine. */
export function ceSummary(
  entries: CeEntry[],
  plan: CePlan | null,
  today: string,
) {
  if (!plan) return null;
  const eligible = entries.filter(
    (entry) =>
      entry.completedOn >= plan.startsOn &&
      entry.completedOn <= plan.renewsOn &&
      entry.completedOn <= today &&
      (!entry.expiresOn || entry.expiresOn >= plan.renewsOn),
  );
  const completed =
    eligible.reduce((sum, entry) => sum + Math.round(entry.credits * 100), 0) /
    100;
  return {
    completed,
    remaining: Math.max(
      0,
      Math.round((plan.requiredCredits - completed) * 100) / 100,
    ),
    included: eligible.length,
    overdue: today > plan.renewsOn,
  };
}

/** Quote CSV and neutralize spreadsheet formulas, including leading control characters. */
function csvCell(value: string | number) {
  let text = String(value);
  if (/^[\s\u0000-\u001f]*[=+@-]/u.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}
export function ceCsv(entries: CeEntry[]) {
  return (
    [
      [
        "Course title",
        "Provider",
        "Completed on",
        "Credits",
        "Category",
        "Documentation reference",
        "Expires on",
        "Notes",
      ],
      ...entries.map((entry) => [
        entry.title,
        entry.provider,
        entry.completedOn,
        entry.credits,
        entry.category,
        entry.documentation,
        entry.expiresOn ?? "",
        entry.notes,
      ]),
    ]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n") + "\r\n"
  );
}
