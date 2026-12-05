import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HomeAbgExample } from "@/components/learning/home-abg-example";
import { PathPreview } from "@/components/learning/path-preview";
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
  "Free respiratory therapy lessons, an anatomy atlas, and blood gas practice for RT students and therapists, with breathing guides for patients and families.";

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
const airwayStart =
  airway && airwayLesson
    ? topicStepHref(airway.slug, airwayLesson.href)
    : undefined;
const airwaySteps = airway?.steps.slice(0, 3) ?? [];
const bloodGases = getTopicPath("blood-gases");
const bloodGasLesson = bloodGases?.steps.find(({ kind }) => kind === "lesson");
const bloodGasLessonHref =
  bloodGases && bloodGasLesson
    ? topicStepHref(bloodGases.slug, bloodGasLesson.href)
    : undefined;
const airwayLabels: Record<string, string> = {
  "/academy/cardiopulmonary/airway-nose-to-alveolus": "Read the airway lesson",
  "/atlas/fma-7394": "Find the trachea",
  "/board-prep/questions/q2": "Check what you remember",
};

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
    description: "Start a lesson or practice",
  },
  {
    href: "/professionals",
    label: "Respiratory therapists",
    description: "Find tools and references",
  },
  {
    href: "/patients",
    label: "Patients and families",
    description: "Read about breathing conditions",
  },
  {
    href: "/educators",
    label: "Educators",
    description: "Find activities for class",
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
      <div className="home-opening wrap">
        <header className="home-hero-copy">
          <h1>Learn respiratory care</h1>
          <p>Free lessons, anatomy, and practice for respiratory therapy.</p>
          <nav className="home-hero-actions" aria-label="Start studying">
            <Link className="btn" href={airwayStart ?? "/academy"}>
              {airwayStart ? "Start with airway anatomy" : "Browse courses"}
              <Icon name="arrow" size={20} />
            </Link>
            {dailyPractice ? (
              <Link className="home-try-link" href={dailyPracticeHref}>
                Try today’s question <Icon name="arrow" size={16} />
              </Link>
            ) : featuredAbg ? (
              <a className="home-try-link" href="#blood-gas-question">
                Try one blood gas question <Icon name="chevron" size={16} />
              </a>
            ) : null}
          </nav>
        </header>

        <section
          className="home-audiences"
          aria-labelledby="home-audience-title"
        >
          <h2 id="home-audience-title">Find your starting point</h2>
          <nav aria-label="Resources by audience">
            {audiences.map(({ href, label, description }) => (
              <Link href={href} key={href}>
                <strong>{label}</strong>
                <span>{description}</span>
              </Link>
            ))}
          </nav>
        </section>

        {airway && airwaySteps.length > 0 && (
          <div className="home-airway-preview">
            <ol aria-label="Airway anatomy study steps" role="list">
              {airwaySteps.map((step, index) => (
                <li key={step.href}>
                  <Link href={topicStepHref(airway.slug, step.href)}>
                    <span aria-hidden="true">{index + 1}</span>
                    {airwayLabels[step.href] ?? step.title}
                  </Link>
                </li>
              ))}
            </ol>
            <figure className="home-airway-figure">
              <Image
                src="/anatomy/plates/landing-airway.webp"
                width={1400}
                height={1100}
                sizes="(max-width: 760px) 138px, (max-width: 1100px) 240px, 320px"
                alt="Front view of the larynx, trachea, and branching bronchi"
                priority
              />
              <figcaption>
                <a href="/anatomy/ATTRIBUTION.txt">BodyParts3D</a>
              </figcaption>
            </figure>
          </div>
        )}
      </div>

      <div className="home-content wrap">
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
                View all topics <Icon name="chevron" size={16} />
              </Link>
              <Link href="/academy">
                Browse courses <Icon name="chevron" size={16} />
              </Link>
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
