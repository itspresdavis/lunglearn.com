"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <section className="section wrap narrow">
      <h1>This page could not load.</h1>
      <p>
        Please try again. If the problem continues, return to the course
        library.
      </p>
      <div className="actions">
        <button type="button" className="btn" onClick={reset}>
          Try again
        </button>
        <Link className="btn-quiet" href="/academy" prefetch={false}>
          Go to the course library
        </Link>
      </div>
    </section>
  );
}
