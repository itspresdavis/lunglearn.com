import { afterEach, describe, expect, it, vi } from "vitest";
import Stripe from "stripe";
import { documents, indexablePaths } from "@/lib/catalog";
import { anatomyRecords } from "@/content/anatomy";
import { patientGuides } from "@/content/patient-guides";
import { calculators } from "@/content/tools";
import {
  isIndexable,
  publishBlockers,
  transition,
  type Publishable,
} from "@/lib/editorial";
import { PLANS, resolveEntitlement } from "@/lib/entitlements";
import { monthlyRecurringRevenueCents } from "@/lib/finance";
import {
  patchFromSubscription,
  stripeClient,
  validStudentPlusPrice,
} from "@/lib/stripe-billing";

const price = {
  id: "price_annual",
  active: true,
  livemode: false,
  currency: "usd",
  unit_amount: 4500,
  type: "recurring",
  recurring: { interval: "year", interval_count: 1, usage_type: "licensed" },
} as Stripe.Price;
const subscription = {
  id: "sub_test",
  livemode: false,
  customer: "cus_test",
  status: "active",
  metadata: { userId: "user_test", plan: "student_plus" } as Stripe.Metadata,
  cancel_at_period_end: false,
  // Partial provider fixtures: include the list envelope used by Stripe responses.
  items: {
    object: "list",
    has_more: false,
    url: "/v1/subscription_items?subscription=sub_test",
    data: [
      {
        price,
        quantity: 1,
        current_period_end: 1893456000,
      } as Stripe.SubscriptionItem,
    ],
  },
} as Stripe.Subscription;
afterEach(() => vi.unstubAllEnvs());

describe("free essential education", () => {
  it("offers only free and $45 annual Student Plus", () => {
    expect(Object.keys(PLANS)).toEqual(["free", "student_plus"]);
    expect(PLANS.student_plus.annualCents).toBe(4500);
    expect(documents().every((item) => item.access === "free")).toBe(true);
  });
  it("keeps every patient guide and unreviewed calculator out of the sitemap", () => {
    const paths = indexablePaths();
    for (const guide of patientGuides) {
      expect(paths).not.toContain(`/patients/${guide.slug}`);
      expect(isIndexable(guide)).toBe(false);
    }
    expect(
      anatomyRecords.every((item) => item.editorial.status !== "published"),
    ).toBe(true);
    for (const calculator of calculators)
      expect(paths).not.toContain(`/calculators/${calculator.slug}`);
    expect(paths).toEqual(
      expect.arrayContaining([
        "/patients",
        "/students",
        "/professionals",
        "/editorial",
      ]),
    );
  });
});

