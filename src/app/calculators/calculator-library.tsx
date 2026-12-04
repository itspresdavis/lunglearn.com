"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import styles from "./calculator-index.module.css";

type CalculatorItem = {
  slug: string;
  title: string;
  unit: string;
  whenToUse: string;
  searchTerms?: string;
};
type CalculatorSubject = { name: string; slugs: string[] };

function tokens(text: string) {
  return (
    text
      .normalize("NFKC")
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? []
  );
}

export function CalculatorLibrary({
  items,
  subjects,
}: {
  items: CalculatorItem[];
  subjects: CalculatorSubject[];
}) {
  const [query, setQuery] = useState("");
  const searchId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const terms = tokens(query);
  const groups = [...subjects.map(({ name }) => name), "Other calculators"].map(
    (name) => ({ name, items: [] as CalculatorItem[] }),
  );
  let matchCount = 0;
  for (const item of items) {
    const position = subjects.findIndex(({ slugs }) =>
      slugs.includes(item.slug),
    );
    const group = groups[position === -1 ? groups.length - 1 : position];
    const searchable = tokens(
      `${item.title} ${item.slug} ${item.unit} ${item.whenToUse} ${item.searchTerms ?? ""} ${group.name}`,
    );
    if (
      terms.every((term) => searchable.some((word) => word.startsWith(term)))
    ) {
      group.items.push(item);
      matchCount += 1;
    }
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
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={160}
            placeholder="Try ‘weaning’ or ‘PaCO₂’"
          />
        </div>
        <p className={styles.count} role="status">
          {matchCount} {matchCount === 1 ? "calculator" : "calculators"}
        </p>
      </div>
      <div className={styles.groups}>
        {groups.map(({ name, items: groupItems }) =>
          groupItems.length ? (
            <section className={styles.group} key={name}>
              <h2>{name}</h2>
              <ul>
                {groupItems.map(({ slug, title, whenToUse }) => (
                  <li key={slug}>
                    <Link
                      href={`/calculators/${slug}`}
                      className={styles.entry}
                    >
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
          ) : null,
        )}
      </div>
      {!matchCount && (
        <div className={styles.empty}>
          <h2>No matching calculators</h2>
          <p>Try a shorter term, such as “compliance” or “oxygen”.</p>
          <button
            type="button"
            className="btn-quiet"
            onClick={() => {
              setQuery("");
              searchRef.current?.focus();
            }}
          >
            Clear search
          </button>
        </div>
      )}
    </>
  );
}
