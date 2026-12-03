import type { Metadata } from "next";
import Link from "next/link";
import { RT_2027, RT_2027_SOURCE } from "@/content/rt-exam-2027";

export const metadata: Metadata = {
  title: "2027 Respiratory Therapy Examination guide",
  description:
    "Understand the NBRC January 2027 RT exam format, counted domains and clinical judgment emphasis before choosing independent LungLearn practice.",
  alternates: { canonical: "/board-prep/2027" },
  robots: { index: false, follow: true },
};

const learningRoutes = [
  {
    title: "Patient assessment and blood gases",
    href: "/practice/abg",
    description:
      "Interpret fictional arterial blood gases and reason about compensation. This does not yet cover the full patient-data domain.",
  },
  {
    title: "Devices, respiratory mechanics and safety",
    href: "/practice/ventilation",
    description:
      "Explore a passive model of pressure, flow and volume. It is not a ventilator competency test or a safety certification.",
  },
  {
    title: "Decisions in fictional clinical cases",
    href: "/simulations",
    description:
      "Practice asking what is known, what needs assessment and how a defined case changes. These are not validated NBRC exam questions.",
  },
] as const;

export default function Exam2027GuidePage() {
  return (
    <article className="section wrap reading">
      <nav aria-label="Breadcrumb">
        <Link href="/board-prep">Practice questions</Link> / Exam guide
      </nav>
      <p className="kicker">Exam orientation · Free</p>
      <h1>Prepare for the 2027 Respiratory Therapy Examination.</h1>
      <p className="lede">
        Start with the official NBRC content outline, then use LungLearn to
        practice the concepts currently available. This guide describes the
        examination structure, not the completeness of our question bank.
      </p>
      <aside className="editorial-note">
        LungLearn is independent of the NBRC. Its existing clinical exercises
        are drafts awaiting qualified human review. We do not provide official
        NBRC questions, an endorsed course, or a validated pass prediction.
      </aside>
      <section aria-labelledby="exam-format">
        <h2 id="exam-format">Know the examination format</h2>
        <dl className="facts">
          <div>
            <dt>Time allowed</dt>
            <dd>{RT_2027.durationMinutes / 60} hours</dd>
          </div>
          <div>
            <dt>Questions shown</dt>
            <dd>{RT_2027.totalQuestions}</dd>
          </div>
          <div>
            <dt>Scored questions</dt>
            <dd>{RT_2027.scoredQuestions}</dd>
          </div>
          <div>
            <dt>Unscored pretest questions</dt>
            <dd>{RT_2027.pretestQuestions}</dd>
          </div>
        </dl>
        <p>
          The NBRC says the new examination becomes available on{" "}
          {RT_2027.firstAdministration}. The scored portion contains{" "}
          {RT_2027.breadthQuestions} breadth-of-knowledge items and{" "}
          {RT_2027.clinicalJudgmentQuestions} depth-of-clinical-judgment items.
          On this single exam, the lower qualifying score earns the CRT
          credential and the higher score earns the RRT credential. The official
          outline applies from {RT_2027.effective}.
        </p>
      </section>
      <section aria-labelledby="exam-transition">
        <h2 id="exam-transition">The transition from the TMC and CSE</h2>
        <p>
          The NBRC says applicants for the new RT examination must be at least
          18 years old and hold an associate degree or higher from an
          entry-into-practice respiratory therapy program supported or
          accredited by the Commission on Accreditation for Respiratory Care
          (CoARC). Applications opened October 1, 2026. The former
          CRT-to-Registry admission policy does not apply to the new exam.
        </p>
        <p>
          The NBRC lists December 31, 2026 as the last day to take the TMC. Its
          two published FAQs give different application deadlines. The{" "}
          <a href="https://www.nbrc.org/rt/#exam-faqs">RT examination FAQ</a>{" "}
          lists December 15, 2026. The{" "}
          <a href="https://www.nbrc.org/resources/#toggle-id-62">
            NBRC Resources FAQ
          </a>{" "}
          lists December 17, 2026. Use December 15 for planning and confirm the
          cutoff directly with the NBRC.
        </p>
        <p>
          The NBRC describes a limited CSE transition through December 31, 2027
          for candidates who achieved the TMC high cut score before December 31,
          2026. If you plan to take the TMC on December 31, confirm directly
          with the NBRC whether that sitting would qualify you for the CSE.
        </p>
      </section>
      <section aria-labelledby="exam-breadth">
        <h2 id="exam-breadth">Breadth of knowledge: 100 scored items</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">Official domain</th>
              <th scope="col">Items</th>
            </tr>
          </thead>
          <tbody>
            {RT_2027.breadthDomains.map((domain) => (
              <tr key={domain.id}>
                <th scope="row">
                  {domain.id}. {domain.title}
                </th>
                <td>{domain.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          These counts indicate the domains represented in the scored exam, not
          how many reviewed questions LungLearn has published in each domain.
          For individual objectives, consult the original NBRC outline.
        </p>
      </section>
      <section aria-labelledby="exam-judgment">
        <h2 id="exam-judgment">Clinical judgment: 60 scored items</h2>
        <p>
          The 60-item portion includes 20 information-gathering items and 40
          decision-making items. Fifty involve adult cases and ten involve
          neonatal or pediatric cases. There are 46 hospital-setting items and
          14 outside-hospital items in this portion.
        </p>
        <p>
          Across the entire 160 scored questions, the NBRC specifies a minimum
          of {RT_2027.pediatricScoredMinimum} and a maximum of{" "}
          {RT_2027.pediatricScoredMaximum} neonatal or pediatric items. That
          figure is not limited to the 60-item clinical-judgment portion.
        </p>
      </section>
      <section aria-labelledby="exam-learning">
        <h2 id="exam-learning">Use the learning resources available today</h2>
        <p>
          These are relevant introductory resources, not proof of
          objective-by-objective 2027 blueprint coverage. Read the source and
          review status on each activity.
        </p>
        <div className="resource-rows">
          {learningRoutes.map((route) => (
            <div key={route.href}>
              <h3>
                <Link href={route.href}>{route.title}</Link>
              </h3>
              <p>{route.description}</p>
            </div>
          ))}
        </div>
        <p>
          <Link href="/academy">Browse the foundational lessons</Link>
          {" · "}
          <Link href="/calculators">Practice respiratory calculations</Link>
        </p>
      </section>
      <section aria-labelledby="exam-source">
        <h2 id="exam-source">Verify directly with the NBRC</h2>
        <p>
          <a href={RT_2027_SOURCE}>
            NBRC Respiratory Therapy Examination Detailed Content Outline,
            effective January 2027
          </a>
          . For current examination eligibility, scheduling and policies,
          consult the{" "}
          <a href="https://www.nbrc.org/rt/">NBRC RT examination page</a>. The
          NBRC also links to its own free practice examination there. It is
          separate from LungLearn&apos;s exercises.
        </p>
      </section>
      <p>
        <Link href="/report?href=%2Fboard-prep%2F2027">
          Report an error in this guide
        </Link>
      </p>
    </article>
  );
}