describe("annual test-only billing", () => {
  it.each([
    { unit_amount: 499 },
    { currency: "eur" },
    { livemode: true },
    { active: false },
    { recurring: { ...price.recurring, interval: "month" } },
    { recurring: { ...price.recurring, interval_count: 2 } },
    { recurring: { ...price.recurring, usage_type: "metered" } },
  ])("rejects an incompatible price: %j", (change) =>
    expect(validStudentPlusPrice({ ...price, ...change } as Stripe.Price)).toBe(
      false,
    ),
  );
  it("accepts exactly $45 annually and maps the subscription item period", () => {
    expect(validStudentPlusPrice(price)).toBe(true);
    expect(patchFromSubscription(subscription, price.id)).toMatchObject({
      plan: "student_plus",
      priceCents: 4500,
      billingInterval: "year",
      billingMode: "test",
      periodEndsAt: "2030-01-01T00:00:00.000Z",
    });
  });
  it("keeps paid time on scheduled cancellation but revokes immediate cancellation", () => {
    expect(
      patchFromSubscription(
        { ...subscription, cancel_at_period_end: true },
        price.id,
      ),
    ).toMatchObject({
      status: "active",
      cancelAtPeriodEnd: true,
      periodEndsAt: "2030-01-01T00:00:00.000Z",
    });
    expect(
      patchFromSubscription({ ...subscription, status: "canceled" }, price.id),
    ).toMatchObject({ status: "canceled", periodEndsAt: null });
  });
  it.each(["incomplete", "past_due", "unpaid", "trialing"] as const)(
    "does not grant paid access for %s",
    (status) => {
      const patch = patchFromSubscription(
        { ...subscription, status },
        price.id,
      )!;
      expect(
        resolveEntitlement({
          plan: patch.plan,
          subscriptionStatus: patch.status,
          verificationStatus: "none",
          periodEndsAt: patch.periodEndsAt,
          now: "2026-11-29",
        }),
      ).toBe("free");
    },
  );
  it("rejects live subscriptions, unbound users, unexpected products, and quantities", () => {
    expect(
      patchFromSubscription({ ...subscription, livemode: true }, price.id),
    ).toBeNull();
    expect(
      patchFromSubscription({ ...subscription, metadata: {} }, price.id),
    ).toBeNull();
    expect(patchFromSubscription(subscription, "price_other")).toBeNull();
    expect(
      patchFromSubscription(
        {
          ...subscription,
          items: {
            ...subscription.items,
            data: [{ ...subscription.items.data[0], quantity: 2 }],
          },
        },
        price.id,
      ),
    ).toBeNull();
  });
  it("refuses live keys even when test mode is selected", () => {
    vi.stubEnv("STRIPE_BILLING_MODE", "test");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_fixture");
    expect(stripeClient()).toBeNull();
    vi.stubEnv("STRIPE_BILLING_MODE", "live");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_fixture");
    expect(stripeClient()).toBeNull();
  });
  it("normalizes annual revenue and excludes test money", () => {
    expect(
      monthlyRecurringRevenueCents([
        {
          plan: "student_plus",
          status: "active",
          priceCents: 4500,
          billingInterval: "year",
        },
      ]),
    ).toBe(375);
    expect(
      monthlyRecurringRevenueCents([
        {
          plan: "student_plus",
          status: "active",
          priceCents: 4500,
          billingMode: "test",
        },
      ]),
    ).toBe(0);
  });
});

describe("human clinical publication gate", () => {
  const reviewed = (): Publishable => ({
    references: [
      {
        title: "Fixture source",
        source: "Test only",
        url: "https://example.org/source",
      },
    ],
    editorial: {
      status: "approved",
      version: 1,
      contentClass: "clinical_education",
      author: "Test fixture",
      reviewer: {
        name: "Test fixture reviewer",
        credentials: "Test credentials — not a real endorsement",
        verifiedOn: "2026-01-01",
      },
      reviewedOn: "2026-01-01",
      reviewDueOn: "2099-01-01",
      reviewEvidenceUrl: "https://example.org/test-only-review",
      publishedOn: null,
      corrections: [],
    },
  });
  it("rejects automated-only formula approval", () => {
    expect(publishBlockers(calculators[0]).join(" ")).toContain(
      "named reviewer",
    );
    expect(transition(calculators[0], "approved", "2026-11-29").ok).toBe(false);
  });
  it.each(["reviewedOn", "reviewDueOn", "reviewEvidenceUrl"] as const)(
    "blocks a missing %s",
    (field) => {
      const item = reviewed();
      delete (item.editorial as unknown as Record<string, unknown>)[field];
      expect(publishBlockers(item)).not.toHaveLength(0);
    },
  );
  it("removes expired approval from indexing", () => {
    const item = reviewed();
    item.editorial.status = "published";
    item.editorial.reviewDueOn = "2020-01-01";
    expect(isIndexable(item)).toBe(false);
  });
  it("requires verified credentials and does not invent a review date", () => {
    const item = reviewed();
    delete item.editorial.reviewer!.verifiedOn;
    expect(transition(item, "published", "2026-11-29").ok).toBe(false);
    const draft = reviewed();
    draft.editorial.status = "clinical_review_required";
    draft.editorial.reviewedOn = null;
    expect(transition(draft, "approved", "2026-11-29").ok).toBe(false);
  });
  it("allows a fully documented human approval fixture to transition", () => {
    expect(transition(reviewed(), "published", "2026-11-29").ok).toBe(true);
  });
});
