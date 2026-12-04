"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { PatientGuide } from "@/content/patient-guides";
import styles from "./patient-reading.module.css";

type GuideEntry = Pick<
  PatientGuide,
  "category" | "slug" | "title" | "summary"
> & { plainTopic?: string };

const categories = [
  {
    category: "Lung conditions",
    label: "Lung conditions",
    action: "Understand a lung condition",
    id: "lung-conditions",
  },
  {
    category: "Equipment & tests",
    label: "Tests and equipment",
    action: "Read about a test or device",
    id: "equipment-tests",
  },
  {
    category: "Living well",
    label: "Living well",
    action: "Explore rehabilitation",
    id: "living-well",
  },
] as const;

export function PatientGuideDirectory({ guides }: { guides: GuideEntry[] }) {
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const terms = query
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
  const matching = guides.filter(({ slug, title, plainTopic, summary }) => {
    const name =
      `${title} ${plainTopic ?? ""} ${slug.replaceAll("-", " ")} ${summary}`.toLowerCase();
    return terms.every((term) => name.includes(term));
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
          />
          {query && (
            <button type="button" onClick={clearSearch}>
              Clear
            </button>
          )}
        </div>
      </search>

      {terms.length > 0 ? (
        <p className={styles.resultsStatus} role="status">
          {matching.length === 0
            ? "No guides match. Try a topic name like asthma or oxygen."
            : `${matching.length} ${matching.length === 1 ? "guide" : "guides"} found.`}
        </p>
      ) : (
        <nav
          className={styles.categoryLinks}
          aria-label="Browse guides by topic"
        >
          {categories.map(({ id, action }) => (
            <a key={id} href={`#${id}`}>
              {action}
            </a>
          ))}
        </nav>
      )}

      {categories.map(({ category, label, id }) => {
        const entries = matching.filter((guide) => guide.category === category);
        if (!entries.length) return null;
        return (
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
                  <Link href={`/patients/${slug}`}>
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
        );
      })}
    </section>
  );
}
