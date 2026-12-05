import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HomeAbgExample } from "@/components/learning/home-abg-example";
import { HomeResumeLink } from "@/components/learning/home-resume-link";
import { PathPreview } from "@/components/learning/path-preview";
import { LibrarySearchForm } from "@/components/library-search-form";
import { Icon } from "@/components/ui/icon";
import {
  quickAbgCases,
  quickAbgEditorial,
  quickAbgReferences,
} from "@/content/abg-quick";
import { getTopicPath } from "@/content/topic-paths";
import { hasDailyPractice } from "@/lib/daily-practice";
import { isIndexable, isPubliclyReadable } from "@/lib/editorial";
import { dailyPracticeHref } from "@/lib/site-navigation";
import { topicStepHref } from "@/lib/topic-navigation";

const homeTitle = "Lung Learn | Free respiratory therapy education";
const homeDescription =
  "Free respiratory therapy lessons, an anatomy atlas, ABG practice, breathing guides for patients, and printable teaching outlines.";

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Lung Learn",
    title: homeTitle,
    description: homeDescription,
    url: "/",
  },
};

const featuredAbg = isPubliclyReadable(quickAbgEditorial.status)
  ? quickAbgCases.find(({ id }) => id === "respiratory-pattern")
  : undefined;

const airway = getTopicPath("airway-anatomy");
const airwayLesson = airway?.steps.find(({ kind }) => kind === "lesson");
const trachea = airway?.steps.find(({ href }) => href === "/atlas/fma-7394");
const airwayQuestion = airway?.steps.find(({ kind }) => kind === "question");
const airwayStart =
  airway && airwayLesson
    ? topicStepHref(airway.slug, airwayLesson.href)
    : undefined;
const bloodGases = getTopicPath("blood-gases");
const bloodGasLesson = bloodGases?.steps.find(({ kind }) => kind === "lesson");
const bloodGasLessonHref =
  bloodGases && bloodGasLesson
    ? topicStepHref(bloodGases.slug, bloodGasLesson.href)
    : undefined;
const featuredTopics = (
  [
    { slug: "airway-anatomy", icon: "lungs" },
    { slug: "blood-gases", icon: "pulse" },
    { slug: "oxygenation", icon: "layers" },
  ] as const
).flatMap(({ slug, icon }) => {
  const topic = getTopicPath(slug);
  return topic ? [{ ...topic, icon }] : [];
});

const audiences = [
  {
    href: "/students",
    label: "RT students",
    description: "Lessons and exam-style questions",
  },
  {
    href: "/professionals",
    label: "Respiratory therapists",
    description: "Calculators and clinical references",
  },
  {
    href: "/patients",
    label: "Patients and families",
    description: "Plain-language guides",
  },
  {
    href: "/educators",
    label: "Educators",
    description: "Printable teaching outlines",
  },
] as const;

const tools = [
  { href: "/atlas", label: "Anatomy atlas" },
  { href: "/practice/abg/quick", label: "ABG practice" },
  { href: "/calculators", label: "Calculators" },
  { href: "/reference", label: "Clinical references" },
  { href: "/learn", label: "My learning" },
];

export default function HomePage() {
  const dailyPractice = hasDailyPractice();
  return (
    <div className="learning-home">
      <div className="home-opening home-frame">
        <div className="home-hero">
          <header className="home-hero-copy">
            <h1>Learn respiratory care</h1>
            <p>
              {featuredAbg && dailyPractice ? (
                <>
                  Free lessons and an anatomy atlas.{" "}
                  <a className="home-example-link" href="#blood-gas-question">
                    Try a blood gas example
                  </a>
                  .
                </>
              ) : (
                "Free lessons, an anatomy atlas, and practice with explanations."
              )}
            </p>
            <nav className="home-hero-actions" aria-label="Start studying">
              <Link className="btn" href={airwayStart ?? "/academy"}>
                {airwayStart ? "Start the airway lesson" : "Browse courses"}
                <Icon name="arrow" size={20} />
              </Link>
              {dailyPractice ? (
                <Link className="btn-quiet" href={dailyPracticeHref}>
                  Try today’s question
                </Link>
              ) : featuredAbg ? (
                <a className="btn-quiet" href="#blood-gas-question">
                  Try one blood gas question
                </a>
              ) : null}
            </nav>
          </header>

          <figure className="home-airway-figure">
            <div className="home-plate-art">
              <Image
                src="/anatomy/plates/landing-airway.webp"
                fill
                sizes="(max-width: 700px) 260px, (max-width: 1000px) 420px, 540px"
                alt="The larynx, trachea, and branching bronchi"
                priority
              />
            </div>
            <figcaption>
              <span className="home-plate-title">Airway tree, front view</span>
              <a className="home-plate-credit" href="/anatomy/ATTRIBUTION.txt">
                BodyParts3D · CC BY 4.0
              </a>
              {airway && trachea && (
                <Link
                  className="home-plate-link"
                  href={topicStepHref(airway.slug, trachea.href)}
                >
                  Find the trachea <Icon name="arrow" size={15} />
                </Link>
              )}
            </figcaption>
          </figure>
        </div>
      </div>

      <section
        className="home-audiences home-frame"
        aria-labelledby="home-audience-title"
      >
        <h2 id="home-audience-title">Find your starting point</h2>
        <nav aria-label="Resources by audience">
          {audiences.map(({ href, label, description }) => (
            <Link href={href} key={href}>
              <span className="home-audience-title">
                <strong>{label}</strong> <Icon name="arrow" size={17} />
              </span>
              <span className="home-audience-description">{description}</span>
            </Link>
          ))}
        </nav>
      </section>

      <section
        className="home-discovery home-frame"
        aria-label="Find and resume study"
      >
        <LibrarySearchForm
          id="home-library-query"
          ariaLabel="Search the Lung Learn library"
          placeholder="Asthma or ABG"
        />
        <HomeResumeLink />
      </section>

      <div className="home-content home-frame">
        <div
          className="home-directory"
          data-quick-question={Boolean(featuredAbg)}
        >
          <section
            id="learning-paths"
            tabIndex={-1}
            aria-labelledby="learning-title"
            className="home-topics"
          >
            <div className="home-section-heading">
              <h2 id="learning-title">Study by topic</h2>
            </div>
            <PathPreview paths={featuredTopics} />
            <nav
              className="home-library-links"
              aria-label="Browse more study material"
            >
              <Link href="/topics">
                All study paths <Icon name="arrow" size={16} />
              </Link>
              <Link href="/academy">
                All courses <Icon name="arrow" size={16} />
              </Link>
              {airway && airwayQuestion && (
                <Link href={topicStepHref(airway.slug, airwayQuestion.href)}>
                  Try an airway question <Icon name="arrow" size={16} />
                </Link>
              )}
            </nav>
          </section>
          {featuredAbg && (
            <section
              id="blood-gas-question"
              className="home-practice"
              tabIndex={-1}
              aria-labelledby="home-question-title"
            >
              <h2 id="home-question-title">Try one blood gas question</h2>
              <HomeAbgExample
                example={featuredAbg}
                lessonHref={bloodGasLessonHref}
                dailyPracticeHref={
                  dailyPractice ? dailyPracticeHref : undefined
                }
                reviewPending={
                  !isIndexable({
                    editorial: quickAbgEditorial,
                    references: quickAbgReferences,
                  })
                }
              />
            </section>
          )}
        </div>

        <section className="home-tools" aria-labelledby="home-tools-title">
          <h2 id="home-tools-title">Study tools</h2>
          <ul role="list">
            {tools.map(({ href, label }) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
