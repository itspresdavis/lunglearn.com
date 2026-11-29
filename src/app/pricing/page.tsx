import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutButtons } from "@/components/account/billing";
import { InquiryForm } from "@/components/account/inquiry-form";
import { PLANS } from "@/lib/entitlements";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Explore free respiratory education resources and check current membership availability.",
};

export default function PricingPage() {
  const billingAvailable = Boolean(
    process.env.STRIPE_SECRET_KEY &&
    process.env.STRIPE_PRICE_STUDENT &&
    process.env.STRIPE_PRICE_STANDARD,
  );
  if (!billingAvailable) {
    return (
      <section className="section wrap reading">
        <h1>Start with the public library.</h1>
        <p className="lede">
          Explore the thoracic atlas, career guides, school directory, and free
          learning resources. No payment details required.
        </p>
        <p className="actions">
          <Link className="btn" href="/atlas">
            Explore the atlas
          </Link>
          <Link className="btn-quiet" href="/academy">
            Browse lessons
          </Link>
        </p>
        <h2>Memberships are not available yet</h2>
        <p>
          Some resources are reserved for future membership plans. Checkout and
          student verification will open when memberships launch. No
          subscription can be purchased today.
        </p>
      </section>
    );
  }
  return (
    <section className="section wrap">
      <p className="kicker">Access</p>
      <h1>Pricing</h1>
      <div className="plans">
        {(["free", "student", "standard"] as const).map((id) => (
          <article key={id} className="plan">
            <h2>{PLANS[id].name}</h2>
            <p className="stat">
              {PLANS[id].monthlyCents === 0
                ? "$0"
                : `$${(PLANS[id].monthlyCents / 100).toFixed(2)}`}
              <span> / month</span>
            </p>
            <p>{PLANS[id].summary}</p>
          </article>
        ))}
      </div>
      <p>
        A verified student and a standard subscriber receive the same individual
        library. The price differs. When a student verification ends, the price
        does not rise unless the subscriber has agreed to the standard price.
        Otherwise the subscription is set to stop at the end of the paid period.
      </p>
      <p>
        Cancellation is done in the billing portal once Stripe is connected.
        Until then, checkout explains that no charge was created.
      </p>
      <CheckoutButtons />
      <p>
        <Link href="/account/verification">Student verification</Link> ·{" "}
        <Link href="/account/billing">Billing</Link>
      </p>
      <InquiryForm />
    </section>
  );
}
