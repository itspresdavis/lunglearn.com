import Stripe from "stripe";
import { PLANS, type PaidPlanId } from "@/lib/entitlements";
import type { Subscription } from "@/server/store-model";

/** This release is test-only. A live key can never create or modify a charge. */
export function stripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (
    process.env.STRIPE_BILLING_MODE !== "test" ||
    !key?.startsWith("sk_test_")
  )
    return null;
  return new Stripe(key, { maxNetworkRetries: 2, timeout: 15_000 });
}

export function stripePriceId(
  plan: PaidPlanId = "student_plus",
): string | null {
  return (
    (plan === "student_plus"
      ? process.env.STRIPE_PRICE_STUDENT_PLUS_ANNUAL
      : process.env.STRIPE_PRICE_PROFESSIONAL_PLUS_ANNUAL) || null
  );
}

export function validPaidPrice(
  price: Stripe.Price,
  plan: PaidPlanId,
  requireActive = true,
): boolean {
  return (
    (!requireActive || price.active) &&
    !price.livemode &&
    price.currency === "usd" &&
    price.unit_amount === PLANS[plan].annualCents &&
    price.type === "recurring" &&
    price.recurring?.interval === "year" &&
    price.recurring.interval_count === 1 &&
    price.recurring.usage_type === "licensed"
  );
}

export function validStudentPlusPrice(
  price: Stripe.Price,
  requireActive = true,
): boolean {
  return validPaidPrice(price, "student_plus", requireActive);
}

export function validProfessionalPlusPrice(
  price: Stripe.Price,
  requireActive = true,
): boolean {
  return validPaidPrice(price, "professional_plus", requireActive);
}

export type BillingPatch = {
  userId: string;
  plan: PaidPlanId;
  status: Subscription["status"];
  priceCents: number;
  customerId: string;
  subscriptionId: string;
  periodEndsAt: string | null;
  billingInterval: "year";
  cancelAtPeriodEnd: boolean;
  billingMode: "test";
};

/** Derive access from a retrieved subscription, never from a browser redirect. */
export function patchFromSubscription(
  subscription: Stripe.Subscription,
  studentPriceId: string | null,
  professionalPriceId: string | null = null,
): BillingPatch | null {
  const item = subscription.items.data[0];
  const userId = subscription.metadata.userId;
  const plan = subscription.metadata.plan;
  if (plan !== "student_plus" && plan !== "professional_plus") return null;
  const expectedPriceId =
    plan === "student_plus" ? studentPriceId : professionalPriceId;
  const price = item?.price;
  if (
    subscription.livemode ||
    !userId ||
    !expectedPriceId ||
    subscription.items.data.length !== 1 ||
    item.quantity !== 1 ||
    !price ||
    price.id !== expectedPriceId ||
    !validPaidPrice(price, plan, false)
  )
    return null;
  const end = item.current_period_end;
  return {
    userId,
    plan,
    priceCents: PLANS[plan].annualCents,
    status:
      subscription.status === "active"
        ? "active"
        : subscription.status === "past_due"
          ? "past_due"
          : subscription.status === "canceled"
            ? "canceled"
            : "incomplete",
    customerId:
      typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer.id,
    subscriptionId: subscription.id,
    // An immediately canceled subscription has no remaining access. A scheduled
    // cancellation stays active until its paid period ends in Stripe.
    periodEndsAt:
      subscription.status === "canceled" || !end
        ? null
        : new Date(end * 1000).toISOString(),
    billingInterval: "year",
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    billingMode: "test",
  };
}

/** Unsupported events and live-mode events cannot mutate this test integration. */
export function subscriptionIdFromEvent(event: Stripe.Event): string | null {
  if (event.livemode !== false) return null;
  if (
    [
      "customer.subscription.created",
      "customer.subscription.updated",
      "customer.subscription.deleted",
    ].includes(event.type)
  )
    return (event.data.object as Stripe.Subscription).id;
  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const value = (event.data.object as Stripe.Checkout.Session).subscription;
    return typeof value === "string" ? value : (value?.id ?? null);
  }
  if (
    [
      "invoice.paid",
      "invoice.payment_failed",
      "invoice.payment_action_required",
    ].includes(event.type)
  ) {
    const value = (event.data.object as Stripe.Invoice).parent
      ?.subscription_details?.subscription;
    return typeof value === "string" ? value : (value?.id ?? null);
  }
  return null;
}

export function billingReturnOrigin(): string {
  const url = new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://lunglearn.com",
  );
  if (
    url.protocol !== "https:" &&
    !["localhost", "127.0.0.1"].includes(url.hostname)
  )
    throw new Error("Billing return URL requires HTTPS.");
  return url.origin;
}
