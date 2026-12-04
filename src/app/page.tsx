import type { Metadata } from "next";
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
    href: "/academy",
    icon: "book",
    title: "Courses and lessons",
    description: "Study respiratory care, from the basics to ventilation.",
  },
  {
    href: "/atlas",
    icon: "lungs",
    title: "Anatomy atlas",
    description: "Look up a structure or open the 3D model.",
  },
  {
    href: "/practice/abg/quick",
    icon: "pulse",
    title: "ABG practice",
    description: "Interpret arterial blood gases and check your answers.",
  },
  {
    href: "/calculators",
    icon: "calculator",
    title: "Calculators",
    description: "Use respiratory formulas and see worked examples.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="learning-home section wrap">
      <header className="home-heading">
        <h1>Respiratory therapy</h1>
        <p>Free to use. No account needed.</p>
      </header>
      <nav className="home-study-links" aria-label="Study tools">
        <ul role="list">
          {studyTools.map((tool) => (
            <li key={tool.href}>
              <Link href={tool.href}>
                <Icon name={tool.icon} size={22} />
                <span>
                  <strong>{tool.title}</strong>
                  <span>{tool.description}</span>
                </span>
                <Icon name="arrow" size={18} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="home-quick-links">
        <Link href="#learning-paths">Study by topic</Link>
        <Link href="/learn">My learning</Link>
      </div>
      <section className="home-audiences" aria-labelledby="home-audience-title">
        <h2 id="home-audience-title">Resources by audience</h2>
        <nav className="home-audience-links" aria-label="Find resources for">
          <Link href="/students">Students</Link>
          <Link href="/professionals">Professionals</Link>
          <Link href="/patients">Patients and families</Link>
          <Link href="/educators">Educators</Link>
        </nav>
      </section>
      <section
        className="home-topics"
        id="learning-paths"
        tabIndex={-1}
        aria-labelledby="learning-title"
      >
        <h2 id="learning-title">Study by topic</h2>
        <PathPreview paths={topicPaths} />
      </section>
      <aside className="home-editorial" aria-label="Clinical review">
        <Link href="/editorial">Editorial standards</Link>
      </aside>
    </div>
  );
}
