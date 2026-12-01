/** Current launch policy. Provider configuration cannot turn sales back on. */
export const LEARNING_ACCESS_POLICY = {
  membershipRequired: false,
  checkoutEnabled: false,
} as const;

/** Historical plan definitions remain for billing reconciliation, not sales. */
export const PLANS = {
  free: {
    id: "free",
    name: "Free",
    annualCents: 0,
    summary:
      "All available lessons, references, anatomy, calculators, practice and personal learning tools.",
  },
  student_plus: {
    id: "student_plus",
    name: "Student Plus",
    annualCents: 4500,
    summary:
      "Retained annual student membership record. New memberships are not offered.",
  },
  professional_plus: {
    id: "professional_plus",
    name: "Professional Plus",
    annualCents: 2000,
    summary:
      "Retained annual professional membership record. New memberships are not offered.",
  },
} as const;

/** Legacy identifiers are retained for stored customer records, never offered at checkout. */
export type PlanId =
  keyof typeof PLANS | "student" | "standard" | "institutional";
export type PaidPlanId = "student_plus" | "professional_plus";
export type AccessLevel = "free" | "premium" | "professional_plus";
export type Entitlement =
  "free" | "individual_premium" | "professional_premium" | "institutional";

export function canAccess(
  entitlement: Entitlement,
  access: AccessLevel,
  educator = false,
): boolean {
  // Free learning does not change recorded subscriptions, account roles or ownership.
  if (!LEARNING_ACCESS_POLICY.membershipRequired)
    return ["free", "premium", "professional_plus"].includes(access);
  if (educator) return true;
  if (access === "free") return true;
  if (entitlement === "individual_premium" || entitlement === "institutional")
    return true;
  return (
    access === "professional_plus" && entitlement === "professional_premium"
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
  if (input.plan === "professional_plus") return "professional_premium";
  if (
    input.plan === "student" &&
    ["approved", "expired"].includes(input.verificationStatus)
  )
    return "individual_premium";
  return "free";
}
