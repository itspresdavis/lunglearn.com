import { NextResponse } from "next/server";
import { limitedBody } from "@/server/request-body";
import { apiHandler } from "@/server/api-handler";
import {
  patchFromSubscription,
  stripeClient,
  stripePriceId,
  subscriptionIdFromEvent,
} from "@/lib/stripe-billing";
import { getStore } from "@/server/runtime-store";

export const POST = apiHandler(async function POST(request: Request) {
  const stripe = stripeClient();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const studentPriceId = stripePriceId("student_plus");
  const professionalPriceId = stripePriceId("professional_plus");
  if (!stripe || !secret || (!studentPriceId && !professionalPriceId))
    return NextResponse.json(
      { error: "Test webhook is not configured." },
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
  const subscriptionId = subscriptionIdFromEvent(event);
  if (!subscriptionId)
    return NextResponse.json({ received: true, ignored: true });
  // Retrieve current state to handle delayed/out-of-order notifications, including
  // invoice events whose metadata does not contain an application user ID.
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const patch = patchFromSubscription(
    subscription,
    studentPriceId,
    professionalPriceId,
  );
  if (!patch) return NextResponse.json({ received: true, ignored: true });
  const result = await getStore().applyStripeEvent({
    id: event.id,
    type: event.type,
    created: event.created,
    ...patch,
  });
  return NextResponse.json({ received: true, ...result });
});
