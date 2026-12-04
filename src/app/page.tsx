import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PathPreview } from "@/components/learning/path-preview";
import { Icon } from "@/components/ui/icon";
import { topicPaths } from "@/content/topic-paths";

export const metadata: Metadata = {
  title: "Lung Learn | Free respiratory education",
  description:
    "Study respiratory physiology, explore anatomy, use educational calculators and practice clinical reasoning. Free resources for students, professionals and patients.",
  alternates: { canonical: "/" },
};

const studyTools = [
  {
    href: "/atlas",
    icon: "lungs",
    title: "Anatomy atlas",
    description: "Find airways, the diaphragm, and pulmonary vessels.",
  },
  {
    href: "/practice/abg/quick",
    icon: "practice",
    title: "ABG practice",
    description: "Interpret a sample and check your acid–base reasoning.",
  },
  {
    href: "/calculators",
    icon: "calculator",
    title: "Clinical calculators",
    description: "Work through respiratory formulas and their assumptions.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="signature-home section wrap-wide">
      <section className="signature-hero" aria-labelledby="home-title">
        <div className="signature-copy">
          <h1 id="home-title">
            <span>Respiratory care,</span> <span>one topic at a time.</span>
          </h1>
          <p className="signature-intro">
            Free lessons, anatomy, and hands-on practice for respiratory care.
          </p>
          <div className="signature-actions">
            <Link className="btn" href="#learning-paths">
              Start learning
            </Link>
            <Link className="signature-text-link" href="/atlas">
              Browse the anatomy atlas
            </Link>
          </div>
        </div>
        <figure className="signature-plate">
          <div className="plate-anatomy">
            <Image
              src="/anatomy/thoracic-plate.webp"
              alt="Front view of a partial thoracic model showing the rib cage and central airways."
              width={1000}
              height={750}
              priority
              sizes="(max-width: 720px) calc(100vw - 36px), (max-width: 1080px) 45vw, 500px"
            />
          </div>
          <figcaption>
            Partial adult male thorax. Clinical review pending. BodyParts3D ©
            Database Center for Life Science,{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
            .
          </figcaption>
        </figure>
      </section>
      <section className="signature-tools" aria-labelledby="study-tools-title">
        <h2 id="study-tools-title">Study tools</h2>
        <ul role="list">
          {studyTools.map((tool) => (
            <li key={tool.href}>
              <Link href={tool.href}>
                <Icon name={tool.icon} size={25} />
                <strong>{tool.title}</strong>
                <span>{tool.description}</span>
                <Icon className="tool-arrow" name="arrow" size={18} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section
        className="signature-audiences"
        aria-labelledby="home-audience-title"
      >
        <h2 id="home-audience-title">For you</h2>
        <nav className="home-audience-links" aria-label="Find resources for">
          <Link href="/students">Students</Link>
          <Link href="/professionals">Professionals</Link>
          <Link href="/patients">Patients and families</Link>
          <Link href="/educators">Educators</Link>
        </nav>
      </section>
      <section
        className="signature-learning"
        id="learning-paths"
        tabIndex={-1}
        aria-labelledby="learning-title"
      >
        <h2 id="learning-title">Study by topic</h2>
        <PathPreview paths={topicPaths} />
      </section>
      <aside
        className="signature-editorial"
        aria-label="Learning access and review"
      >
        <p>All learning resources are free. No account required.</p>
        <Link href="/learn">My learning</Link>
        <Link href="/editorial">Editorial standards</Link>
      </aside>
    </div>
  );
}
