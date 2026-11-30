import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutButtons } from "@/components/account/billing";
import { stripeClient, stripePriceId } from "@/lib/stripe-billing";

export const metadata: Metadata = {
  title: "Free education, Student Plus & Professional Plus",
  description:
    "Patient education is free. Optional annual enhanced learning memberships: $45 Student Plus and $20 Professional Plus, both currently test-only.",
  alternates: { canonical: "/pricing" },
};
export default function PricingPage() {
  const stripeTestReady = Boolean(stripeClient());
  const studentTestReady =
    stripeTestReady && Boolean(stripePriceId("student_plus"));
  const professionalTestReady =
    stripeTestReady && Boolean(stripePriceId("professional_plus"));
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
      <h2>Student Plus · $45 per year</h2>
      <p>
        Optional annual membership for enhanced student learning. Foundational
        lessons, basic practice, calculators, and patient education remain free.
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
      {studentTestReady ? (
        <CheckoutButtons plan="student_plus" />
      ) : (
        <p>Student Plus test checkout is not configured.</p>
      )}
      <hr />
      <h2>Professional Plus · $20 per year</h2>
      <p>
        Planned enhanced professional learning tools will include a personal CEU
        organizer, saved reference collections, learning history, curated
        research updates, and educational case challenges. These are planned
        features, not accredited continuing-education credits or completed
        products.
      </p>
      <p>
        Clinical references, medications, calculators, anatomy, and patient
        education remain free for professionals whether or not they subscribe.
        Student Plus will also include access to Professional Plus tools when
        they are released. No student subscription is automatically converted.
      </p>
      {professionalTestReady ? (
        <CheckoutButtons plan="professional_plus" />
      ) : (
        <p>Professional Plus test checkout is not configured.</p>
      )}
      <aside className="editorial-note">
        <div>
          <strong>Paid memberships are not on sale yet</strong>
          <p>
            Both annual plans are test-only. No real charges can be created.
            Clinical review, a useful paid experience, durable production
            accounts, and verified billing must be completed before launch.
          </p>
        </div>
      </aside>
      <p>
        <Link href="/students">Continue learning free</Link> ·{" "}
        <Link href="/account/billing">Existing test billing record</Link>
      </p>
    </article>
  );
}
