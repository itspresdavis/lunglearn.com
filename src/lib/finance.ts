/** Money figures are integer cents except where monthly annualized averages require fractions. */
export type MoneySubscription = {
  plan:
    | "student_plus"
    | "professional_plus"
    | "student"
    | "standard"
    | "institutional";
  billingInterval?: "year" | "month";
  billingMode?: "test" | "live";
  status: "active" | "past_due" | "canceled" | "incomplete";
  priceCents: number;
};

export type Ledger = {
  collectedCents: number;
  refundedCents: number;
  processingFeesCents: number;
  expenseCents: number;
};

export function monthlyRecurringRevenueCents(
  subscriptions: MoneySubscription[],
): number {
  return subscriptions
    .filter(
      (subscription) =>
        subscription.status === "active" && subscription.billingMode !== "test",
    )
    .reduce(
      (sum, subscription) =>
        sum +
        subscription.priceCents /
          (subscription.billingInterval === "year" ||
          ["student_plus", "professional_plus"].includes(subscription.plan)
            ? 12
            : 1),
      0,
    );
}

export function annualRecurringRevenueCents(
  subscriptions: MoneySubscription[],
): number {
  return monthlyRecurringRevenueCents(subscriptions) * 12;
}

/** Planning assumption from Stripe's published domestic online card rate. Not an invoice. */
export function estimatedCardProcessingFeeCents(amountCents: number): number {
  if (amountCents <= 0) return 0;
  return Math.round(amountCents * 0.029) + 30;
}

export function operatingProfitCents(ledger: Ledger): number {
  return (
    ledger.collectedCents -
    ledger.refundedCents -
    ledger.processingFeesCents -
    ledger.expenseCents
  );
}

/** Historical operating-profit benchmark, distinct from the new take-home goal. */
export const MONTHLY_PROFIT_TARGET_CENTS = 500_000;
export const MONTHLY_TAKE_HOME_TARGET_CENTS = 300_000;

export type FreeAccessScenario = {
  monthlyPageviews: number;
  eligiblePercent: number;
  eligiblePageRpmCents: number;
  sponsorshipCents: number;
  monthlyExpenseCents: number;
};

/** Illustrative pre-tax economics; inputs do not represent measured traffic or revenue. */
export function freeAccessScenario(input: FreeAccessScenario) {
  const values = Object.values(input);
  if (
    values.some((value) => !Number.isFinite(value) || value < 0) ||
    !Number.isSafeInteger(input.monthlyPageviews) ||
    ![
      input.eligiblePageRpmCents,
      input.sponsorshipCents,
      input.monthlyExpenseCents,
    ].every(Number.isSafeInteger) ||
    input.eligiblePercent > 100 ||
    input.monthlyPageviews > 100_000_000 ||
    [
      input.eligiblePageRpmCents,
      input.sponsorshipCents,
      input.monthlyExpenseCents,
    ].some((value) => value > 100_000_000)
  ) {
    return null;
  }
  const eligiblePageviews =
    input.monthlyPageviews * (input.eligiblePercent / 100);
  const advertisingCents = Math.round(
    (eligiblePageviews * input.eligiblePageRpmCents) / 1000,
  );
  return {
    eligiblePageviews,
    advertisingCents,
    sitewideRpmCents:
      input.monthlyPageviews === 0
        ? null
        : (advertisingCents * 1000) / input.monthlyPageviews,
    operatingProfitCents:
      advertisingCents + input.sponsorshipCents - input.monthlyExpenseCents,
  };
}

export type ScenarioInput = {
  studentSubscribers: number;
  professionalSubscribers?: number;
  monthlyChurn: number;
  processingRate: number;
  billingRate?: number;
  fixedExpenseCents: number;
  adPageviews?: number;
  adPageRpmCents?: number;
  sponsorRevenueCents?: number;
  taxReserveRate?: number;
};

/**
 * Prospective next-month economics. Active subscriptions are reduced by assumed
 * churn with no replacement signups. RPM is cents per 1,000 ad-supported
 * pageviews. Neither traffic, sponsorship, nor taxable income is guaranteed.
 */
export function scenarioMonth(input: ScenarioInput): {
  revenueCents: number;
  subscriptionRevenueCents: number;
  advertisingRevenueCents: number;
  processingCents: number;
  profitCents: number;
  takeHomeCents: number;
  label: "projection";
} {
  const bounded = (n: number, min: number, max: number) =>
    Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
  const retain = 1 - bounded(input.monthlyChurn, 0, 1);
  const students = bounded(input.studentSubscribers, 0, 1_000_000) * retain;
  const professionals =
    bounded(input.professionalSubscribers ?? 0, 0, 1_000_000) * retain;
  const processingRate = bounded(input.processingRate, 0, 1);
  const billingRate = bounded(input.billingRate ?? 0.007, 0, 1);
  const studentCents = 4500;
  const professionalCents = 2000;
  const subscriptionRevenueCents =
    (students * studentCents + professionals * professionalCents) / 12;
  const advertisingRevenueCents =
    (bounded(input.adPageviews ?? 0, 0, 100_000_000) *
      bounded(input.adPageRpmCents ?? 0, 0, 100_000)) /
    1000;
  const processingCents = Math.round(
    (students * (studentCents * (processingRate + billingRate) + 30) +
      professionals *
        (professionalCents * (processingRate + billingRate) + 30)) /
      12,
  );
  const revenueCents = Math.round(
    subscriptionRevenueCents +
      advertisingRevenueCents +
      bounded(input.sponsorRevenueCents ?? 0, 0, 100_000_000),
  );
  const profitCents =
    revenueCents -
    processingCents -
    bounded(input.fixedExpenseCents, 0, 100_000_000);
  const takeHomeCents = Math.round(
    Math.max(0, profitCents) *
      (1 - bounded(input.taxReserveRate ?? 0.35, 0, 1)),
  );
  return {
    revenueCents,
    subscriptionRevenueCents: Math.round(subscriptionRevenueCents),
    advertisingRevenueCents: Math.round(advertisingRevenueCents),
    processingCents,
    profitCents,
    takeHomeCents,
    label: "projection",
  };
}

export type FinanceSummary = {
  recurringCents: number;
  actualExpenseCents: number;
  estimatedFeeCents: number;
  activeStudents: number;
  activeProfessionals: number;
  activeStandard: number;
};
