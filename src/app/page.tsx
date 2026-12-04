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
import { getTopicPath, topicPaths } from "@/content/topic-paths";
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

const airwayTopic = getTopicPath("airway-anatomy");
const airwayLesson = airwayTopic?.steps.find(({ kind }) => kind === "lesson");

const studyTools = [
  { href: "/calculators", label: "Calculators" },
  { href: "/reference", label: "Clinical references" },
  { href: "/learn", label: "My learning" },
] as const;

export default function HomePage() {
  return (
    <div className="learning-home">
      <header className="home-hero">
        <div className="home-hero-layout wrap">
          <div className="home-hero-copy">
            <h1>
              <span>Respiratory care,</span> <span>one case at a time.</span>
            </h1>
            <p>
              Free lessons, a 3D anatomy atlas, and ABG practice with feedback.
            </p>
            <nav className="home-hero-actions" aria-label="Start studying">
              <Link className="home-primary-action" href="/practice/abg/quick">
                Start ABG practice <Icon name="arrow" size={21} />
              </Link>
              <Link className="home-secondary-action" href="/academy">
                Browse courses
              </Link>
            </nav>
          </div>
          {featuredAbg && (
            <HomeAbgExample
              example={featuredAbg}
              reviewPending={
                !isIndexable({
                  editorial: quickAbgEditorial,
                  references: quickAbgReferences,
                })
              }
            />
          )}
        </div>
      </header>
      <div className="home-content wrap">
        <section className="home-anatomy" aria-labelledby="home-anatomy-title">
          <div className="home-anatomy-copy">
            <h2 id="home-anatomy-title">Follow the airway</h2>
            <p>
              Explore the larynx, trachea, and bronchi in 3D, then follow the
              route of inhaled air from the nose to the alveoli in the lesson.
            </p>
          </div>
          <figure className="home-anatomy-plate">
            <div>
              <Image
                src="/anatomy/plates/landing-airway.webp"
                width={1400}
                height={1100}
                sizes="(max-width: 720px) calc(100vw - 36px), 360px"
                alt="Front view of the larynx, trachea, and branching bronchi"
              />
            </div>
            <figcaption>
              Airway rendered from the licensed{" "}
              <a href="/anatomy/ATTRIBUTION.txt">BodyParts3D model</a>.
            </figcaption>
          </figure>
          <nav className="home-anatomy-actions" aria-label="Study the airway">
            <Link className="home-atlas-action" href="/atlas">
              <Icon name="book" size={22} /> Open Atlas
              <Icon name="arrow" size={19} />
            </Link>
            {airwayTopic && airwayLesson && (
              <Link href={topicStepHref(airwayTopic.slug, airwayLesson.href)}>
                <Icon name="book" size={20} /> Read the airway lesson
              </Link>
            )}
            <Link href="/academy/cardiopulmonary">
              <Icon name="layers" size={20} /> View the anatomy course
            </Link>
          </nav>
        </section>
        <section className="home-tools" aria-labelledby="home-tools-title">
          <h2 id="home-tools-title">Keep learning</h2>
          <ul role="list">
            {studyTools.map(({ href, label }) => (
              <li key={href}>
                <Link href={href}>
                  {label} <Icon name="chevron" size={17} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <nav className="home-audience-links" aria-label="Resources by audience">
          <Link href="/students">Students</Link>
          <Link href="/professionals">Professionals</Link>
          <Link href="/patients">Patients and families</Link>
          <Link href="/educators">Educators</Link>
        </nav>
        <section
          className="home-topics"
          id="learning-paths"
          tabIndex={-1}
          aria-labelledby="learning-title"
        >
          <h2 id="learning-title">Study by topic</h2>
          <PathPreview paths={topicPaths} />
        </section>
      </div>
    </div>
  );
}
