import { limitedBody } from "@/server/request-body";
import { apiHandler } from "@/server/api-handler";
import { NextResponse } from "next/server";
import { renewalDecision } from "@/lib/billing-policy";
import { currentSession } from "@/lib/session";
import { patchFromStripeEvent, stripeClient } from "@/lib/stripe-billing";
import { getStore } from "@/server/runtime-store";

export const POST = apiHandler(async function POST(request: Request) {
  const stripe = stripeClient();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret)
    return NextResponse.json(
      { error: "Webhook is not configured." },
      { status: 503 },
    );
  const signature = request.headers.get("stripe-signature");
  if (!signature)
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  let payload: string;
  try {
    payload = new TextDecoder().decode(await limitedBody(request, 1_000_000));
  } catch {
    return NextResponse.json(
      { error: "Webhook payload is too large." },
      { status: 413 },
    );
  }
  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch {
    return NextResponse.json(
      { error: "Signature verification failed." },
      { status: 400 },
    );
  }
  const patch = patchFromStripeEvent(event);
  if (!patch) return NextResponse.json({ received: true, ignored: true });
  const store = getStore();
  const existing = await store.subscriptionFor(patch.userId);
  if (
    existing &&
    existing.plan === "student" &&
    patch.priceCents !== undefined &&
    patch.priceCents > existing.priceCents &&
    existing.priceCents > 0 &&
    !existing.standardPriceConsentAt
  ) {
    const decision = renewalDecision({
      plan: "student",
      verificationActive: existing.verificationStatus === "approved",
      standardPriceConsentAt: null,
    });
    if (patch.subscriptionId) {
      // Persist only after the idempotent external action succeeds. A failure
      // returns 500 so Stripe retries instead of silently abandoning protection.
      await stripe.subscriptions.update(
        patch.subscriptionId,
        { cancel_at_period_end: true },
        { idempotencyKey: `price-protection:${event.id}` },
      );
    }
    await store.applyStripeEvent({
      id: event.id,
      type: event.type,
      userId: patch.userId,
      status: "canceled",
      priceCents: decision.priceCents,
      customerId: patch.customerId,
      subscriptionId: patch.subscriptionId,
      periodEndsAt: patch.periodEndsAt,
    });
    return NextResponse.json({ received: true, heldPrice: true });
  }
  await store.applyStripeEvent({ id: event.id, type: event.type, ...patch });
  return NextResponse.json({ received: true });
});

export const GET = apiHandler(async function GET() {
  const session = await currentSession();
  if (!session || session.user.role !== "admin")
    return NextResponse.json({ error: "Not available." }, { status: 404 });
  return NextResponse.json({
    configured: Boolean(
      process.env.STRIPE_WEBHOOK_SECRET && process.env.STRIPE_SECRET_KEY,
    ),
  });
});
