import { z } from "zod";
import {
  CORRECTION_MESSAGE_LIMIT,
  correctionCategoryIds,
} from "@/lib/corrections";

const text = (max: number) => z.string().trim().min(1).max(max);
export const localHref = text(300).refine((value) => {
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\x00-\x20]/.test(value)
  )
    return false;
  try {
    return (
      new URL(value, "https://lunglearn.com").origin === "https://lunglearn.com"
    );
  } catch {
    return false;
  }
}, "Use a page path on Lung Learn.");
const date = z.iso.date();
const email = z.email().max(254);
const card = z.object({
  front: text(500),
  back: text(2000),
  sourceHref: localHref.nullable().optional(),
});
export const schemas = {
  register: z.object({ email, password: z.string().min(10).max(256) }),
  login: z.object({
    email: email.optional(),
    password: z.string().min(1).max(256).optional(),
    challenge: text(128).optional(),
    code: z
      .string()
      .regex(/^\d{6}$/)
      .optional(),
  }),
  study: z.discriminatedUnion("action", [
    z.object({ action: z.literal("note"), title: text(160), body: text(8000) }),
    z.object({
      action: z.literal("bookmark"),
      title: text(180),
      href: localHref,
    }),
    z.object({
      action: z.literal("card"),
      front: text(500),
      back: text(2000),
      sourceHref: localHref.nullable().optional(),
    }),
    z.object({
      action: z.literal("cards"),
      cards: z.array(card).min(1).max(40),
    }),
    z.object({
      action: z.literal("review"),
      cardId: text(128),
      expectedRevision: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
      grade: z.number().int().min(0).max(5),
    }),
    z.object({
      action: z.literal("practice"),
      attemptId: z.uuid(),
      items: z
        .array(
          z.object({
            questionId: text(40),
            questionVersion: z.number().int().positive(),
            selectedIndex: z.number().int().min(0).max(20).nullable(),
          }),
        )
        .min(1)
        .max(40)
        .refine(
          (items) =>
            new Set(items.map((item) => item.questionId)).size === items.length,
          "Each question may appear only once.",
        ),
    }),
    z.object({ action: z.literal("complete"), lessonSlug: text(120) }),
  ]),
  educators: z.discriminatedUnion("action", [
    z.object({ action: z.literal("create"), name: text(120) }),
    z.object({ action: z.literal("join"), code: text(32) }),
    z.object({
      action: z.literal("assign"),
      classroomId: text(128),
      title: text(160),
      href: localHref,
      dueOn: z.union([date, z.literal("")]).optional(),
    }),
    z.object({
      action: z.literal("inquiry"),
      organization: text(160),
      email,
      seats: z.number().int().min(1).max(5000).optional(),
      note: z.string().max(2000).optional(),
    }),
  ]),
  mfa: z.object({
    action: z.enum(["begin", "confirm"]),
    code: z
      .string()
      .regex(/^\d{6}$/)
      .optional(),
  }),
  consent: z.object({ consent: z.literal(true) }),
  checkout: z
    .object({ plan: z.enum(["student_plus", "professional_plus"]) })
    .strict(),
  reports: z.strictObject({
    id: z.uuid({ version: "v4" }),
    href: z.string().max(2000),
    category: z.enum(correctionCategoryIds),
    message: text(CORRECTION_MESSAGE_LIMIT).min(12),
  }),
  tutor: z.object({ question: text(1200).min(8) }),
  expense: z.object({
    category: text(80),
    cents: z.number().int().min(0).max(10_000_000_000),
    note: z.string().max(300).optional(),
    actual: z.boolean(),
  }),
  report: z.strictObject({ id: text(128) }),
  verificationFile: z.object({ verificationId: text(128) }),
  verificationDecision: z.object({
    verificationId: text(128),
    decision: z.enum(["approved", "rejected"]),
    enrollmentStart: date.optional(),
    enrollmentEnd: date.optional(),
    evidenceHasDates: z.boolean(),
  }),
  attestation: z
    .object({ institution: text(160), email, start: date, end: date })
    .refine(
      (input) => input.end > input.start,
      "Enrollment must end after it starts.",
    ),
};
