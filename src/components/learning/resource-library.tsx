"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";

type Resource = {
  href: string;
  title: string;
  description: string;
  free: boolean;
};
export function ResourceLibrary({ items }: { items: Resource[] }) {
  const [query, setQuery] = useState("");
  const matches = items.filter((item) =>
    `${item.title} ${item.description}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="library-controls">
        <label htmlFor="resource-query" className="sr-only">
          Find a calculator
        </label>
        <input
          id="resource-query"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          maxLength={160}
          placeholder="Find a formula or calculator…"
        />
        <span className="muted">Every calculator is free</span>
      </div>
      <p className="review-caption" role="status">
        {matches.length} {matches.length === 1 ? "calculator" : "calculators"}
      </p>
      <div className="resource-grid">
        {matches.map((item) => (
          <Link key={item.href} href={item.href} className="resource-link">
            <div>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <span className="access-label">
                {item.free ? "Free access" : "Student Plus"}
              </span>
            </div>
            <Icon name={item.free ? "arrow" : "lock"} size={18} />
          </Link>
        ))}
      </div>
      {!matches.length && (
        <div className="empty-state">
          <h2>No matching calculators</h2>
          <p>Try searching for a shorter name or another formula.</p>
          <button
            className="btn-quiet"
            onClick={() => {
              setQuery("");
            }}
          >
            Clear search
          </button>
        </div>
      )}
    </>
  );
}
