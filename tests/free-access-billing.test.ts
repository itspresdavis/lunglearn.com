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
import {
  PLANS,
  LEARNING_ACCESS_POLICY,
  canAccess,
  resolveEntitlement,
} from "@/lib/entitlements";
import { monthlyRecurringRevenueCents } from "@/lib/finance";
import {
  patchFromSubscription,
  stripeClient,
  validStudentPlusPrice,
  validProfessionalPlusPrice,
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
  it("keeps historical billing identifiers while all learning is free and checkout is closed", () => {
    expect(Object.keys(PLANS)).toEqual([
      "free",
      "student_plus",
      "professional_plus",
    ]);
    expect(LEARNING_ACCESS_POLICY).toEqual({
      membershipRequired: false,
      checkoutEnabled: false,
    });
    expect(PLANS.student_plus.annualCents).toBe(4500);
    expect(PLANS.professional_plus.annualCents).toBe(2000);
    expect(documents().every((item) => item.access === "free")).toBe(true);
  });
  it.each([
    "free",
    "individual_premium",
    "professional_premium",
    "institutional",
  ] as const)(
    "gives %s all learning capabilities without a membership requirement",
    (entitlement) => {
      for (const access of ["free", "premium", "professional_plus"] as const)
        expect(canAccess(entitlement, access)).toBe(true);
    },
  );
  it("rejects unknown capability names instead of granting account or administrator permissions", () => {
    expect(canAccess("free", "admin" as never)).toBe(false);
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

describe("professional annual access safeguards", () => {
  const professionalPrice = {
    ...price,
    id: "price_professional",
    unit_amount: 2000,
  } as Stripe.Price;
  const professionalSubscription = {
    ...subscription,
    metadata: {
      userId: "user_test",
      plan: "professional_plus",
    } as Stripe.Metadata,
    items: {
      ...subscription.items,
      data: [{ ...subscription.items.data[0], price: professionalPrice }],
    },
  } as Stripe.Subscription;

  it("accepts the $20 annual test price but rejects the student price", () => {
    expect(validProfessionalPlusPrice(professionalPrice)).toBe(true);
    expect(validProfessionalPlusPrice(price)).toBe(false);
    expect(validStudentPlusPrice(professionalPrice)).toBe(false);
  });

  it("preserves a professional billing classification while learning is free for everyone", () => {
    const patch = patchFromSubscription(
      professionalSubscription,
      price.id,
      professionalPrice.id,
    );
    expect(patch).toMatchObject({
      plan: "professional_plus",
      priceCents: 2000,
      billingMode: "test",
    });
    const entitlement = resolveEntitlement({
      plan: "professional_plus",
      subscriptionStatus: "active",
      verificationStatus: "none",
      periodEndsAt: "2030-01-01",
      now: "2026-11-29",
    });
    expect(entitlement).toBe("professional_premium");
    expect(canAccess(entitlement, "professional_plus")).toBe(true);
    expect(canAccess(entitlement, "premium")).toBe(true);
    expect(canAccess("individual_premium", "professional_plus")).toBe(true);
  });

  it("rejects mismatched product, wrong metadata, and past-due access", () => {
    expect(
      patchFromSubscription(professionalSubscription, price.id),
    ).toBeNull();
    expect(
      patchFromSubscription(
        {
          ...professionalSubscription,
          metadata: { userId: "user_test", plan: "student_plus" },
        },
        price.id,
        professionalPrice.id,
      ),
    ).toBeNull();
    expect(
      resolveEntitlement({
        plan: "professional_plus",
        subscriptionStatus: "past_due",
        verificationStatus: "none",
        periodEndsAt: "2030-01-01",
        now: "2026-11-29",
      }),
    ).toBe("free");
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
      reviewedVersion: 1,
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
  it("blocks publication and indexing when human approval does not match the current version", () => {
    const item = reviewed();
    item.editorial.status = "published";
    item.editorial.publishedOn = "2026-11-29";
    expect(isIndexable(item)).toBe(true);
    item.editorial.version = 2;
    expect(isIndexable(item)).toBe(false);
    item.editorial.status = "approved";
    expect(transition(item, "published", "2026-11-29").ok).toBe(false);
    expect(publishBlockers(item).join(" ")).toContain(
      "current positive integer content version",
    );
    item.editorial.reviewedVersion = 2;
    expect(transition(item, "published", "2026-11-29").ok).toBe(true);
  });
  it.each([undefined, 0, -1, 1.5, NaN])(
    "rejects an invalid or missing reviewed version %s",
    (value) => {
      const item = reviewed();
      item.editorial.version = value ?? 1;
      item.editorial.reviewedVersion = value;
      expect(publishBlockers(item).join(" ")).toContain(
        "current positive integer content version",
      );
    },
  );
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
  it.each([null, "2026-02-30", "2025-12-31", "2098-01-01"])(
    "removes an impossible publication date %s from indexing",
    (date) => {
      const item = reviewed();
      item.editorial.status = "published";
      item.editorial.publishedOn = date;
      expect(isIndexable(item, new Date("2026-12-02T00:00:00Z"))).toBe(false);
    },
  );
  it("blocks the published transition before review or credential verification", () => {
    const item = reviewed();
    item.editorial.reviewer!.verifiedOn = "2026-10-01";
    expect(transition(item, "published", "2026-02-30").ok).toBe(false);
    expect(transition(item, "published", "2026-01-01").ok).toBe(false);
    expect(transition(item, "published", "2026-10-01").ok).toBe(true);
  });
  it.each([
    "https://",
    "https:///example.org",
    "https://user@example.org",
    "http://example.org",
  ])("rejects a malformed or unsafe HTTPS evidence URL %s", (url) => {
    const item = reviewed();
    item.editorial.reviewEvidenceUrl = url;
    item.references[0].url = url;
    expect(publishBlockers(item)).toEqual([
      expect.stringContaining("https source URL"),
      expect.stringContaining("approval evidence"),
    ]);
  });
});
