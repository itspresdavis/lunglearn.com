import type { Metadata } from "next";
import Link from "next/link";
import { TopicIndex } from "@/components/topic-index";

export const metadata: Metadata = {
  title: "Lung Learn — Free respiratory education",
  description:
    "Connected respiratory education: follow a topic through lessons, anatomy, calculations and practice. Free resources for patients, students and professionals.",
  alternates: { canonical: "/" },
};
export default function HomePage() {
  return (
    <div className="editorial-home section wrap-wide">
      <section className="home-opening" aria-labelledby="home-title">
        <div>
          <h1 id="home-title">
            Respiratory care,
            <br />
            connected.
          </h1>
          <p className="home-intro">
            Learn a concept. See the anatomy. Work through a case.
          </p>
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
              placeholder="What do you want to understand?"
              required
            />
            <button className="btn" type="submit">
              Search
            </button>
          </form>
        </div>
        <nav className="home-audiences" aria-label="Choose your learning path">
          <Link href="/patients">
            <strong>Patients & families</strong>
            <span>Understand lung health</span>
          </Link>
          <Link href="/students">
            <strong>Students</strong>
            <span>Build clinical understanding</span>
          </Link>
          <Link href="/professionals">
            <strong>Professionals</strong>
            <span>Find a reference</span>
          </Link>
        </nav>
      </section>
      <section className="home-topics" aria-labelledby="home-topics-title">
        <div>
          <h2 id="home-topics-title">Study by topic</h2>
          <p>A clear sequence through the resources you need.</p>
        </div>
        <TopicIndex />
      </section>
      <aside className="home-standards">
        <div>
          <h2>Built for learning. Clear about its limits.</h2>
          <p>
            Clinical drafts await qualified human review. Essential resources
            are free.
          </p>
        </div>
        <div>
          <Link href="/editorial">How review works</Link>
          <Link href="/resources">What is available</Link>
        </div>
      </aside>
    </div>
  );
}
