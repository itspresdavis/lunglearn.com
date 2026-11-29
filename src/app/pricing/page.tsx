import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutButtons } from "@/components/account/billing";
import { stripeClient, stripePriceId } from "@/lib/stripe-billing";

export const metadata: Metadata = {
  title: "Free education & Student Plus",
  description:
    "Patient education and professional resources are free. Student Plus is an optional $45 annual study membership.",
  alternates: { canonical: "/pricing" },
};
export default function PricingPage() {
  const testReady = Boolean(stripeClient() && stripePriceId());
  return (
    <article className="section wrap reading">
      <p className="kicker">Access for everyone</p>
      <h1>Essential education. Always free.</h1>
      <p className="lede">
        Patients, families, students, and healthcare professionals can use the
        public library without a subscription.
      </p>
      <h2>Included free</h2>
      <ul>
        <li>Diseases, medications, inhaler and equipment education</li>
        <li>Respiratory anatomy, clinical references, and every calculator</li>
        <li>
          Fundamental courses, basic questions, case simulations, and study
          tools
        </li>
        <li>Career pathways, school resources, and educator tools</li>
      </ul>
      <p>
        <Link className="btn" href="/patients">
          Patient resources
        </Link>{" "}
        <Link href="/professionals">Professional library</Link>
      </p>
      <hr />
      <h2>Student Plus — $45 per year</h2>
      <p>
        One optional annual membership for enhanced learning. There are no
        monthly, patient, or professional subscription plans offered.
      </p>
      <p>
        Planned enhancements include personal study insights, study plans,
        reviewed practice examinations, and advanced scenarios. These
        enhancements are still in development and clinical review; they are not
        being sold as finished features.
      </p>
      <p>
        Annual renewal is handled by Stripe. Cancel future renewal through the
        test billing portal; access continues until the paid period ends. There
        is no automatic conversion to another plan.
      </p>
      <aside className="editorial-note">
        <div>
          <strong>Student Plus is not on sale yet</strong>
          <p>
            This release supports Stripe test mode only. Test transactions use
            no real money. Production accounts and checkout must be configured
            and verified before launch.
          </p>
        </div>
      </aside>
      {testReady ? (
        <CheckoutButtons />
      ) : (
        <p>Test checkout is not configured in this environment.</p>
      )}
      <p>
        <Link href="/students">Continue learning free</Link> ·{" "}
        <Link href="/account/billing">Existing billing record</Link>
      </p>
    </article>
  );
}
