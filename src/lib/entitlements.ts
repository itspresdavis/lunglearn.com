/** Public education is free; only optional enhanced student tools are paid. */
export const PLANS = {
  free: {
    id: "free",
    name: "Free",
    annualCents: 0,
    summary:
      "Patient education, professional references, anatomy, calculators, foundational courses and basic study tools.",
  },
  student_plus: {
    id: "student_plus",
    name: "Student Plus",
    annualCents: 4500,
    summary:
      "Optional enhanced study tools, billed once per year. Essential education remains free.",
  },
} as const;

/** Legacy identifiers are retained for stored customer records, never offered at checkout. */
export type PlanId =
  keyof typeof PLANS | "student" | "standard" | "institutional";
export type AccessLevel = "free" | "premium";
export type Entitlement = "free" | "individual_premium" | "institutional";

export function canAccess(
  entitlement: Entitlement,
  access: AccessLevel,
  educator = false,
): boolean {
  if (educator) return true;
  return (
    access === "free" ||
    entitlement === "individual_premium" ||
    entitlement === "institutional"
  );
}

export function resolveEntitlement(input: {
  plan: PlanId;
  subscriptionStatus:
    "active" | "past_due" | "canceled" | "incomplete" | "none";
  verificationStatus: "none" | "pending" | "approved" | "expired" | "rejected";
  periodEndsAt: string | null;
  now: string;
}): Entitlement {
  const periodOpen = Boolean(
    input.periodEndsAt &&
    Date.parse(input.periodEndsAt) > Date.parse(input.now),
  );
  // A future billing period does not prove payment for an incomplete or delinquent subscription.
  if (!periodOpen || !["active", "canceled"].includes(input.subscriptionStatus))
    return "free";
  if (input.plan === "institutional") return "institutional";
  if (input.plan === "student_plus" || input.plan === "standard")
    return "individual_premium";
  if (
    input.plan === "student" &&
    ["approved", "expired"].includes(input.verificationStatus)
  )
    return "individual_premium";
  return "free";
}
