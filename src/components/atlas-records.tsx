"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import {
  atlasDirectoryGroups,
  atlasDirectorySelection,
  directoryQueryLimit,
  findAtlasRecords,
  withAtlasDirectorySelection,
  type AtlasRecordSummary,
} from "@/lib/atlas-directory";
import { atlasHref, parseAtlasLocation } from "@/lib/atlas-location";
import type { LessonSource, TopicContext } from "@/lib/topic-navigation";
import styles from "./atlas-records.module.css";

const RESULT_BATCH = 4;
const MORE_RESULTS_BATCH = 8;

export function AtlasRecords({
  records,
  lessonSources = [],
  topics = [],
}: {
  records: AtlasRecordSummary[];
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
  const [{ query, group }, setSelection] = useState(() =>
    atlasDirectorySelection(params),
  );
  const options = {
    search: withAtlasDirectorySelection(params.toString(), { query, group }),
    sources,
  };
  const recordSearch = new URL(
    atlasHref(context, options),
    "https://lunglearn.invalid",
  ).search;
  const [limit, setLimit] = useState(RESULT_BATCH);
  const [showDirectory, setShowDirectory] = useState(false);
  const searchField = useRef<HTMLInputElement>(null);
  const nextResult = useRef<string | null>(null);
  const matches = findAtlasRecords(records, { query, group });
  const showDescriptions = Boolean(query.trim()) || group !== "all";
  const directoryOpen = showDirectory || showDescriptions;
  const showInspectLinks = location.mode === "explore" && directoryOpen;
  const visible = matches.slice(0, limit);
  const remaining = matches.length - visible.length;
  const showDownloadNote =
    showInspectLinks &&
    location.view !== "3d" &&
    visible.some(({ record }) => Boolean(record.mesh));

  useEffect(() => {
    if (nextResult.current) {
      document.getElementById(`directory-${nextResult.current}`)?.focus();
      nextResult.current = null;
    }
  }, [limit]);

  function updateQuery(value: string) {
    setSelection((previous) => ({ ...previous, query: value }));
    setLimit(RESULT_BATCH);
  }

  function clearSearch() {
    updateQuery("");
    searchField.current?.focus();
  }

  function showMoreResults() {
    nextResult.current = matches[limit]?.record.id ?? null;
    setLimit(Math.min(limit + MORE_RESULTS_BATCH, matches.length));
  }

  function rememberDirectory() {
    const current = new URL(window.location.href);
    const search = withAtlasDirectorySelection(current.search, {
      query,
      group,
    });
    if (search.toString() === current.searchParams.toString()) return;
    current.search = search.toString();
    window.history.replaceState(window.history.state, "", current);
  }

  return (
    <section
      id="records"
      className={styles.directory}
      data-expanded={directoryOpen}
      aria-labelledby="records-title"
      tabIndex={-1}
    >
      <h2 id="records-title">Find anatomy</h2>
      <search className={styles.filters} aria-label="Search anatomy records">
        <div className={styles.field}>
          <label className="sr-only" htmlFor="anatomy-directory-query">
            Search anatomy
          </label>
          <div className={styles.searchField}>
            <Icon name="search" size={19} />
            <input
              id="anatomy-directory-query"
              ref={searchField}
              type="search"
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              maxLength={directoryQueryLimit}
              autoComplete="off"
              spellCheck={false}
              placeholder="Search the atlas"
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
        <div className={`${styles.field} ${styles.groupField}`}>
          <label
            className={styles.groupLabel}
            htmlFor="anatomy-directory-group"
          >
            Structure group
          </label>
          <select
            id="anatomy-directory-group"
            value={group}
            onChange={(event) => {
              const value = event.target.value;
              const next = atlasDirectoryGroups.find(
                (item) => item.value === value,
              );
              if (next)
                setSelection((previous) => ({
                  ...previous,
                  group: next.value,
                }));
              setLimit(RESULT_BATCH);
            }}
          >
            {atlasDirectoryGroups.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </search>
      {!showDescriptions && (
        <button
          className={styles.browse}
          type="button"
          aria-expanded={showDirectory}
          aria-controls="anatomy-directory-results"
          onClick={() => setShowDirectory((current) => !current)}
        >
          {showDirectory ? "Hide structure list" : "Browse structures"}
          <Icon name="chevron" size={16} />
        </button>
      )}
      <div className={styles.searchResults} id="anatomy-directory-results">
        <p role="status" className={styles.resultCount}>
          {matches.length === 0
            ? "No structures match."
            : visible.length < matches.length
              ? `Showing ${visible.length} of ${matches.length} structures`
              : `${matches.length} ${matches.length === 1 ? "structure" : "structures"}`}
        </p>
        {showDownloadNote && (
          <p className={styles.downloadNote} id="atlas-directory-download">
            The 3D model is an 8 MB download.
          </p>
        )}
        {matches.length ? (
          <ul className={styles.results} role="list">
            {visible.map(({ record, matchedName }) => {
              const inspect = showInspectLinks && record.mesh;
              const format = record.mesh
                ? undefined
                : record.id === "text-alveolus"
                  ? "Diagram"
                  : "Text";
              const description = showDescriptions ? record.description : null;
              const contextId =
                format || matchedName || description
                  ? `directory-context-${record.id}`
                  : undefined;
              return (
                <li key={record.id}>
                  <div className={styles.recordLinks}>
                    <Link
                      className={styles.record}
                      id={`directory-${record.id}`}
                      href={`/atlas/${encodeURIComponent(record.id)}${recordSearch}`}
                      onNavigate={rememberDirectory}
                      aria-describedby={contextId}
                    >
                      <span className={styles.recordName}>{record.name}</span>
                      <Icon name="arrow" size={17} />
                    </Link>
                    {inspect && (
                      <Link
                        className={styles.inspect}
                        href={atlasHref(
                          { ...context, structure: record.id, view: "3d" },
                          { ...options, hash: "#atlas-model-workspace" },
                        )}
                        aria-label={`Inspect in 3D (${record.name})`}
                        aria-describedby={
                          showDownloadNote
                            ? "atlas-directory-download"
                            : undefined
                        }
                        prefetch={false}
                        onNavigate={rememberDirectory}
                      >
                        Inspect in 3D
                      </Link>
                    )}
                  </div>
                  {contextId && (
                    <div className={styles.recordMeta} id={contextId}>
                      {format && (
                        <p className={styles.recordFormat}>{format}</p>
                      )}
                      {matchedName && (
                        <p className={styles.recordMatch}>
                          Also called {matchedName}
                        </p>
                      )}
                      {description && (
                        <p className={styles.recordDescription}>
                          {description}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className={styles.empty}>
            <p>Try a shorter name or search across all structures.</p>
            <button
              className="btn-quiet"
              type="button"
              onClick={() => {
                setSelection({ query: "", group: "all" });
                setLimit(RESULT_BATCH);
                searchField.current?.focus();
              }}
            >
              Reset filters
            </button>
          </div>
        )}
        {remaining > 0 && (
          <div className={styles.more}>
            <button
              type="button"
              aria-controls="anatomy-directory-results"
              onClick={showMoreResults}
            >
              Show {Math.min(MORE_RESULTS_BATCH, remaining)} more{" "}
              <Icon name="arrow" size={16} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
