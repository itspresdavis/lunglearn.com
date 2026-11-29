import { apiHandler } from "@/server/api-handler";
import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/http";
import { currentSession } from "@/lib/session";
import { billingReturnOrigin, stripeClient } from "@/lib/stripe-billing";

export const POST = apiHandler(async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-site request rejected." },
      { status: 403 },
    );
  const session = await currentSession();
  if (
    !session?.subscription?.stripeCustomerId ||
    session.subscription.billingMode !== "test"
  ) {
    return NextResponse.json(
      { error: "There is no billing customer on this account yet." },
      { status: 400 },
    );
  }
  const stripe = stripeClient();
  if (!stripe)
    return NextResponse.json(
      { error: "Billing portal is not configured. No change was made." },
      { status: 503 },
    );
  const configurationId = process.env.STRIPE_TEST_PORTAL_CONFIGURATION;
  if (!configurationId)
    return NextResponse.json(
      { error: "Test cancellation portal is not configured." },
      { status: 503 },
    );
  const configuration =
    await stripe.billingPortal.configurations.retrieve(configurationId);
  if (
    !configuration.active ||
    configuration.livemode ||
    configuration.features.subscription_update.enabled ||
    !configuration.features.subscription_cancel.enabled ||
    configuration.features.subscription_cancel.mode !== "at_period_end"
  )
    return NextResponse.json(
      {
        error:
          "The test portal must support cancellation at period end without plan changes.",
      },
      { status: 503 },
    );
  const origin = billingReturnOrigin();
  const portal = await stripe.billingPortal.sessions.create({
    customer: session.subscription.stripeCustomerId,
    return_url: `${origin}/account/billing`,
    configuration: configurationId,
  });
  return NextResponse.json({ url: portal.url });
});
