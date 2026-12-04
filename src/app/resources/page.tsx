import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { accountsAvailable } from "@/server/runtime-store";
import styles from "./resources.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Site guide",
  description:
    "Find a starting point, understand each learning tool, and see which features require an account.",
  alternates: { canonical: "/resources" },
};
const resources = [
  {
    href: "/academy",
    title: "Courses and lessons",
    description: "Read a lesson, then check what you understood.",
  },
  {
    href: "/atlas",
    title: "Anatomy atlas",
    description:
      "Browse labeled anatomy, structure notes, and optional 3D views.",
  },
  {
    href: "/practice/abg/quick",
    title: "ABG practice",
    description:
      "Interpret example blood gases and read the reasoning after each answer.",
  },
  {
    href: "/topics",
    title: "Study by topic",
    description:
      "Follow a set of lessons, references, and practice activities in order.",
  },
  {
    href: "/patients",
    title: "Patient guides",
    description:
      "Read about lung conditions and find questions to ask your care team.",
  },
  {
    href: "/calculators",
    title: "Calculators",
    description:
      "Work through respiratory formulas with example values and units.",
  },
  {
    href: "/reference",
    title: "Clinical references",
    description:
      "Look up oxygen devices, ventilation, and related topics with source links.",
  },
  {
    href: "/pharmacology",
    title: "Medication library",
    description:
      "Find respiratory medication summaries and sources for further reading.",
  },
  {
    href: "/board-prep",
    title: "Board practice",
    description:
      "Try a short set of exam-style questions with answer explanations.",
  },
  {
    href: "/simulations",
    title: "Case simulations",
    description:
      "Work through fictional cases and compare the choices you make.",
  },
  {
    href: "/schools",
    title: "Schools and careers",
    description: "Find respiratory therapy schools and explore career options.",
  },
];
export default function ResourcesPage() {
  const accounts = accountsAvailable();
  return (
    <div className={`section wrap-wide ${styles.page}`}>
      <header className={styles.intro}>
        <h1>Site guide</h1>
        <p>Browse Lung Learn’s lessons and tools. All are free to use.</p>
      </header>
      <ul className={styles.resources}>
        {resources.map((resource) => (
          <li key={resource.href}>
            <Link href={resource.href}>
              <h2>{resource.title}</h2>
              <p>{resource.description}</p>
              <Icon name="arrow" size={19} />
            </Link>
          </li>
        ))}
      </ul>
      <section className={styles.saving} aria-labelledby="availability-title">
        <h2 id="availability-title">Accounts and saving</h2>
        <dl>
          <div>
            <dt>Notes, flashcards, and account progress</dt>
            <dd>
              {accounts ? (
                <>
                  These use an account.{" "}
                  <Link href="/sign-in">Sign in to save your work</Link>.
                </>
              ) : (
                <>Account saving is currently unavailable.</>
              )}
            </dd>
          </div>
          <div>
            <dt>Continue on this device</dt>
            <dd>
              <Link href="/learn">Open My learning</Link> to turn on browser
              saving for your lesson and anatomy history.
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
        </dl>
      </section>
      <p className={styles.review}>
        Clinical drafts are awaiting review.{" "}
        <Link href="/editorial">Editorial standards</Link>
      </p>
    </div>
  );
}
