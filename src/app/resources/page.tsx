import type { Metadata } from "next";
import Link from "next/link";
import { accountsAvailable } from "@/server/runtime-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Lung Learn — what you can use",
  description:
    "Find a starting point, understand each learning tool, and see which features require an account.",
  alternates: { canonical: "/resources" },
};
const resources = [
  {
    href: "/topics",
    title: "Follow a topic from reading to practice",
    description:
      "Connected paths through existing lessons, anatomy, calculations and cases. Your next step stays with you.",
    type: "Study paths",
  },
  {
    href: "/patients",
    title: "Understand a lung condition",
    description:
      "Plain-language guides for patients and families, with questions for your care team.",
    type: "Patient education",
  },
  {
    href: "/academy",
    title: "Learn a topic step by step",
    description:
      "Read lessons and work through short comprehension checks. Reading does not require an account.",
    type: "Courses",
  },
  {
    href: "/atlas",
    title: "See where structures belong",
    description:
      "Explore respiratory anatomy in 3D or use the text records. The 3D model loads only when you choose it.",
    type: "Anatomy atlas",
  },
  {
    href: "/board-prep",
    title: "Practice and read the reasoning",
    description:
      "Try the small public question collection and read answer explanations. It is not a comprehensive exam-preparation bank.",
    type: "Practice questions",
  },
  {
    href: "/calculators",
    title: "Understand a respiratory formula",
    description:
      "Enter example values and explore units, formulas and limitations. Educational calculations are not treatment orders.",
    type: "Calculators",
  },
  {
    href: "/reference",
    title: "Look up a clinical concept",
    description:
      "Browse educational references and their sources. Check the review status on each resource.",
    type: "Reference library",
  },
  {
    href: "/pharmacology",
    title: "Explore respiratory medicines",
    description:
      "Find medication summaries and source links for further reading.",
    type: "Medication library",
  },
  {
    href: "/simulations",
    title: "Work through a fictional case",
    description:
      "Explore authored teaching scenarios with defined choices. They do not predict a real patient’s response.",
    type: "Case simulations",
  },
  {
    href: "/schools",
    title: "Explore training and careers",
    description:
      "Find respiratory therapy schools and compare career pathways.",
    type: "Schools & careers",
  },
];
export default function ResourcesPage() {
  const accounts = accountsAvailable();
  return (
    <div className="section wrap-wide resource-guide">
      <header className="page-heading">
        <p className="kicker">Start here</p>
        <h1>What would you like to do?</h1>
        <p className="lede">
          Choose a task. We’ll take you to the right part of Lung Learn.
        </p>
      </header>
      <aside className="availability-note">
        <strong>Free to explore. No account needed.</strong>
        <p>
          All available lessons, patient guides, anatomy, practice activities
          and reference tools are free. Clinical material is still awaiting
          qualified human review; “available” does not mean clinically approved.
        </p>
      </aside>
      <div className="resource-guide-list">
        {resources.map((resource) => (
          <Link href={resource.href} key={resource.href}>
            <div>
              <span className="kicker">{resource.type}</span>
              <h2>{resource.title}</h2>
              <p>{resource.description}</p>
            </div>
            <span aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
      <section
        className="availability-details"
        aria-labelledby="availability-title"
      >
        <h2 id="availability-title">Accounts and saving</h2>
        <dl>
          <div>
            <dt>Notes, flashcards & saved progress</dt>
            <dd>
              {accounts ? (
                <>
                  These use an account.{" "}
                  <Link className="underline" href="/learn">
                    Open your learning workspace
                  </Link>{" "}
                  or{" "}
                  <Link className="underline" href="/sign-in">
                    sign in
                  </Link>
                  .
                </>
              ) : (
                <>
                  Currently unavailable. Sign-in, registration and saving study
                  work are not enabled on this deployment. You can still read
                  lessons and use public tools.
                </>
              )}
            </dd>
          </div>
          <div>
            <dt>Practice answers</dt>
            <dd>
              You can answer questions and review explanations without signing
              in. Unsaved answers are lost when you leave or reload the page.
            </dd>
          </div>
          <div>
            <dt>Atlas saved selections</dt>
            <dd>
              Saved in this browser only. They do not sync to an account or
              another device.
            </dd>
          </div>
          <div>
            <dt>Cost</dt>
            <dd>
              All available learning resources and tools are free. No paid plan
              is required.{" "}
              <Link className="underline" href="/pricing">
                Read about free access
              </Link>
              .
            </dd>
          </div>
        </dl>
      </section>
      <p>
        Something unclear or not working?{" "}
        <Link className="underline" href="/report">
          Report a problem
        </Link>
        .
      </p>
    </div>
  );
}
