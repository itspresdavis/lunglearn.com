import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PathPreview } from "@/components/learning/path-preview";
import { topicPaths } from "@/content/topic-paths";
import { topicStepHref } from "@/lib/topic-navigation";

export const metadata: Metadata = {
  title: "Lung Learn — Free respiratory education",
  description:
    "Connected respiratory education: follow a topic through lessons, anatomy, calculations and practice. Free resources for patients, students and professionals.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <div className="signature-home section wrap-wide">
      <section className="signature-hero" aria-labelledby="home-title">
        <div className="signature-copy">
          <p className="kicker">An open library for respiratory learning</p>
          <h1 id="home-title">
            Respiratory care,
            <br />
            <em>connected.</em>
          </h1>
          <p className="signature-intro">
            Understand the science of breathing.
            <br />
            Connect what you learn to what you see.
          </p>
          <p className="signature-description">
            Lessons, anatomy, calculations and practice — brought together in
            clear learning paths. Essential education, freely available.
          </p>
          <div className="signature-actions">
            <Link className="btn" href="#learning-paths">
              Find your starting point <span aria-hidden="true">↓</span>
            </Link>
            <Link href="/atlas">
              Explore the anatomy atlas <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <p className="signature-access">
            No account needed to explore the public library.
          </p>
        </div>
        <figure className="signature-plate">
          <div className="plate-heading">
            <span>Inside the atlas</span>
            <span>01 / Thorax</span>
          </div>
          <Image
            src="/anatomy/thoracic-preview.png"
            alt="Preview of the existing adult male thoracic subset: chest wall, airway and neighboring structures. A simplified model, not a complete body."
            width={576}
            height={576}
            priority
            sizes="(max-width: 760px) 100vw, (max-width: 1100px) 60vw, 40vw"
          />
          <figcaption>
            <Link href="/atlas">
              From structure to understanding <span aria-hidden="true">↗</span>
            </Link>
            <span>Partial reference model · Educational draft</span>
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
      <nav
        className="signature-audiences"
        aria-label="Choose your learning path"
      >
        <Link href="/students">
          <span className="kicker">For students</span>
          <strong>Make the concepts click.</strong>
          <span>Courses, guided practice and study tools.</span>
          <b>Start learning ↗</b>
        </Link>
        <Link href="/professionals">
          <span className="kicker">For professionals</span>
          <strong>A clearer way to reference.</strong>
          <span>Find calculations, concepts and original sources.</span>
          <b>Browse references ↗</b>
        </Link>
        <Link href="/patients">
          <span className="kicker">For patients & families</span>
          <strong>Understand your lung health.</strong>
          <span>Plain-language guides and questions for your care team.</span>
          <b>Explore patient guides ↗</b>
        </Link>
      </nav>
      <section
        className="signature-learning"
        id="learning-paths"
        aria-labelledby="learning-title"
      >
        <header className="signature-section-heading">
          <div>
            <p className="kicker">One concept. More ways to understand it.</p>
            <h2 id="learning-title">
              Find the thread.
              <br />
              Follow it further.
            </h2>
          </div>
          <p>
            Choose a topic to see the actual sequence. Read a lesson, explore a
            tool, test your reasoning, then take the next step.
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
      <section className="signature-find" aria-labelledby="find-title">
        <div>
          <p className="kicker">Know what you need?</p>
          <h2 id="find-title">Go straight to it.</h2>
          <p>Search topics, abbreviations, structures and tools.</p>
        </div>
        <form
          action="/search"
          className="home-search"
          role="search"
          aria-label="Find a topic"
        >
          <label className="sr-only" htmlFor="home-query">
            What do you want to understand?
          </label>
          <input
            id="home-query"
            name="q"
            type="search"
            maxLength={160}
            placeholder="Try ABG, COPD or oxygen delivery"
            required
          />
          <button className="btn" type="submit">
            Search
          </button>
        </form>
      </section>
      <aside className="home-standards">
        <div>
          <h2>Useful education starts with honesty.</h2>
          <p>
            Clinical drafts await qualified human review. We show sources,
            review status and the limits of each resource. Paid memberships are
            not on sale.
          </p>
        </div>
        <div>
          <Link href="/editorial">Our editorial standards ↗</Link>
          <Link href="/resources">What works today ↗</Link>
          <Link href="/pricing">Free access & memberships ↗</Link>
        </div>
      </aside>
    </div>
  );
}
