import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PathPreview } from "@/components/learning/path-preview";
import { Icon } from "@/components/ui/icon";
import { topicPaths } from "@/content/topic-paths";

export const metadata: Metadata = {
  title: "Lung Learn | Free respiratory education",
  description:
    "Free respiratory therapy courses, an airway anatomy atlas, and arterial blood gas practice for students and respiratory therapists, with guides for patients and families.",
  alternates: { canonical: "/" },
};

const studyTools = [
  {
    href: "/atlas",
    icon: "book",
    title: "Anatomy atlas",
    description: "Find a structure or open the 3D model.",
  },
  {
    href: "/calculators",
    icon: "calculator",
    title: "Calculators",
    description: "Work through respiratory formulas and examples.",
  },
  {
    href: "/reference",
    icon: "layers",
    title: "Clinical references",
    description: "Look up oxygen devices, ventilator modes, and waveforms.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="learning-home">
      <header className="home-feature wrap">
        <div className="home-feature-copy">
          <h1>Respiratory therapy</h1>
          <p>Free lessons, anatomy, and blood gas practice.</p>
          <nav className="home-feature-actions" aria-label="Start studying">
            <Link className="home-primary-action" href="/academy">
              Browse courses
            </Link>
            <Link className="home-secondary-action" href="/practice/abg/quick">
              Practice ABGs
            </Link>
          </nav>
        </div>
        <figure className="home-plate">
          <Image
            src="/anatomy/plates/airway-overview.webp"
            alt="Front view of the larynx, trachea, and branching bronchi"
            width={1000}
            height={734}
            sizes="(max-width: 760px) 330px, 510px"
            priority
          />
          <figcaption>
            <span>Airway anatomy</span>
            <a className="home-plate-credit" href="/anatomy/ATTRIBUTION.txt">
              BodyParts3D<span className="sr-only"> source and license</span>
            </a>
          </figcaption>
        </figure>
      </header>
      <div className="home-content wrap">
        <section className="home-tools" aria-labelledby="home-tools-title">
          <h2 id="home-tools-title">Study tools</h2>
          <ul role="list">
            {studyTools.map((tool) => (
              <li key={tool.href}>
                <Link className="home-tool-card" href={tool.href}>
                  <span className="home-tool-icon">
                    <Icon name={tool.icon} size={34} />
                  </span>
                  <span>
                    <strong>{tool.title}</strong>
                    <span className="home-tool-description">
                      {tool.description}
                    </span>
                  </span>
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
