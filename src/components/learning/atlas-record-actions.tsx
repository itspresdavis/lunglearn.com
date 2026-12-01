"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { atlasHref, parseAtlasLocation } from "@/lib/atlas-location";
import {
  lessonReturnSource,
  type LessonSource,
  type TopicContext,
} from "@/lib/topic-navigation";

export function AtlasRecordActions({
  id,
  name,
  lessonSources,
  topics,
  hasMesh = true,
}: {
  id: string;
  name: string;
  lessonSources: readonly LessonSource[];
  topics: readonly TopicContext[];
  hasMesh?: boolean;
}) {
  const params = useSearchParams();
  const sources = { lessons: lessonSources, topics };
  const location = parseAtlasLocation(Object.fromEntries(params), sources);
  const source = lessonReturnSource(location.from, lessonSources);
  const options = { search: params.toString(), sources };
  return (
    <div>
      <p className="actions">
        {hasMesh && (
          <Link
            className="btn"
            href={atlasHref(
              {
                structure: id,
                view: "3d",
                topic: location.topic,
                from: location.from,
              },
              options,
            )}
          >
            Open {name.toLowerCase()} in 3D
          </Link>
        )}
        <Link
          href={atlasHref(
            {
              mode: "practice",
              view: location.view,
              topic: location.topic,
              from: location.from,
            },
            options,
          )}
        >
          Practice anatomy
        </Link>
      </p>
      {source && (
        <p>
          <Link href={source.href}>Return to {source.title}</Link>
        </p>
      )}
    </div>
  );
}

export function AtlasRelatedRecords({
  records,
  lessonSources,
  topics,
}: {
  records: readonly { id: string; name: string; available: boolean }[];
  lessonSources: readonly LessonSource[];
  topics: readonly TopicContext[];
}) {
  const params = useSearchParams();
  const sources = { lessons: lessonSources, topics };
  const location = parseAtlasLocation(Object.fromEntries(params), sources);
  const workspace = new URL(
    atlasHref(
      { topic: location.topic, from: location.from, view: location.view },
      { search: params.toString(), sources },
    ),
    "https://lunglearn.invalid",
  );
  return (
    <ul>
      {records.map((record) => (
        <li key={record.id}>
          {record.available ? (
            <Link
              href={`/atlas/${encodeURIComponent(record.id)}${workspace.search}`}
            >
              {record.name}
            </Link>
          ) : (
            record.name
          )}
        </li>
      ))}
    </ul>
  );
}
