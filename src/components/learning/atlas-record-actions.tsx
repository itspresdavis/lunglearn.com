"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useAccountAvailability } from "@/components/feature-availability";
import { Icon } from "@/components/ui/icon";
import { anatomyPracticeActivity } from "@/content/anatomy-practice";
import {
  atlasDirectorySelection,
  withAtlasDirectorySelection,
} from "@/lib/atlas-directory";
import { atlasHref, parseAtlasLocation } from "@/lib/atlas-location";
import { isPubliclyReadableItem } from "@/lib/editorial";
import {
  lessonReturnSource,
  type LessonSource,
  type TopicContext,
} from "@/lib/topic-navigation";
import { useGuestLearning } from "./guest-learning";
import { BookmarkButton, FlashcardButton } from "./study-actions";
import styles from "./atlas-record-actions.module.css";

type RecordActionProps = {
  id: string;
  name: string;
  lessonSources: readonly LessonSource[];
  topics: readonly TopicContext[];
  hasMesh?: boolean;
  placement?: "return" | "study";
};

export function AtlasRecordActionLinks({
  id,
  name,
  lessonSources,
  topics,
  hasMesh = true,
  placement,
  search = "",
}: RecordActionProps & { search?: string }) {
  const params = new URLSearchParams(search);
  const sources = { lessons: lessonSources, topics };
  const location = parseAtlasLocation(Object.fromEntries(params), sources);
  const source = lessonReturnSource(location.from, lessonSources);
  const returnToGuide = location.mode === "guided";
  const practiceAvailable = isPubliclyReadableItem(anatomyPracticeActivity);
  const options = {
    search: withAtlasDirectorySelection(
      params.toString(),
      atlasDirectorySelection(params),
    ),
    sources,
  };
  const workspaceHref = atlasHref(
    { ...location, structure: location.structure ?? id },
    { ...options, hash: "#atlas-model-workspace" },
  );
  const diagramReturn =
    location.atlasFrom === "airways"
      ? {
          hash: "#atlas-model-workspace",
          label: "Return to the airway diagram",
        }
      : location.atlasFrom === "gas-exchange"
        ? { hash: "#gas-exchange", label: "Return to the gas-exchange diagram" }
        : location.atlasFrom
          ? { hash: "#circulation", label: "Return to the blood-flow diagram" }
          : null;
  const directoryHref = atlasHref(
    { view: "text", topic: location.topic, from: location.from },
    { ...options, hash: "#records" },
  );
  const practiceHref = atlasHref(
    {
      mode: "practice",
      view: location.view,
      topic: location.topic,
      from: location.from,
    },
    { ...options, hash: "#atlas-model-workspace" },
  );
  const returnToPractice = location.mode === "practice" && practiceAvailable;
  const returnToAtlas =
    returnToGuide || returnToPractice || diagramReturn || location.structure;
  if (placement === "return") {
    let href = source?.href ?? directoryHref;
    let label = source ? `Return to ${source.title}` : "Browse the atlas";
    if (diagramReturn) {
      href = atlasHref(location, { ...options, hash: diagramReturn.hash });
      label = diagramReturn.label;
    } else if (returnToPractice) {
      href = practiceHref;
      label = "Return to anatomy practice";
    } else if (returnToGuide || location.structure) {
      href = workspaceHref;
      label = returnToGuide
        ? "Return to guided study"
        : location.view === "3d"
          ? "Return to the 3D model"
          : "Return to the structure overview";
    }
    return (
      <nav className={styles.context} aria-label="Return to study">
        <Link href={href}>
          <Icon name="back" size={16} />
          {label}
        </Link>
      </nav>
    );
  }
  return (
    <nav className={styles.navigation} aria-label="Study this structure">
      <div className={styles.primary}>
        {returnToGuide && !placement && (
          <Link className="btn" href={workspaceHref}>
            <Icon name="back" size={16} />
            Return to guided study
          </Link>
        )}
        {hasMesh && (
          <Link
            className={returnToGuide ? styles.quiet : "btn"}
            aria-label={`View in 3D (${name})`}
            href={atlasHref(
              {
                structure: id,
                view: "3d",
                topic: location.topic,
                from: location.from,
              },
              { ...options, hash: "#atlas-model-workspace" },
            )}
          >
            View in 3D
          </Link>
        )}
        {practiceAvailable && (
          <Link
            className={hasMesh || returnToGuide ? styles.quiet : "btn"}
            href={practiceHref}
          >
            Practice anatomy
          </Link>
        )}
      </div>
      {(!placement || returnToAtlas || source) && (
        <div className={styles.secondary}>
          {source && (!placement || returnToAtlas) && (
            <Link href={source.href}>
              <Icon name="back" size={16} />
              Return to {source.title}
            </Link>
          )}
          <Link href={directoryHref}>
            <Icon name="search" size={16} />
            Browse the atlas
          </Link>
        </div>
      )}
    </nav>
  );
}

export function AtlasRecordActions(props: RecordActionProps) {
  const params = useSearchParams();
  return <AtlasRecordActionLinks {...props} search={params.toString()} />;
}

export function AtlasRecordStudyTools({
  id,
  name,
  location,
}: {
  id: string;
  name: string;
  location: string;
}) {
  const guest = useGuestLearning();
  const canTrackVisit = guest?.enabled ?? false;
  const visit = guest?.visitStructure;
  const accounts = useAccountAvailability();
  useEffect(() => {
    if (canTrackVisit && visit) visit(id);
  }, [canTrackVisit, id, visit]);

  if (!accounts) return null;
  const href = `/atlas/${id}`;
  return (
    <div
      className={styles.primary}
      aria-label="Save this structure"
      role="group"
    >
      <BookmarkButton href={href} title={name} />
      <FlashcardButton front={name} back={location} sourceHref={href} />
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
    atlasHref(location, {
      search: withAtlasDirectorySelection(
        params.toString(),
        atlasDirectorySelection(params),
      ),
      sources,
    }),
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
              {record.name} <Icon name="arrow" size={15} />
            </Link>
          ) : (
            record.name
          )}
        </li>
      ))}
    </ul>
  );
}
