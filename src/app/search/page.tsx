import type { Metadata } from "next";
import Link from "next/link";
import { queryCatalog } from "@/lib/catalog";
import { publicationRecords } from "@/lib/publication-records";
import { getAnatomy } from "@/content/anatomy";
import { atlasHref } from "@/lib/atlas-location";
import { isIndexable } from "@/lib/editorial";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: false },
};

const suggestions = ["Asthma", "Oxygen", "ABG", "Inhalers", "Trachea"];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; type?: string | string[] }>;
}) {
  const params = await searchParams;
  const q = (typeof params.q === "string" ? params.q : "").slice(0, 160).trim();
  const allHits = q ? queryCatalog(q, Infinity) : [];
  const types = [...new Set(allHits.map((hit) => hit.type))].sort();
  const type =
    typeof params.type === "string" && types.includes(params.type)
      ? params.type
      : "";
  const matches = type ? allHits.filter((hit) => hit.type === type) : allHits;
  const hits = matches.slice(0, 24);
  const publications = new Map(
    publicationRecords().map((record) => [record.href, record.item]),
  );
  const hrefFor = (category: string) =>
    `/search?${new URLSearchParams({ q, ...(category ? { type: category } : {}) })}`;
  return (
    <section className="section wrap">
      <header className="page-heading">
        <p className="kicker">Find your next step</p>
        <h1>Search the library</h1>
        <p>Look up a topic, medicine, structure or formula.</p>
      </header>
      <form
        className="finder"
        action="/search"
        role="search"
        aria-label="Library search"
      >
        <label className="sr-only" htmlFor="library-query">
          Search topic
        </label>
        <input
          id="library-query"
          type="search"
          name="q"
          maxLength={160}
          defaultValue={q}
          placeholder="Try asthma, oxygen or ABG"
        />
        <button className="btn" type="submit">
          Search
        </button>
      </form>
      {allHits.length > 0 && (
        <nav className="search-filters" aria-label="Filter search results">
          <Link href={hrefFor("")} aria-current={!type ? "page" : undefined}>
            All ({allHits.length})
          </Link>
          {types.map((category) => (
            <Link
              key={category}
              href={hrefFor(category)}
              aria-current={type === category ? "page" : undefined}
            >
              {category} (
              {allHits.filter((hit) => hit.type === category).length})
            </Link>
          ))}
        </nav>
      )}
      <p className="muted" role="status">
        {q
          ? matches.length
            ? `${matches.length} ${matches.length === 1 ? "result" : "results"} for “${q}”${type ? ` · ${type}` : ""}.${matches.length > hits.length ? ` Showing the best ${hits.length}. Choose a resource type to narrow your search.` : ""}`
            : `No results for “${q}”. Try a shorter topic or one of the suggestions below.`
          : "Search free lessons, patient guides and reference tools. No account needed."}
      </p>
      {hits.length ? (
        <>
          <p className="review-caption">
            Check each resource’s review status. Search results are educational
            resources, not treatment advice.
          </p>
          <ul className="search-results">
            {hits.map((hit) => {
              const publication = publications.get(hit.href);
              const anatomy = hit.href.startsWith("/atlas/")
                ? getAnatomy(hit.href.slice(7))
                : undefined;
              return (
                <li key={hit.id}>
                  <Link href={hit.href}>
                    <span className="search-result-type">
                      {hit.type} ·{" "}
                      {hit.access === "free" ? "Free" : "Student Plus"}
                    </span>
                    <h2>{hit.title}</h2>
                    {hit.excerpt && <p>{hit.excerpt}</p>}
                    {(publication || hit.type === "Study path") && (
                      <span className="review-caption">
                        {publication && isIndexable(publication)
                          ? "Editorially approved · See review details"
                          : "Draft or review required · Check source details"}
                      </span>
                    )}
                  </Link>
                  {anatomy?.mesh && (
                    <Link
                      className="search-atlas-action"
                      href={atlasHref({ structure: anatomy.id })}
                    >
                      Open in 3D atlas
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <section
          className="search-suggestions"
          aria-labelledby="suggestions-title"
        >
          <h2 id="suggestions-title">Try a topic</h2>
          <div>
            {suggestions.map((topic) => (
              <Link
                key={topic}
                href={`/search?${new URLSearchParams({ q: topic })}`}
              >
                {topic} →
              </Link>
            ))}
          </div>
          <p>
            Prefer to browse?{" "}
            <Link href="/resources">Choose a learning tool</Link> or{" "}
            <Link href="/academy">start a course</Link>.
          </p>
        </section>
      )}
    </section>
  );
}
