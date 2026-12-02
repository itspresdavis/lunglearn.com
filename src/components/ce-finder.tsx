"use client";

import { useRef, useState } from "react";
import { ceProviders, filterCeProviders, type CeAccess } from "@/lib/ce-finder";

const accessLabels: Record<CeAccess, string> = {
  free: "Free access",
  member: "Free for members",
  introductory: "Limited free offer",
};

export function CeFinder() {
  const queryRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [access, setAccess] = useState<CeAccess | "all">("all");
  const matches = filterCeProviders(ceProviders, query, access);

  return (
    <section aria-labelledby="ce-results-heading" className="ce-finder">
      <div className="ce-finder-controls">
        <div>
          <label htmlFor="ce-finder-query">Search providers and topics</label>
          <input
            id="ce-finder-query"
            ref={queryRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try ventilation or asthma"
            maxLength={160}
          />
        </div>
        <div>
          <label htmlFor="ce-finder-access">Access</label>
          <select
            id="ce-finder-access"
            value={access}
            onChange={(event) =>
              setAccess(event.target.value as CeAccess | "all")
            }
          >
            <option value="all">All listed options</option>
            <option value="free">Free access</option>
            <option value="member">Membership options</option>
            <option value="introductory">Limited free offers</option>
          </select>
        </div>
      </div>
      <noscript>
        <p>Filtering requires JavaScript. All listed options appear below.</p>
      </noscript>
      <div className="ce-finder-results-heading">
        <h2 id="ce-results-heading">Explore CE options</h2>
        <p role="status" aria-live="polite">
          {matches.length} {matches.length === 1 ? "option" : "options"}
        </p>
      </div>
      {matches.length ? (
        <ul className="ce-finder-list">
          {matches.map((item) => (
            <li key={item.id}>
              <article className="ce-finder-result">
                <div className="ce-finder-result-heading">
                  <div>
                    <p className="ce-finder-provider">
                      {item.provider} · {item.providerType}
                    </p>
                    <h3>{item.name}</h3>
                  </div>
                  <span className="ce-finder-access">
                    {accessLabels[item.access]}
                  </span>
                </div>
                <p>{item.description}</p>
                <dl>
                  <div>
                    <dt>Cost and access</dt>
                    <dd>{item.accessNote}</dd>
                  </div>
                  <div>
                    <dt>Credit</dt>
                    <dd>{item.creditNote}</dd>
                  </div>
                </dl>
                <div className="ce-finder-result-footer">
                  <a
                    href={item.url}
                    aria-label={`View ${item.name} provider details`}
                  >
                    View provider details <span aria-hidden="true">↗</span>
                  </a>
                  <span>
                    Source checked{" "}
                    <time dateTime={item.checkedOn}>{item.checkedOn}</time>
                  </span>
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <div className="ce-finder-empty">
          <h3>No matching options</h3>
          <p>Try another search term or show all access types.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setAccess("all");
              queryRef.current?.focus();
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
