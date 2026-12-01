import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Free access to Lung Learn",
  description:
    "Lung Learn is free for students, healthcare professionals, patients and families. Read lessons, explore anatomy and practice without a paid membership.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <article className="section wrap reading">
      <p className="kicker">Free access</p>
      <h1>Respiratory education for everyone.</h1>
      <p className="lede">
        All learning resources and tools available on Lung Learn are free for
        students, healthcare professionals, educators, patients and families. No
        paid membership or subscription is required.
      </p>
      <div className="actions">
        <Link
          className="btn"
          href="/academy/cardiopulmonary/airway-nose-to-alveolus?topic=airway-anatomy"
        >
          Start a lesson
        </Link>
        <Link className="btn-quiet" href="/atlas">
          Open anatomy atlas
        </Link>
        <Link href="/practice">Choose a practice activity</Link>
      </div>
      <h2>Read, explore and practice</h2>
      <p>You do not need an account to use the public learning library.</p>
      <ul>
        <li>
          <Link href="/academy">Courses and lessons</Link>
        </li>
        <li>
          <Link href="/atlas">3D anatomy and text anatomy records</Link>
        </li>
        <li>
          <Link href="/practice">
            Practice questions, anatomy practice and the ABG laboratory
          </Link>
        </li>
        <li>
          <Link href="/simulations">Fictional clinical cases</Link>
        </li>
        <li>
          <Link href="/calculators">Respiratory calculators</Link>
        </li>
        <li>
          <Link href="/reference">Clinical educational references</Link>
        </li>
        <li>
          <Link href="/patients">Patient and family guides</Link>
        </li>
        <li>
          <Link href="/pharmacology">Medication information</Link>
        </li>
        <li>
          <Link href="/schools">Schools and career resources</Link>
        </li>
      </ul>
      <h2>Personal study work</h2>
      <p>
        Tools that store personal records require an available account service,
        rather than a paid plan. Some account features are not enabled on every
        deployment. Guest practice and the atlas also explain when activity is
        saved only in your browser or on the current page.
      </p>
      <p>
        <Link href="/resources#availability-title">
          Check saving and account availability
        </Link>
      </p>
      <aside className="editorial-note">
        <div>
          <strong>Check each resource’s review status</strong>
          <p>
            Clinical drafts still require qualified human review. Free access
            does not mean a resource has been clinically approved. Sources and
            review details accompany the educational material.
          </p>
        </div>
      </aside>
      <p>
        <Link href="/editorial">Read the editorial standards</Link>
      </p>
    </article>
  );
}
