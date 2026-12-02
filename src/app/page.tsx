import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PathPreview } from "@/components/learning/path-preview";
import { topicPaths } from "@/content/topic-paths";
import { topicStepHref } from "@/lib/topic-navigation";
import { GuestLearningDesk } from "@/components/learning/guest-learning";
import { Icon } from "@/components/ui/icon";
import { lessons } from "@/content/curriculum";
import { anatomyRecords } from "@/content/anatomy";
import { atlasHref } from "@/lib/atlas-location";

export const metadata: Metadata = {
  title: "Lung Learn | Free respiratory education",
  description:
    "Study respiratory physiology, explore anatomy, use educational calculators and practice clinical reasoning. Free resources for students, professionals and patients.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <div className="signature-home section wrap-wide">
      <section className="signature-hero" aria-labelledby="home-title">
        <div className="signature-copy">
          <p className="kicker">Free respiratory education</p>
          <h1 id="home-title">
            Understand
            <br />
            <em>respiratory care.</em>
          </h1>
          <p className="signature-intro">
            Learn respiratory concepts with lessons, anatomy, calculators and
            practice. Find clear lung health information for patients and
            families, too.
          </p>
          <div className="signature-actions">
            <Link className="btn" href="#learning-paths">
              Choose a topic
              <Icon name="arrow" size={16} className="home-jump-icon" />
            </Link>
            <Link className="btn-quiet" href="/atlas">
              Open anatomy atlas <Icon name="arrow" size={16} />
            </Link>
          </div>
          <p className="signature-access">
            All learning resources are free. No account required.
          </p>
          <nav className="home-audience-links" aria-label="Find resources for">
            <span>What brings you here?</span>
            <Link href="/students">I’m studying respiratory therapy</Link>
            <Link href="/professionals">I’m a healthcare professional</Link>
            <Link href="/patients">I want to understand lung health</Link>
            <Link href="/educators">I teach respiratory care</Link>
          </nav>
          <nav
            className="signature-shortcuts"
            aria-label="Open a learning activity"
          >
            <Link href="/practice/abg">Blood gas lab</Link>
            <Link href="/practice/ventilation">Ventilation lab</Link>
            <Link href="/board-prep">Practice questions</Link>
            <Link href="/calculators">Calculators</Link>
            <Link href="/professionals/ce-finder">CEU Finder</Link>
          </nav>
          <GuestLearningDesk
            compact
            lessons={lessons.map(({ course, slug, title }) => ({
              course,
              slug,
              title,
            }))}
            structures={anatomyRecords.map(({ id, name }) => ({ id, name }))}
          />
        </div>
        <figure className="signature-plate">
          <div className="plate-heading">
            <span>Anatomy atlas</span>
            <span>Anterior view</span>
          </div>
          <div className="plate-anatomy">
            <Image
              src="/anatomy/thoracic-preview.png"
              alt="Front view of the partial thoracic model, showing the rib cage and central airway."
              width={576}
              height={576}
              priority
              sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 40vw"
            />
          </div>
          <figcaption>
            <Link href="/atlas">
              Explore the thorax in 3D <Icon name="arrow" size={16} />
            </Link>
            <span>Partial adult male model. Clinical review pending.</span>
            <nav
              className="plate-structures"
              aria-label="Explore a structure in 3D"
            >
              <Link href={atlasHref({ structure: "fma-7394", view: "3d" })}>
                Trachea
              </Link>
              <Link href={atlasHref({ structure: "fma-68418", view: "3d" })}>
                Right main bronchus
              </Link>
              <Link href={atlasHref({ structure: "fma-13295", view: "3d" })}>
                Diaphragm
              </Link>
            </nav>
            <small>
              BodyParts3D © Database Center for Life Science ·{" "}
              <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html">
                CC BY 4.0
              </a>{" "}
              · Simplified subset
            </small>
          </figcaption>
        </figure>
      </section>
      <section
        className="signature-learning"
        id="learning-paths"
        tabIndex={-1}
        aria-labelledby="learning-title"
      >
        <header className="signature-section-heading">
          <div>
            <h2 id="learning-title">Choose a subject to study</h2>
          </div>
          <p>
            Select a subject to see its lesson, related tools and practice. You
            can follow the steps in order or open any activity.
          </p>
        </header>
        <PathPreview
          paths={topicPaths.map((path) => ({
            slug: path.slug,
            title: path.title,
            summary: path.summary,
            steps: path.steps.map((step) => ({
              title: step.title,
              stage: step.stage,
              purpose: step.purpose,
              href: topicStepHref(path.slug, step.href),
            })),
          }))}
        />
      </section>
      <aside className="home-standards" aria-labelledby="standards-title">
        <div>
          <h2 id="standards-title">Sources and clinical review</h2>
          <p>
            Clinical resources show their sources and review status. Drafts
            await qualified human review. Read the source material and review
            details alongside the teaching content.
          </p>
        </div>
        <div>
          <Link href="/editorial">Editorial standards</Link>
          <Link href="/resources">Available features</Link>
          <Link href="/pricing">Free access</Link>
        </div>
      </aside>
    </div>
  );
}
