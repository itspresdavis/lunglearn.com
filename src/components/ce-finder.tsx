"use client";

import { useRef, useState } from "react";
import {
  ceProviders,
  filterCeProviders,
  type CeCostFilter,
  type CeFormatFilter,
  type CeListingFilter,
} from "@/lib/ce-finder";

export function CeFinder() {
  const queryRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [cost, setCost] = useState<CeCostFilter>("all");
  const [format, setFormat] = useState<CeFormatFilter>("all");
  const [listingType, setListingType] = useState<CeListingFilter>("all");
  const matches = filterCeProviders(
    ceProviders,
    query,
    cost,
    listingType,
    format,
  );
  const webQuery = [
    "respiratory therapist continuing education CRCE",
    cost === "all" ? "" : cost,
    format === "all" ? "" : format === "in-person" ? "in person" : format,
    query.trim(),
  ]
    .filter(Boolean)
    .join(" ");
  const webHref = `https://www.google.com/search?${new URLSearchParams({ q: webQuery })}`;

  return (
    <section aria-labelledby="ce-results-heading" className="ce-finder">
      <div className="ce-finder-controls">
        <div>
          <label htmlFor="ce-finder-query">
            Search listed courses, providers and topics
          </label>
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
          <label htmlFor="ce-finder-type">Listing type</label>
          <select
            id="ce-finder-type"
            value={listingType}
            onChange={(event) =>
              setListingType(event.target.value as CeListingFilter)
            }
          >
            <option value="all">All listings</option>
            <option value="course">Individual courses</option>
            <option value="catalog">Provider catalogs</option>
          </select>
        </div>
        <div>
          <label htmlFor="ce-finder-cost">Cost</label>
          <select
            id="ce-finder-cost"
            value={cost}
            onChange={(event) => setCost(event.target.value as CeCostFilter)}
          >
            <option value="all">Any cost</option>
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </select>
        </div>
        <div>
          <label htmlFor="ce-finder-format">Format</label>
          <select
            id="ce-finder-format"
            value={format}
            onChange={(event) =>
              setFormat(event.target.value as CeFormatFilter)
            }
          >
            <option value="all">Any format</option>
            <option value="online">Online</option>
            <option value="in-person">In person</option>
          </select>
        </div>
      </div>
      <p className="ce-finder-course-search">
        In provider catalogs, price and format may vary by course. Looking for
        individual courses?{" "}
        <a
          className="underline"
          href="https://courses.cebroker.com/search"
          rel="noreferrer"
        >
          Search CE Broker by state and profession ↗
        </a>{" "}
        for participating boards. It does not cover every state or course.
      </p>
      <noscript>
        <p>Filtering requires JavaScript. All listed options appear below.</p>
      </noscript>
      <div className="ce-finder-results-heading">
        <h2 id="ce-results-heading">Explore CE options</h2>
        <p role="status" aria-live="polite">
          {matches.length} {matches.length === 1 ? "listing" : "listings"}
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
                      {item.provider} · {item.providerType} ·{" "}
                      {item.kind === "course"
                        ? "Individual course"
                        : "Provider catalog"}
                    </p>
                    <h3>{item.name}</h3>
                  </div>
                  <span className="ce-finder-access">
                    {item.cost.includes("free") && item.cost.includes("paid")
                      ? "Free and paid options"
                      : item.cost.includes("free")
                        ? "Free options"
                        : "Paid options"}
                    {item.formats.includes("online") ? " · Online" : ""}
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
                    aria-label={`View ${item.kind === "course" ? "course" : "provider"} details for ${item.name}`}
                  >
                    View {item.kind === "course" ? "course" : "provider"}{" "}
                    details <span aria-hidden="true">↗</span>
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
          <p>
            Try another search term or broaden the filters. This directory does
            not include every course.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCost("all");
              setFormat("all");
              setListingType("all");
              queryRef.current?.focus();
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      <div className="ce-finder-more">
        <h3>Looking for more CEUs?</h3>
        <p>
          Search the web for more options and check the provider’s current
          credit, price and availability. Selecting this link sends your search
          terms to Google. Do not include personal health information.
        </p>
        <a href={webHref} rel="noreferrer">
          Search Google for more CEUs ↗
        </a>
      </div>
    </section>
  );
}
