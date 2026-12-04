"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { useCalculatorReady } from "@/components/calculators/use-calculator-ready";
import { Icon } from "@/components/ui/icon";
import {
  calculatorSubject,
  calculatorSubjects,
  findCalculators,
  type CalculatorLibraryItem,
} from "@/lib/calculator-library";
import styles from "./calculator-index.module.css";

export function CalculatorLibrary({
  items,
}: {
  items: CalculatorLibraryItem[];
}) {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("");
  const ready = useCalculatorReady();
  const searchId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const groups = findCalculators(items, query, subject);
  const matchCount = groups.reduce((sum, group) => sum + group.items.length, 0);
  const hasOther = items.some(({ slug }) => !calculatorSubject(slug));

  function reset() {
    setQuery("");
    setSubject("");
    searchRef.current?.focus();
  }

  return (
    <>
      <div className={styles.controls}>
        <div className={styles.search}>
          <label htmlFor={searchId} className="sr-only">
            Find a calculator
          </label>
          <Icon name="search" size={18} />
          <input
            id={searchId}
            ref={searchRef}
            type="search"
            disabled={!ready}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={160}
            placeholder="Search P/F, PaCO₂, or weaning"
            aria-controls="calculator-results"
          />
        </div>
        <div
          className={styles.subjects}
          role="group"
          aria-label="Calculator subject"
        >
          <button
            type="button"
            disabled={!ready}
            aria-pressed={subject === ""}
            onClick={() => setSubject("")}
          >
            All subjects
          </button>
          {calculatorSubjects.map(({ id, label }) =>
            id !== "other" || hasOther ? (
              <button
                key={id}
                type="button"
                disabled={!ready}
                aria-pressed={subject === id}
                onClick={() => setSubject(id)}
              >
                {label}
              </button>
            ) : null,
          )}
        </div>
        <p className={styles.count} role="status">
          {matchCount} {matchCount === 1 ? "calculator" : "calculators"}
        </p>
      </div>
      <div className={styles.groups} id="calculator-results">
        {groups.map(({ id, name, items: groupItems }) => (
          <section
            className={styles.group}
            key={id}
            id={id}
            aria-labelledby={`calculator-${id}`}
          >
            <h2 id={`calculator-${id}`}>{name}</h2>
            <ul>
              {groupItems.map(({ slug, title, whenToUse }) => (
                <li key={slug}>
                  <Link href={`/calculators/${slug}`} className={styles.entry}>
                    <span>
                      <strong>{title}</strong>
                      <span className={styles.useCase}>{whenToUse}</span>
                    </span>
                    <Icon name="arrow" size={18} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {!matchCount && (
        <div className={styles.empty}>
          <h2>No matching calculators</h2>
          <p>Try a shorter term or search across all subjects.</p>
          <button type="button" className="btn-quiet" onClick={reset}>
            Reset filters
          </button>
        </div>
      )}
    </>
  );
}
