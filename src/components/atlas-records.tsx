"use client";

import Link from "next/link";
import { atlasHref } from "@/lib/atlas-location";
import { useState } from "react";

type RecordSummary = {
  id: string;
  name: string;
  synonyms: string[];
  mesh: string | null;
  respiratory: boolean;
};
export function AtlasRecords({ records }: { records: RecordSummary[] }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("respiratory");
  const matches = records.filter(
    (record) =>
      (group === "all" ||
        (group === "text" ? !record.mesh : record.respiratory)) &&
      [record.name, ...record.synonyms]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <section
      id="records"
      className="anatomy-directory"
      aria-labelledby="records-title"
    >
      <div className="section-heading">
        <div>
          <h2 id="records-title">Find a structure</h2>
          <p>Read anatomy and respiratory-care context without loading 3D.</p>
        </div>
      </div>
      <div className="anatomy-filters">
        <label className="field">
          Search anatomy
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try trachea, mainstem, or pleura"
          />
        </label>
        <label className="field">
          Show
          <select
            value={group}
            onChange={(event) => setGroup(event.target.value)}
          >
            <option value="respiratory">Respiratory anatomy</option>
            <option value="all">All structures</option>
            <option value="text">Text & diagrams only</option>
          </select>
        </label>
      </div>
      <p role="status" className="muted">
        {matches.length} {matches.length === 1 ? "structure" : "structures"} ·
        Educational drafts awaiting human review
      </p>
      {matches.length ? (
        <ul className="anatomy-results">
          {matches.map((record) => (
            <li key={record.id}>
              <Link href={`/atlas/${record.id}`}>
                <strong>{record.name}</strong>
                <span>
                  {record.mesh
                    ? "Read anatomy and sources"
                    : "Text / diagram · no 3D mesh"}
                </span>
              </Link>
              {record.mesh && (
                <Link
                  className="anatomy-open-model"
                  href={atlasHref({ structure: record.id })}
                >
                  Open in 3D
                </Link>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p>
          No structures match. Try a shorter term or choose “All structures.”
        </p>
      )}
    </section>
  );
}
