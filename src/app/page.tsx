import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PathPreview } from "@/components/learning/path-preview";
import { topicPaths } from "@/content/topic-paths";
import { topicStepHref } from "@/lib/topic-navigation";
import { GuestLearningDesk } from "@/components/learning/guest-learning";
import { lessons } from "@/content/curriculum";
import { anatomyRecords } from "@/content/anatomy";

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
          <p className="kicker">Free respiratory education</p>
          <h1 id="home-title">
            Understand
            <br />
            <em>respiratory care.</em>
          </h1>
          <p className="signature-intro">
            Study respiratory physiology, explore 3D anatomy and work through
            practice questions and fictional clinical cases.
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
            Free to read and practice. No account required.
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
          <Image
            src="/anatomy/thoracic-preview.png"
            alt="Front view of the partial thoracic model, showing the rib cage and central airway."
            width={576}
            height={576}
            priority
            sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 40vw"
          />
          <figcaption>
            <Link href="/atlas">
              Explore the thorax in 3D <span aria-hidden="true">↗</span>
            </Link>
            <span>Partial adult male model. Clinical review pending.</span>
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
            <p className="kicker">Lessons, anatomy and practice</p>
            <h2 id="learning-title">Choose a topic.</h2>
          </div>
          <p>
            Start with an explanation, examine the relevant anatomy or
            calculation, then work through questions and cases on the same
            subject.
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
            <p className="kicker">Resources for your needs</p>
            <h2 id="audience-title">Where would you like to begin?</h2>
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
            await qualified human review. All learning resources and tools are
            free, without a paid membership.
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
