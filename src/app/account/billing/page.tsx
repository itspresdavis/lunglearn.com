import type { Metadata } from "next";
import Link from "next/link";
import { PortalButton } from "@/components/account/billing";
import { currentSession } from "@/lib/session";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Billing",
  robots: { index: false, follow: false },
};
export default async function BillingPage() {
  const session = await currentSession();
  if (!session)
    return (
      <section className="section wrap">
        <h1>Billing</h1>
        <p>
          <Link href="/sign-in">Sign in to view your billing record</Link>
        </p>
      </section>
    );
  const sub = session.subscription;
  const legacy =
    sub && !["student_plus", "professional_plus"].includes(sub.plan);
  return (
    <section className="section wrap reading">
      <h1>Billing</h1>
      <p>
        Checkout completion does not itself activate access. Your subscription
        status is confirmed by a verified Stripe webhook.
      </p>
      {sub ? (
        <dl className="facts">
          <div>
            <dt>Plan</dt>
            <dd>
              {legacy
                ? `Legacy ${sub.plan} (retained record)`
                : sub.plan === "professional_plus"
                  ? "Professional Plus"
                  : "Student Plus"}
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{sub.status}</dd>
          </div>
          <div>
            <dt>Recorded price</dt>
            <dd>
              ${(sub.priceCents / 100).toFixed(2)}
              {sub.billingInterval
                ? ` / ${sub.billingInterval}`
                : " (legacy interval not verified)"}
            </dd>
          </div>
          <div>
            <dt>Current period ends</dt>
            <dd>{sub.periodEndsAt ?? "No open period"}</dd>
          </div>
          <div>
            <dt>Renewal</dt>
            <dd>
              {sub.cancelAtPeriodEnd
                ? "Scheduled to end after this period"
                : sub.status === "active"
                  ? legacy
                    ? "Legacy renewal terms require billing review"
                    : `Automatic annual renewal for ${sub.plan === "professional_plus" ? "Professional Plus" : "Student Plus"}`
                  : "No active renewal confirmed"}
            </dd>
          </div>
        </dl>
      ) : (
        <p>No subscription record.</p>
      )}
      {legacy ? (
        <p>
          Existing customer data is preserved. This release does not migrate,
          reprice, or cancel legacy subscriptions. Contact the account owner
          before changing a legacy billing agreement.
        </p>
      ) : null}
      {sub?.billingMode === "test" && sub.stripeCustomerId ? (
        <PortalButton />
      ) : (
        <p>No test subscription is connected.</p>
      )}
      <p>
        <Link href="/pricing">Free education and memberships</Link>
      </p>
    </section>
  );
}
