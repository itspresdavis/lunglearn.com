import type { Metadata } from "next";
import Link from "next/link";
import { LibrarySearchForm } from "@/components/library-search-form";
import { Icon } from "@/components/ui/icon";
import { hasDailyPractice } from "@/lib/daily-practice";
import { dailyPracticeHref } from "@/lib/site-navigation";
import { siteShareImage } from "@/lib/site-social";
import { accountsAvailable } from "@/server/runtime-store";
import styles from "./resources.module.css";

export const dynamic = "force-dynamic";

const description =
  "Browse free respiratory therapy courses, board questions, blood gas practice, anatomy, calculators, references, and patient guides.";

export const metadata: Metadata = {
  title: "Respiratory therapy resource guide",
  description,
  alternates: { canonical: "/resources" },
  openGraph: {
    type: "website",
    siteName: "Lung Learn",
    title: "Respiratory therapy resource guide · Lung Learn",
    description,
    url: "/resources",
    images: [siteShareImage],
  },
};

const groups = [
  {
    id: "study",
    title: "Study",
    resources: [
      {
        href: "/topics",
        title: "Study by topic",
        description: "Follow a short sequence of lessons and activities.",
      },
      {
        href: "/academy",
        title: "Courses and lessons",
        description: "Read a lesson and check what you understood.",
      },
      {
        href: "/atlas",
        title: "Anatomy atlas",
        description: "Find an illustration, structure notes, or a 3D view.",
      },
    ],
  },
  {
    id: "practice",
    title: "Practice",
    resources: [
      ...(hasDailyPractice()
        ? [
            {
              href: dailyPracticeHref,
              title: "Daily practice",
              description: "Answer one question and read the reasoning.",
            },
          ]
        : []),
      {
        href: "/board-prep",
        title: "Board practice",
        description: "Try one exam-style question or a short set.",
      },
      {
        href: "/practice/abg/quick",
        title: "ABG practice",
        description: "Interpret fictional blood gases and read the reasoning.",
      },
      {
        href: "/simulations",
        title: "Case simulations",
        description: "Work through a fictional case and compare choices.",
      },
    ],
  },
  {
    id: "reference",
    title: "Look something up",
    resources: [
      {
        href: "/patients",
        title: "Patient guides",
        description: "Read about breathing conditions, tests, and equipment.",
      },
      {
        href: "/calculators",
        title: "Calculators",
        description: "Work through respiratory formulas with example values.",
      },
      {
        href: "/reference",
        title: "Clinical references",
        description:
          "Look up oxygen devices, ventilation, and related sources.",
      },
      {
        href: "/pharmacology",
        title: "Medication library",
        description:
          "Find medication summaries and sources for further reading.",
      },
    ],
  },
  {
    id: "career-education",
    title: "Careers and teaching",
    resources: [
      {
        href: "/schools",
        title: "Find a school",
        description: "Browse respiratory therapy programs.",
      },
      {
        href: "/explore",
        title: "Career pathways",
        description: "Explore roles and specialties in respiratory therapy.",
      },
      {
        href: "/educators/resources",
        title: "Teaching outlines",
        description: "Find individual lesson outlines you can print or share.",
      },
      {
        href: "/professionals/ce-finder",
        title: "Continuing education",
        description: "Find CE providers and check credit and cost details.",
      },
    ],
  },
];

export default function ResourcesPage() {
  const accounts = accountsAvailable();
  return (
    <div className={`section wrap-wide ${styles.page}`}>
      <header className={styles.intro}>
        <h1>Site guide</h1>
        <p>
          Find a lesson, practice a skill, or look up a reference. All are free
          to use.
        </p>
        <LibrarySearchForm />
      </header>

      <nav className={styles.jumps} aria-label="On this page">
        {groups.map(({ id, title }) => (
          <a href={`#${id}`} key={id}>
            {title} <Icon name="chevron" size={15} />
          </a>
        ))}
        <a href="#availability-title">
          Saving your place <Icon name="chevron" size={15} />
        </a>
      </nav>

      <div className={styles.directory}>
        {groups.map(({ id, title, resources }) => (
          <section
            className={styles.group}
            aria-labelledby={`${id}-title`}
            id={id}
            key={id}
            tabIndex={-1}
          >
            <h2 id={`${id}-title`}>{title}</h2>
            <ul className={styles.resources} role="list">
              {resources.map((resource) => (
                <li key={resource.href}>
                  <Link href={resource.href}>
                    <span>
                      <strong>{resource.title}</strong>
                      <span>{resource.description}</span>
                    </span>
                    <Icon name="arrow" size={18} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className={styles.saving} aria-labelledby="availability-title">
        <h2 id="availability-title" tabIndex={-1}>
          Accounts and saving
        </h2>
        <dl>
          <div>
            <dt>Continue in this browser</dt>
            <dd>
              <Link href="/learn">Open My learning</Link> to turn on browser
              saving for lesson and anatomy history and missed standalone board
              questions.
            </dd>
          </div>
          <div>
            <dt>Practice answers</dt>
            <dd>
              You can answer questions and read explanations without signing in.
              Unsaved answers are lost when you leave or reload the page.
            </dd>
          </div>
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
        </dl>
      </section>
      <p className={styles.review}>
        Clinical drafts are marked as awaiting review.{" "}
        <Link href="/editorial">Editorial standards</Link>
      </p>
    </div>
  );
}
