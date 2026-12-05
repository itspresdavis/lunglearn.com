import type { Metadata } from "next";
import Link from "next/link";
import { LibrarySearchForm } from "@/components/library-search-form";
import { Icon } from "@/components/ui/icon";
import { queryCatalog, suggestCatalogQuery } from "@/lib/catalog";
import { publicationRecords } from "@/lib/publication-records";
import { getAnatomy } from "@/content/anatomy";
import { atlasHref } from "@/lib/atlas-location";
import { isIndexable } from "@/lib/editorial";
import { paginateSearch, searchHref } from "@/lib/search-page";
import "@/styles/search.css";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: false },
};

const suggestions = [
  "Asthma",
  "Oxygen",
  "ABG",
  "Inhalers",
  "Trachea",
  "Breathing tests",
];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    type?: string | string[];
    page?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const q = (typeof params.q === "string" ? params.q : "").slice(0, 160).trim();
  const allHits = q ? queryCatalog(q, Infinity) : [];
  const suggestedQuery =
    q && !allHits.length ? suggestCatalogQuery(q) : undefined;
  const counts = new Map<string, number>();
  for (const hit of allHits)
    counts.set(hit.type, (counts.get(hit.type) ?? 0) + 1);
  const types = [...counts.keys()].sort();
  const type =
    typeof params.type === "string" && types.includes(params.type)
      ? params.type
      : "";
  const matches = type ? allHits.filter((hit) => hit.type === type) : allHits;
  const results = paginateSearch(matches, params.page);
  const hits = results.items;
  const publications = new Map(
    publicationRecords().map((record) => [record.href, record.item]),
  );
  return (
    <section className="section wrap search-page">
      <header className="search-intro">
        <h1>Search the library</h1>
        {!q && (
          <p>Find lessons, atlas structures, patient guides, and tools.</p>
        )}
        <LibrarySearchForm query={q} />
      </header>
      {q && (
        <div className="search-results-bar">
          <p className="search-result-summary" role="status">
            {matches.length
              ? `${matches.length} ${matches.length === 1 ? "result" : "results"} for “${q}”${type ? ` · ${type}` : ""}.${results.pages > 1 ? ` Showing ${results.start}–${results.end}.` : ""}`
              : `No results for “${q}”.${suggestedQuery ? "" : " Try a shorter search or choose a topic below."}`}
          </p>
          {types.length > 1 && (
            <form
              action="/search"
              method="get"
              className="search-result-filter"
              aria-label="Filter results"
            >
              <input type="hidden" name="q" value={q} />
              <label htmlFor="search-result-type">Result type</label>
              <select
                key={type}
                id="search-result-type"
                name="type"
                defaultValue={type}
              >
                <option value="">All results ({allHits.length})</option>
                {types.map((category) => (
                  <option key={category} value={category}>
                    {category} ({counts.get(category)})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="btn-quiet"
                aria-label="Apply result type"
              >
                Apply
              </button>
            </form>
          )}
          {type && (
            <Link className="search-clear-filter" href={searchHref(q, "")}>
              Clear filter
            </Link>
          )}
        </div>
      )}
      {suggestedQuery && (
        <p className="search-correction">
          Try searching for{" "}
          <Link href={searchHref(suggestedQuery)}>{suggestedQuery}</Link>.
        </p>
      )}
      {hits.length ? (
        <>
          <ol className="search-results" start={results.start}>
            {hits.map((hit) => {
              const publication = publications.get(
                hit.publicationHref ?? hit.href,
              );
              const anatomy = hit.href.startsWith("/atlas/")
                ? getAnatomy(hit.href.slice(7))
                : undefined;
              return (
                <li key={hit.id}>
                  <Link href={hit.href}>
                    <span className="search-result-type">{hit.type}</span>
                    <h2>{hit.title}</h2>
                    {hit.excerpt && <p>{hit.excerpt}</p>}
                    {(publication || hit.type === "Study path") && (
                      <span className="review-caption">
                        {publication && isIndexable(publication)
                          ? "Editorially approved"
                          : "Draft or review required"}
                      </span>
                    )}
                    <Icon
                      className="search-result-arrow"
                      name="arrow"
                      size={19}
                    />
                  </Link>
                  {anatomy?.mesh && (
                    <Link
                      className="search-atlas-action"
                      href={atlasHref(
                        { structure: anatomy.id, view: "3d" },
                        { hash: "#atlas-model-workspace" },
                      )}
                      aria-label={`Open in 3D atlas for ${anatomy.name}`}
                    >
                      Open in 3D atlas
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
          {results.pages > 1 && (
            <nav className="search-pagination" aria-label="Search result pages">
              {results.page > 1 ? (
                <Link href={searchHref(q, type, results.page - 1)} rel="prev">
                  ← Previous results
                </Link>
              ) : (
                <span />
              )}
              <span>
                Page {results.page} of {results.pages}
              </span>
              {results.page < results.pages ? (
                <Link href={searchHref(q, type, results.page + 1)} rel="next">
                  Next results →
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </>
      ) : (
        <section
          className="search-suggestions"
          aria-labelledby="suggestions-title"
        >
          <h2 id="suggestions-title">Try a topic</h2>
          <div>
            {suggestions
              .filter((topic) => topic.toLowerCase() !== suggestedQuery)
              .map((topic) => (
                <Link
                  key={topic}
                  href={`/search?${new URLSearchParams({ q: topic })}`}
                >
                  {topic}
                  <Icon name="arrow" size={14} />
                </Link>
              ))}
          </div>
          <p>
            <Link href="/resources">Browse the site guide</Link> or{" "}
            <Link href="/academy">start a course</Link>.
          </p>
        </section>
      )}
    </section>
  );
}
