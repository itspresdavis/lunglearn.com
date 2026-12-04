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
import { isIndexable, isPubliclyReadable } from "@/lib/editorial";
import { topicStepHref } from "@/lib/topic-navigation";

export const metadata: Metadata = {
  title: "Lung Learn | Free respiratory education",
  description:
    "Free respiratory therapy courses, an airway anatomy atlas, and arterial blood gas practice for students and respiratory therapists, with guides for patients and families.",
  alternates: { canonical: "/" },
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
  { href: "/students", label: "RT students", icon: "book" },
  {
    href: "/professionals",
    label: "Respiratory therapists",
    icon: "briefcase",
  },
  { href: "/patients", label: "Patients and families", icon: "help" },
  { href: "/educators", label: "Educators", icon: "layers" },
] as const;

const tools = [
  { href: "/atlas", label: "Anatomy atlas" },
  { href: "/practice/abg/quick", label: "ABG practice" },
  { href: "/calculators", label: "Calculators" },
  { href: "/reference", label: "Clinical references" },
  { href: "/learn", label: "My learning" },
];

export default function HomePage() {
  return (
    <div className="learning-home">
      <header className="home-hero">
        <div className="home-hero-layout wrap">
          <div className="home-hero-copy">
            <h1>Learn respiratory care</h1>
            <p>
              Start with a lesson, see the anatomy, then check what you
              remember.
            </p>
            <nav className="home-hero-actions" aria-label="Start studying">
              {airwayStart && (
                <Link className="btn" href={airwayStart}>
                  Start with airway anatomy <Icon name="arrow" size={20} />
                </Link>
              )}
              <Link className="home-course-link" href="/academy">
                Browse courses
              </Link>
            </nav>
            <Link className="home-patient-shortcut" href="/patients">
              <Icon name="help" size={19} /> Patients and families
              <Icon name="arrow" size={16} />
            </Link>
          </div>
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
                  sizes="(max-width: 600px) 145px, 255px"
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
      </header>

      <div className="home-content wrap">
        <div className="home-directory">
          <section
            id="learning-paths"
            tabIndex={-1}
            aria-labelledby="learning-title"
            className="home-topics"
          >
            <div className="home-section-heading">
              <h2 id="learning-title">Choose what to study</h2>
              <Link href="/topics">
                All topics <Icon name="chevron" size={16} />
              </Link>
            </div>
            <PathPreview paths={featuredTopics} />
          </section>
          <section
            className="home-audiences"
            aria-labelledby="home-audience-title"
          >
            <h2 id="home-audience-title">For you</h2>
            <nav aria-label="Resources by audience">
              {audiences.map(({ href, label, icon }) => (
                <Link href={href} key={href}>
                  <Icon name={icon} size={20} /> {label}
                  <Icon name="arrow" size={17} />
                </Link>
              ))}
            </nav>
          </section>
        </div>

        {featuredAbg && (
          <details className="home-practice">
            <summary>
              Try an ABG question <Icon name="chevron" size={18} />
            </summary>
            <HomeAbgExample
              example={featuredAbg}
              reviewPending={
                !isIndexable({
                  editorial: quickAbgEditorial,
                  references: quickAbgReferences,
                })
              }
            />
          </details>
        )}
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
