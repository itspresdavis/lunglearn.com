import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { resourceCounts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Lung Learn — Respiratory therapy education",
  description:
    "Explore respiratory anatomy, educational calculators, practice questions, and career guides for respiratory therapy students and therapists.",
  alternates: { canonical: "/" },
};

const directory = [
  {
    title: "Study",
    links: [
      ["/atlas", "Atlas"],
      ["/academy", "Academy"],
      ["/diseases", "Diseases"],
      ["/pharmacology", "Pharmacology"],
    ],
  },
  {
    title: "Practice",
    links: [
      ["/calculators", "Calculators"],
      ["/board-prep", "Board prep"],
      ["/simulations", "Simulations"],
      ["/reference", "Reference"],
    ],
  },
  {
    title: "Career",
    links: [
      ["/explore", "Explore respiratory therapy"],
      ["/schools", "Find a school"],
      ["/study", "Study desk"],
      ["/educators", "Educator resources"],
    ],
  },
] as const;

export default function HomePage() {
  const counts = resourceCounts();

  return (
    <div className="home">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-intro">
          <h1 id="home-title">
            Respiratory care,
            <br />
            understood.
          </h1>
          <p>
            A focused library for respiratory therapy students and practicing
            therapists. Explore anatomy, work through the fundamentals, and put
            your knowledge into practice.
          </p>
          <div className="actions">
            <Link className="btn" href="/atlas">
              Explore the atlas
            </Link>
            <Link className="btn-quiet" href="/academy">
              Find your next lesson
            </Link>
          </div>
        </div>
        <Link
          className="atlas-feature"
          href="/atlas"
          aria-label="Explore the interactive thoracic atlas"
        >
          <Image
            src="/anatomy/thoracic-preview.png"
            alt="Anterior view of the thoracic structures in the BodyParts3D atlas"
            width={576}
            height={576}
            priority
            sizes="(max-width: 900px) 100vw, 45vw"
          />
          <div className="atlas-caption">
            <strong>
              The thoracic atlas <span aria-hidden="true">↗</span>
            </strong>
            <span>{counts.anatomyMeshes} structures · Interactive 3D</span>
            <small>BodyParts3D · CC BY 4.0</small>
          </div>
        </Link>
      </section>
      <nav className="home-directory wrap-wide" aria-label="Learning resources">
        {directory.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            <ul>
              {section.links.map(([href, title]) => (
                <li key={href}>
                  <Link href={href}>
                    <span>{title}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </div>
  );
}
