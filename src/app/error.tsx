"use client";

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
      <button type="button" className="btn" onClick={() => reset()}>
        Try again
      </button>
    </section>
  );
}
