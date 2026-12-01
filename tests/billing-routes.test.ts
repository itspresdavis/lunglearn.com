import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import Stripe from "stripe";
const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  apply: vi.fn(),
  retrieve: vi.fn(),
  rate: vi.fn(),
  checkout: vi.fn(),
  price: vi.fn(),
  portal: vi.fn(),
  portalConfig: vi.fn(),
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
      billingPortal: {
        configurations: { retrieve: mocks.portalConfig },
        sessions: { create: mocks.portal },
      },
    }),
  };
});
import { POST as webhook } from "@/app/api/stripe/webhook/route";
import { POST as checkout } from "@/app/api/billing/checkout/route";
import { POST as portal } from "@/app/api/billing/portal/route";
import { POST as verification } from "@/app/api/verification/route";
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
  vi.stubEnv("STRIPE_TEST_PORTAL_CONFIGURATION", "bpc_previous");
  mocks.portal.mockResolvedValue({ url: "https://billing.stripe.com/test" });
  mocks.portalConfig.mockResolvedValue({
    active: true,
    livemode: false,
    features: {
      subscription_update: { enabled: false },
      subscription_cancel: { enabled: true, mode: "at_period_end" },
    },
  });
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
  it.each([
    { plan: "student_plus" },
    { plan: "professional_plus" },
    { plan: "standard" },
    { plan: "free" },
    {},
    null,
  ])(
    "closes checkout without provider or account work for %j",
    async (body) => {
      mocks.session.mockRejectedValue(new Error("Account lookup must not run"));
      const response = await checkout(request(body));
      expect(response.status).toBe(410);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(await response.json()).toMatchObject({ code: "free_access" });
      expect(mocks.session).not.toHaveBeenCalled();
      expect(mocks.price).not.toHaveBeenCalled();
      expect(mocks.checkout).not.toHaveBeenCalled();
      expect(mocks.apply).not.toHaveBeenCalled();
      expect(mocks.rate).not.toHaveBeenCalled();
    },
  );
  it("does not parse malformed checkout payloads or offer sales when prices are configured", async () => {
    const response = await checkout(
      new Request("https://lunglearn.com/api/billing/checkout", {
        method: "POST",
        headers: {
          origin: "https://lunglearn.com",
          "content-type": "application/json",
        },
        body: "{invalid",
      }),
    );
    expect(response.status).toBe(410);
    expect(mocks.price).not.toHaveBeenCalled();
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

  it("leaves legacy billing records untouched when checkout is requested", async () => {
    const historical = {
      user: { id: "u1" },
      subscription: { stripeSubscriptionId: "sub_legacy", status: "active" },
    };
    mocks.session.mockResolvedValue(historical);
    expect((await checkout(request({ plan: "student_plus" }))).status).toBe(
      410,
    );
    expect(historical.subscription).toEqual({
      stripeSubscriptionId: "sub_legacy",
      status: "active",
    });
    expect(mocks.session).not.toHaveBeenCalled();
    expect(mocks.checkout).not.toHaveBeenCalled();
    expect(mocks.apply).not.toHaveBeenCalled();
  });
  it("keeps the historical cancellation portal bound to the authenticated customer's record", async () => {
    mocks.session.mockResolvedValue({
      user: { id: "u1" },
      subscription: { stripeCustomerId: "cus_owner", billingMode: "test" },
    });
    expect((await portal(request({ customer: "cus_other" }))).status).toBe(200);
    expect(mocks.portal).toHaveBeenCalledWith({
      customer: "cus_owner",
      return_url: "https://lunglearn.com/account/billing",
      configuration: "bpc_previous",
    });
    expect(mocks.checkout).not.toHaveBeenCalled();
  });
  it("does not open historical billing for guests or cross-site requests", async () => {
    mocks.session.mockResolvedValue(null);
    expect((await portal(request({}))).status).toBe(400);
    expect((await portal(request({}, "https://evil.example"))).status).toBe(
      403,
    );
    expect(mocks.portal).not.toHaveBeenCalled();
  });
  it.each([
    { active: false },
    { livemode: true },
    {
      features: {
        subscription_update: { enabled: true },
        subscription_cancel: { enabled: true, mode: "at_period_end" },
      },
    },
    {
      features: {
        subscription_update: { enabled: false },
        subscription_cancel: { enabled: false, mode: "immediately" },
      },
    },
  ])("rejects unsafe historical portal configuration %j", async (patch) => {
    mocks.session.mockResolvedValue({
      user: { id: "u1" },
      subscription: { stripeCustomerId: "cus_owner", billingMode: "test" },
    });
    const base = await mocks.portalConfig();
    mocks.portalConfig.mockResolvedValue({ ...base, ...patch });
    expect((await portal(request({}))).status).toBe(503);
    expect(mocks.portal).not.toHaveBeenCalled();
  });
  it("rejects new enrollment uploads without reading accounts or retaining documents", async () => {
    mocks.session.mockRejectedValue(new Error("Must not read account"));
    const response = await verification(
      request({ plan: "student", document: "synthetic" }),
    );
    expect(response.status).toBe(410);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect((await response.json()).error).toContain("not accepted or required");
    expect(
      (await verification(request({}, "https://evil.example"))).status,
    ).toBe(403);
    expect(mocks.session).not.toHaveBeenCalled();
    expect(mocks.apply).not.toHaveBeenCalled();
  });
});
