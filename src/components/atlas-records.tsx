"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { atlasHref, parseAtlasLocation } from "@/lib/atlas-location";
import type { LessonSource, TopicContext } from "@/lib/topic-navigation";
import styles from "./atlas-records.module.css";

const RESULT_BATCH = 8;

type RecordSummary = {
  id: string;
  name: string;
  synonyms: string[];
  mesh: string | null;
  respiratory: boolean;
  cardiovascular?: boolean;
};
export function AtlasRecords({
  records,
  lessonSources = [],
  topics = [],
}: {
  records: RecordSummary[];
  lessonSources?: readonly LessonSource[];
  topics?: readonly TopicContext[];
}) {
  const params = useSearchParams();
  const sources = { lessons: lessonSources, topics };
  const location = parseAtlasLocation(Object.fromEntries(params), sources);
  const context = {
    topic: location.topic,
    from: location.from,
    view: location.view,
  };
  const options = { search: params.toString(), sources };
  const recordSearch = new URL(
    atlasHref(context, options),
    "https://lunglearn.invalid",
  ).search;
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [limit, setLimit] = useState(RESULT_BATCH);
  const searchField = useRef<HTMLInputElement>(null);
  const nextResult = useRef<string | null>(null);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = records.filter((record) => {
    const inGroup =
      group === "all" ||
      (group === "text" && !record.mesh) ||
      (group === "cardiovascular" && record.cardiovascular) ||
      (group === "respiratory" && record.respiratory);
    const searchable = [record.name, ...record.synonyms]
      .join(" ")
      .toLowerCase();
    return inGroup && terms.every((term) => searchable.includes(term));
  });
  const visible = matches.slice(0, limit);
  const nextCount = Math.min(RESULT_BATCH, matches.length - visible.length);

  useEffect(() => {
    if (nextResult.current) {
      document.getElementById(`directory-${nextResult.current}`)?.focus();
      nextResult.current = null;
    }
  }, [limit]);

  function updateQuery(value: string) {
    setQuery(value);
    setLimit(RESULT_BATCH);
  }

  function clearSearch() {
    updateQuery("");
    searchField.current?.focus();
  }

  return (
    <section
      id="records"
      className={styles.directory}
      aria-labelledby="records-title"
      tabIndex={-1}
    >
      <h2 id="records-title">Find a structure</h2>
      <p className={styles.intro}>
        Open an anatomy record for its explanation and sources, or view the
        structure in 3D when available.
      </p>
      <search className={styles.filters} aria-label="Search anatomy records">
        <div className={styles.field}>
          <label htmlFor="anatomy-directory-query">Search anatomy</label>
          <div className={styles.searchField}>
            <Icon name="search" size={19} />
            <input
              id="anatomy-directory-query"
              ref={searchField}
              type="search"
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              placeholder="Try trachea or pleura"
            />
            {query && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                <Icon name="close" size={18} />
              </button>
            )}
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="anatomy-directory-group">Structure group</label>
          <select
            id="anatomy-directory-group"
            value={group}
            onChange={(event) => {
              setGroup(event.target.value);
              setLimit(RESULT_BATCH);
            }}
          >
            <option value="all">All structures</option>
            <option value="respiratory">Respiratory anatomy</option>
            <option value="cardiovascular">Heart & pulmonary vessels</option>
            <option value="text">Text & diagrams only</option>
          </select>
        </div>
      </search>
      <p role="status" className={styles.resultCount}>
        {matches.length === 0
          ? "No structures match."
          : visible.length < matches.length
            ? `Showing ${visible.length} of ${matches.length} structures`
            : `${matches.length} ${matches.length === 1 ? "structure" : "structures"}`}
      </p>
      {matches.length ? (
        <ul className={styles.results} role="list">
          {visible.map((record) => (
            <li key={record.id}>
              <Link
                className={styles.record}
                id={`directory-${record.id}`}
                href={`/atlas/${encodeURIComponent(record.id)}${recordSearch}`}
              >
                {record.name}
                {record.mesh ? null : <span>Text record</span>}
              </Link>
              {record.mesh && (
                <Link
                  className={styles.model}
                  aria-label={`Open in 3D: ${record.name}`}
                  href={atlasHref(
                    { ...context, structure: record.id, view: "3d" },
                    { ...options, hash: "#atlas-model-workspace" },
                  )}
                >
                  Open in 3D <Icon name="arrow" size={15} />
                </Link>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>Try a shorter name or search across all structures.</p>
          <button
            className="btn-quiet"
            type="button"
            onClick={() => {
              setGroup("all");
              clearSearch();
            }}
          >
            Reset filters
          </button>
        </div>
      )}
      {nextCount > 0 && (
        <button
          className={`btn-quiet ${styles.more}`}
          type="button"
          onClick={() => {
            nextResult.current = matches[limit].id;
            setLimit(limit + RESULT_BATCH);
          }}
        >
          Show {nextCount} more
        </button>
      )}
    </section>
  );
}
