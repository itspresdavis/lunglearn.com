import type { Metadata } from "next";
import Link from "next/link";
import { PortalButton } from "@/components/account/billing";
import { currentSession } from "@/lib/session";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Previous billing records",
  robots: { index: false, follow: false },
};
export default async function BillingPage() {
  const session = await currentSession();
  if (!session)
    return (
      <section className="section wrap">
        <h1>Previous billing records</h1>
        <p>
          <Link href="/sign-in">Sign in to view your billing record</Link>
        </p>
      </section>
    );
  const recorded = session.subscription;
  const emptyRegistrationRecord =
    recorded?.plan === "student_plus" &&
    recorded.billingInterval === "year" &&
    recorded.status === "canceled" &&
    recorded.priceCents === 0 &&
    recorded.stripeCustomerId === null &&
    recorded.stripeSubscriptionId === null &&
    recorded.periodEndsAt === null &&
    recorded.standardPriceConsentAt === null &&
    recorded.verificationStatus === "none" &&
    recorded.billingMode === undefined &&
    recorded.stripeEventCreated === undefined &&
    recorded.cancelAtPeriodEnd === undefined;
  const sub = emptyRegistrationRecord ? null : recorded;
  const legacy =
    sub && !["student_plus", "professional_plus"].includes(sub.plan);
  return (
    <section className="section wrap reading">
      <h1>Previous billing records</h1>
      <p>
        Lung Learn’s learning resources are free. Any previous billing record is
        shown below for reference. Existing billing agreements are not changed
        or canceled automatically.
      </p>
      {sub ? (
        <dl className="facts">
          <div>
            <dt>Recorded plan</dt>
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
            <dt>Recorded renewal</dt>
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
        <p>No previous billing record.</p>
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
      ) : sub ? (
        <p>No test billing portal is connected.</p>
      ) : null}
      <p>
        <Link href="/pricing">Free access to learning resources</Link>
      </p>
    </section>
  );
}
