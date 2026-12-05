"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { searchPatientGuides, type GuideEntry } from "./patient-guide-search";
import styles from "./patient-reading.module.css";

const categories = [
  {
    category: "Lung conditions",
    label: "Lung conditions",
    id: "lung-conditions",
  },
  {
    category: "Equipment & tests",
    label: "Tests and equipment",
    id: "equipment-tests",
  },
  {
    category: "Living well",
    label: "Living well",
    id: "living-well",
  },
] as const;

export function PatientGuideDirectory({ guides }: { guides: GuideEntry[] }) {
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLParagraphElement>(null);
  const { matching, isSearching } = searchPatientGuides(guides, query);
  const groups = categories.flatMap((group) => {
    const entries = matching.filter(
      ({ category }) => category === group.category,
    );
    return entries.length > 0 ? [{ ...group, entries }] : [];
  });

  function clearSearch() {
    setQuery("");
    search.current?.focus();
  }

  return (
    <section
      className={styles.directory}
      aria-labelledby="patient-directory-title"
    >
      <h2 id="patient-directory-title">Find a guide</h2>
      <search className={styles.search} aria-label="Patient guides">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            results.current?.focus();
          }}
        >
          <label htmlFor="patient-guide-query">Search guide topics</label>
          <div className={styles.searchField}>
            <Icon name="search" size={19} />
            <input
              ref={search}
              id="patient-guide-query"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try asthma, inhaler, or oxygen"
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button type="button" onClick={clearSearch}>
                Clear
              </button>
            )}
          </div>
        </form>
      </search>

      {isSearching ? (
        <p
          ref={results}
          className={styles.resultsStatus}
          role="status"
          tabIndex={-1}
        >
          {matching.length === 0
            ? "No guides match. Try a topic name like asthma or oxygen."
            : `${matching.length} ${matching.length === 1 ? "guide" : "guides"} found.`}
        </p>
      ) : (
        groups.length > 0 && (
          <nav
            className={styles.categoryLinks}
            aria-label="Browse guides by topic"
          >
            {groups.map(({ id, category, label, entries }) =>
              category === "Living well" && entries.length === 1 ? (
                <Link
                  key={id}
                  href={`/patients/${entries[0].slug}`}
                  prefetch={false}
                >
                  {entries[0].title}
                </Link>
              ) : (
                <a key={id} href={`#${id}`}>
                  {label}
                </a>
              ),
            )}
          </nav>
        )
      )}

      {groups.map(({ label, id, entries }) => (
        <section
          className={styles.directoryGroup}
          id={id}
          key={id}
          tabIndex={-1}
        >
          <h3>{label}</h3>
          <ul className={styles.guideList} role="list">
            {entries.map(({ slug, title, plainTopic }) => (
              <li key={slug}>
                <Link href={`/patients/${slug}`} prefetch={false}>
                  <span>
                    <strong>{title}</strong>
                    {plainTopic && <span>{plainTopic}</span>}
                  </span>
                  <Icon name="arrow" size={17} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
