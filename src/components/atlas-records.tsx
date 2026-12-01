"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { atlasHref, parseAtlasLocation } from "@/lib/atlas-location";
import type { LessonSource, TopicContext } from "@/lib/topic-navigation";
import { useState } from "react";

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
  const [group, setGroup] = useState("respiratory");
  const matches = records.filter(
    (record) =>
      (group === "all" ||
        (group === "text"
          ? !record.mesh
          : group === "cardiovascular"
            ? record.cardiovascular
            : record.respiratory)) &&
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
            <option value="cardiovascular">Heart & pulmonary vessels</option>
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
              <Link
                href={`/atlas/${encodeURIComponent(record.id)}${recordSearch}`}
              >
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
                  href={atlasHref(
                    { ...context, structure: record.id, view: "3d" },
                    options,
                  )}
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
