export type MoneySubscription = {
  plan: "student_plus" | "student" | "standard" | "institutional";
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
          subscription.plan === "student_plus"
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

export const MONTHLY_PROFIT_TARGET_CENTS = 500_000;

export type ScenarioInput = {
  studentSubscribers: number;
  monthlyChurn: number;
  processingRate: number;
  fixedExpenseCents: number;
};

export function scenarioMonth(input: ScenarioInput): {
  revenueCents: number;
  processingCents: number;
  profitCents: number;
  label: "projection";
} {
  const revenueCents = (input.studentSubscribers * 4500) / 12;
  const processingCents = Math.round(
    (input.studentSubscribers * (4500 * input.processingRate + 30)) / 12,
  );
  const retained = Math.round(revenueCents * (1 - input.monthlyChurn));
  return {
    revenueCents,
    processingCents,
    profitCents: retained - processingCents - input.fixedExpenseCents,
    label: "projection",
  };
}

export type FinanceSummary = {
  recurringCents: number;
  actualExpenseCents: number;
  estimatedFeeCents: number;
  activeStudents: number;
  activeStandard: number;
};
