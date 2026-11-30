import { apiHandler } from "@/server/api-handler";
import { readBody } from "@/server/request-body";
import { schemas } from "@/server/request-schemas";
import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/http";
import { currentSession } from "@/lib/session";
import {
  billingReturnOrigin,
  stripeClient,
  stripePriceId,
  validPaidPrice,
} from "@/lib/stripe-billing";
import { getStore } from "@/server/runtime-store";

export const POST = apiHandler(async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-site request rejected." },
      { status: 403 },
    );
  const session = await currentSession();
  if (!session)
    return NextResponse.json(
      { error: "Sign in before checkout." },
      { status: 401 },
    );
  const parsed = await readBody(request, schemas.checkout);
  if (parsed.response) return parsed.response;
  const plan = parsed.data?.plan;
  if (!plan)
    return NextResponse.json(
      { error: "Choose a supported plan." },
      { status: 400 },
    );
  const stripe = stripeClient();
  const priceId = stripePriceId(plan);
  const planLabel =
    plan === "student_plus" ? "Student Plus" : "Professional Plus";
  if (!stripe || !priceId)
    return NextResponse.json(
      {
        error: `${planLabel} test checkout is not configured. No charge was created.`,
      },
      { status: 503 },
    );
  const existing = session.subscription;
  if (
    existing?.stripeSubscriptionId &&
    (existing.billingMode !== "test" ||
      existing.status !== "canceled" ||
      Boolean(
        existing.periodEndsAt && Date.parse(existing.periodEndsAt) > Date.now(),
      ))
  )
    return NextResponse.json(
      {
        error:
          "This account already has a subscription. Manage it in billing; existing plans are not changed automatically.",
      },
      { status: 409 },
    );
  if (
    !(await getStore().consumeRate(
      `checkout:${session.user.id}`,
      5,
      60 * 60 * 1000,
    ))
  )
    return NextResponse.json(
      { error: "Too many checkout attempts. Try again later." },
      { status: 429 },
    );
  const price = await stripe.prices.retrieve(priceId);
  if (!validPaidPrice(price, plan))
    return NextResponse.json(
      {
        error: `Checkout requires the matching test-mode USD $${plan === "student_plus" ? 45 : 20} annual price. No charge was created.`,
      },
      { status: 503 },
    );
  const origin = billingReturnOrigin();
  const checkout = await stripe.checkout.sessions.create(
    {
      mode: "subscription",
      ...(existing?.stripeCustomerId && existing.billingMode === "test"
        ? { customer: existing.stripeCustomerId }
        : { customer_email: session.user.email }),
      client_reference_id: session.user.id,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}/account/billing?checkout=success`,
      cancel_url: `${origin}/pricing?checkout=cancelled`,
      metadata: { userId: session.user.id, plan },
      subscription_data: {
        metadata: { userId: session.user.id, plan },
      },
      allow_promotion_codes: false,
    },
    {
      idempotencyKey: `${plan.replace("_", "-")}:${session.user.id}:${Math.floor(Date.now() / 600_000)}`,
    },
  );
  return NextResponse.json({ url: checkout.url, mode: "test" });
});
