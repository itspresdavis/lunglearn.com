import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section wrap">
      <div className="missing-page">
        <h1>Page not found</h1>
        <p>Look for a lesson, structure, or tool by name.</p>
        <div className="actions">
          <Link className="btn" href="/search">
            Search Lung Learn
          </Link>
          <Link className="btn-quiet" href="/">
            Back home
          </Link>
        </div>
      </div>
    </section>
  );
}
