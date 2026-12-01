import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PathPreview } from "@/components/learning/path-preview";
import { topicPaths } from "@/content/topic-paths";
import { topicStepHref } from "@/lib/topic-navigation";
import { GuestLearningDesk } from "@/components/learning/guest-learning";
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
  const firstPath = topicPaths[0];
  const firstLesson = firstPath.steps[0];

  return (
    <div className="signature-home section wrap-wide">
      <section className="signature-hero" aria-labelledby="home-title">
        <div className="signature-copy">
          <p className="kicker">Respiratory therapy education</p>
          <h1 id="home-title">
            Understand
            <br />
            <em>respiratory care.</em>
          </h1>
          <p className="signature-intro">
            Learn the physiology behind respiratory care. Explore anatomy, work
            through calculations and test your understanding with questions and
            fictional cases.
          </p>
          <div className="signature-actions">
            <Link
              className="btn"
              href={topicStepHref(firstPath.slug, firstLesson.href)}
            >
              Start learning <span aria-hidden="true">→</span>
            </Link>
            <Link className="btn-quiet" href="/atlas">
              Open anatomy atlas <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <p className="signature-access">
            All learning resources are free. No account required.
          </p>
          <nav
            className="signature-shortcuts"
            aria-label="Open a learning activity"
          >
            <Link href="/practice/abg">Blood gas lab</Link>
            <Link href="/practice/ventilation">Ventilation lab</Link>
            <Link href="/board-prep">Practice questions</Link>
            <Link href="/calculators">Calculators</Link>
          </nav>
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
              Explore the thorax in 3D <span aria-hidden="true">↗</span>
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
      <GuestLearningDesk
        compact
        lessons={lessons.map(({ course, slug, title }) => ({
          course,
          slug,
          title,
        }))}
        structures={anatomyRecords.map(({ id, name }) => ({ id, name }))}
      />
      <section
        className="signature-learning"
        id="learning-paths"
        aria-labelledby="learning-title"
      >
        <header className="signature-section-heading">
          <div>
            <h2 id="learning-title">What are you studying?</h2>
          </div>
          <p>
            Each subject brings the lesson, relevant tools and practice
            together. Start at the beginning or go straight to an activity.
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
      <section
        className="signature-audience-section"
        aria-labelledby="audience-title"
      >
        <header className="signature-section-heading">
          <div>
            <h2 id="audience-title">Find what you need.</h2>
          </div>
        </header>
        <nav className="signature-audiences" aria-label="Resources by audience">
          <Link href="/students">
            <strong>Students</strong>
            <span>
              Respiratory therapy lessons, anatomy, calculations and practice.
            </span>
            <b>
              Browse student resources <span aria-hidden="true">↗</span>
            </b>
          </Link>
          <Link href="/professionals">
            <strong>Healthcare professionals</strong>
            <span>
              Clinical educational references, equations and original sources.
            </span>
            <b>
              Find a reference <span aria-hidden="true">↗</span>
            </b>
          </Link>
          <Link href="/patients">
            <strong>Patients & families</strong>
            <span>
              Plain-language information about lung conditions, tests and
              treatments.
            </span>
            <b>
              Read patient guides <span aria-hidden="true">↗</span>
            </b>
          </Link>
        </nav>
      </section>
      <section className="signature-find" aria-labelledby="find-title">
        <div>
          <h2 id="find-title">Find a specific resource.</h2>
          <p>
            Search a condition, anatomical structure, equation or abbreviation.
          </p>
        </div>
        <form
          action="/search"
          className="home-search"
          role="search"
          aria-label="Search learning resources"
        >
          <label className="sr-only" htmlFor="home-query">
            Topic or resource
          </label>
          <input
            id="home-query"
            name="q"
            type="search"
            maxLength={160}
            placeholder="Try ABG, COPD or diaphragm"
            required
          />
          <button className="btn" type="submit">
            Search
          </button>
        </form>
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
          <Link href="/editorial">
            Editorial standards <span aria-hidden="true">↗</span>
          </Link>
          <Link href="/resources">
            Available features <span aria-hidden="true">↗</span>
          </Link>
          <Link href="/pricing">
            Free access <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </aside>
    </div>
  );
}
