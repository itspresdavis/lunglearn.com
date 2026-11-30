import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import Stripe from "stripe";
const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  apply: vi.fn(),
  retrieve: vi.fn(),
  rate: vi.fn(),
  checkout: vi.fn(),
  price: vi.fn(),
}));
vi.mock("@/lib/session", () => ({ currentSession: mocks.session }));
vi.mock("@/server/runtime-store", () => ({
  getStore: () => ({ applyStripeEvent: mocks.apply, consumeRate: mocks.rate }),
}));
vi.mock("@/lib/stripe-billing", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/stripe-billing")>();
  const sdk = new Stripe("sk_test_fixture");
  return {
    ...actual,
    stripeClient: () => ({
      webhooks: sdk.webhooks,
      subscriptions: { retrieve: mocks.retrieve },
      prices: { retrieve: mocks.price },
      checkout: { sessions: { create: mocks.checkout } },
    }),
  };
});
import { POST as webhook } from "@/app/api/stripe/webhook/route";
import { POST as checkout } from "@/app/api/billing/checkout/route";
const price = {
  id: "price_annual",
  active: true,
  livemode: false,
  currency: "usd",
  unit_amount: 4500,
  type: "recurring",
  recurring: { interval: "year", interval_count: 1, usage_type: "licensed" },
};
const professionalPrice = {
  ...price,
  id: "price_professional",
  unit_amount: 2000,
};
const subscription = {
  id: "sub_test",
  livemode: false,
  customer: "cus_test",
  status: "active",
  metadata: { userId: "u1", plan: "student_plus" },
  cancel_at_period_end: false,
  items: { data: [{ price, quantity: 1, current_period_end: 1893456000 }] },
};
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_fixture_only");
  vi.stubEnv("STRIPE_PRICE_STUDENT_PLUS_ANNUAL", "price_annual");
  vi.stubEnv("STRIPE_PRICE_PROFESSIONAL_PLUS_ANNUAL", "price_professional");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://lunglearn.com");
  mocks.session.mockResolvedValue({
    user: { id: "u1", email: "fixture@example.test" },
    subscription: null,
  });
  mocks.rate.mockResolvedValue(true);
  mocks.retrieve.mockResolvedValue(subscription);
  mocks.price.mockResolvedValue(price);
  mocks.apply.mockResolvedValue({ duplicate: false });
  mocks.checkout.mockResolvedValue({ url: "https://checkout.stripe.com/test" });
});
afterEach(() => vi.unstubAllEnvs());
const request = (body: unknown, origin = "https://lunglearn.com") =>
  new Request("https://lunglearn.com/api/billing/checkout", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
function signed(livemode = false) {
  const payload = JSON.stringify({
    id: "evt_fixture",
    type: "customer.subscription.updated",
    livemode,
    created: 1795900000,
    data: { object: { id: "sub_test" } },
  });
  const signature = Stripe.webhooks.generateTestHeaderString({
    payload,
    secret: "whsec_fixture_only",
  });
  return new Request("https://lunglearn.com/api/stripe/webhook", {
    method: "POST",
    headers: { "stripe-signature": signature },
    body: payload,
  });
}
describe("billing HTTP boundaries", () => {
  it("rejects forged signatures before querying Stripe or the database", async () => {
    const response = await webhook(
      new Request("https://lunglearn.com/api/stripe/webhook", {
        method: "POST",
        headers: { "stripe-signature": "invalid" },
        body: "{}",
      }),
    );
    expect(response.status).toBe(400);
    expect(mocks.retrieve).not.toHaveBeenCalled();
    expect(mocks.apply).not.toHaveBeenCalled();
  });
  it("ignores a signed live event", async () => {
    expect(await (await webhook(signed(true))).json()).toMatchObject({
      ignored: true,
    });
    expect(mocks.apply).not.toHaveBeenCalled();
  });
  it("retrieves authoritative state and passes the event ID to durable deduplication", async () => {
    expect((await webhook(signed())).status).toBe(200);
    expect(mocks.retrieve).toHaveBeenCalledWith("sub_test");
    expect(mocks.apply).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "evt_fixture",
        userId: "u1",
        plan: "student_plus",
        priceCents: 4500,
        billingMode: "test",
      }),
    );
  });
  it("rejects cross-site checkout", async () => {
    expect(
      (
        await checkout(
          request({ plan: "student_plus" }, "https://evil.example"),
        )
      ).status,
    ).toBe(403);
    expect(mocks.checkout).not.toHaveBeenCalled();
  });
  it("requires authentication", async () => {
    mocks.session.mockResolvedValue(null);
    expect((await checkout(request({ plan: "student_plus" }))).status).toBe(
      401,
    );
  });
  it("rejects obsolete plans", async () => {
    expect((await checkout(request({ plan: "standard" }))).status).toBe(400);
    expect(mocks.checkout).not.toHaveBeenCalled();
  });
  it("creates a separate $20 professional checkout without activating access", async () => {
    mocks.price.mockResolvedValue(professionalPrice);
    const response = await checkout(request({ plan: "professional_plus" }));
    expect(response.status).toBe(200);
    expect(mocks.checkout).toHaveBeenCalledWith(
      expect.objectContaining({
        line_items: [{ price: "price_professional", quantity: 1 }],
        subscription_data: {
          metadata: { userId: "u1", plan: "professional_plus" },
        },
      }),
      { idempotencyKey: expect.stringMatching(/^professional-plus:u1:/) },
    );
    expect(mocks.apply).not.toHaveBeenCalled();
  });

  it("rejects the $45 student price for a professional checkout", async () => {
    expect(
      (await checkout(request({ plan: "professional_plus" }))).status,
    ).toBe(503);
    expect(mocks.checkout).not.toHaveBeenCalled();
  });

  it("maps signed professional events to professional entitlements only", async () => {
    mocks.retrieve.mockResolvedValue({
      ...subscription,
      metadata: { userId: "u1", plan: "professional_plus" },
      items: {
        data: [
          {
            price: professionalPrice,
            quantity: 1,
            current_period_end: 1893456000,
          },
        ],
      },
    });
    expect((await webhook(signed())).status).toBe(200);
    expect(mocks.apply).toHaveBeenCalledWith(
      expect.objectContaining({
        plan: "professional_plus",
        priceCents: 2000,
        billingMode: "test",
      }),
    );
  });

  it("preserves legacy customer subscriptions", async () => {
    mocks.session.mockResolvedValue({
      user: { id: "u1" },
      subscription: { stripeSubscriptionId: "sub_legacy", status: "active" },
    });
    expect((await checkout(request({ plan: "student_plus" }))).status).toBe(
      409,
    );
    expect(mocks.checkout).not.toHaveBeenCalled();
  });
  it("validates the annual price before creating a session", async () => {
    mocks.price.mockResolvedValue({ ...price, unit_amount: 999 });
    expect((await checkout(request({ plan: "student_plus" }))).status).toBe(
      503,
    );
    expect(mocks.checkout).not.toHaveBeenCalled();
  });
  it("creates one annual test line item with idempotency and no automatic discount", async () => {
    expect((await checkout(request({ plan: "student_plus" }))).status).toBe(
      200,
    );
    expect(mocks.checkout).toHaveBeenCalledWith(
      expect.objectContaining({
        line_items: [{ price: "price_annual", quantity: 1 }],
        allow_promotion_codes: false,
        subscription_data: { metadata: { userId: "u1", plan: "student_plus" } },
      }),
      { idempotencyKey: expect.stringMatching(/^student-plus:u1:/) },
    );
    expect(mocks.apply).not.toHaveBeenCalled();
  });
});
