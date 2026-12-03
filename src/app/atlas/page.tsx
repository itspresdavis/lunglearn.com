import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AtlasRecords } from "@/components/atlas-records";
import { AtlasLoader } from "@/components/atlas-loader";
import { parseAtlasLocation } from "@/lib/atlas-location";
import { lessonReturnSource } from "@/lib/topic-navigation";
import { anatomyManifest, anatomyRecords } from "@/content/anatomy";
import { anatomyPracticeActivity } from "@/content/anatomy-practice";
import { isPubliclyReadableTour } from "@/content/atlas-tours";
import { lessons } from "@/content/curriculum";
import { topicContexts } from "@/content/topic-paths";
import { isPubliclyReadableItem } from "@/lib/editorial";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Anatomy atlas",
  description:
    "An interactive adult male thoracic atlas built from BodyParts3D meshes, with text records where a mesh is not available.",
};

export default async function AtlasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const lessonSources = lessons
    .filter(isPubliclyReadableItem)
    .map(({ course, slug, title }) => ({
      href: `/academy/${course}/${slug}`,
      title,
    }));
  const location = parseAtlasLocation(await searchParams, {
    lessons: lessonSources,
    topics: topicContexts,
  });
  if (
    (location.mode === "practice" &&
      !isPubliclyReadableItem(anatomyPracticeActivity)) ||
    (location.mode === "guided" && !isPubliclyReadableTour(location.tour))
  )
    notFound();
  return (
    <section className="section wrap-wide atlas-page">
      <header className="atlas-page-heading">
        <div>
          <h1>Cardiopulmonary anatomy</h1>
          <p>
            Follow a guided study, look up a structure, or practice from memory.
          </p>
        </div>
        <p className="review-caption">
          Educational draft · Clinical review pending
        </p>
      </header>
      <AtlasLoader
        highlight={location.highlight}
        initialMode={location.mode}
        initialTour={location.tour}
        initialView={location.view}
        initialReturnSource={lessonReturnSource(location.from, lessonSources)}
        lessonSources={lessonSources}
        topics={topicContexts}
      >
        <AtlasRecords
          lessonSources={lessonSources}
          topics={topicContexts}
          records={anatomyRecords
            .filter(isPubliclyReadableItem)
            .map(({ id, name, synonyms, mesh, layers }) => ({
              id,
              name,
              synonyms,
              mesh,
              respiratory: layers.includes("respiratory"),
              cardiovascular: layers.includes("cardiovascular"),
            }))}
        />
      </AtlasLoader>
      <details className="atlas-attribution">
        <summary>Model coverage, sources and license</summary>
        <p>
          {anatomyManifest.structures} named structures from a partial adult
          male thoracic reference, plus{" "}
          {anatomyRecords.filter((record) => !record.mesh).length} text records.
          Lung surfaces, pleura and microscopic alveoli are not 3D meshes; no
          female model is included.
        </p>
        <p>{anatomyManifest.attribution}</p>
        <p>
          Reference anatomy, not a patient scan.{" "}
          <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html">
            BodyParts3D license
          </a>
          .
        </p>
      </details>
      <p className="actions">
        <Link className="btn-quiet" href="/atlas/physiology">
          Physiological diagrams
        </Link>
        {anatomyRecords.some(
          (record) =>
            record.id === "fma-7394" && isPubliclyReadableItem(record),
        ) && (
          <Link className="btn-quiet" href="/atlas/fma-7394">
            Trachea record
          </Link>
        )}
      </p>
    </section>
  );
}
