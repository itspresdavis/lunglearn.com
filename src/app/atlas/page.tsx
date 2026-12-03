import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AtlasRecords } from "@/components/atlas-records";
import { AtlasLoader } from "@/components/atlas-loader";
import { Icon } from "@/components/ui/icon";
import { parseAtlasLocation } from "@/lib/atlas-location";
import { lessonReturnSource } from "@/lib/topic-navigation";
import { anatomyManifest, anatomyRecords } from "@/content/anatomy";
import { anatomyPracticeActivity } from "@/content/anatomy-practice";
import { isPubliclyReadableTour } from "@/content/atlas-tours";
import { lessons } from "@/content/curriculum";
import { topicContexts } from "@/content/topic-paths";
import { isPubliclyReadableItem } from "@/lib/editorial";
import "@/styles/atlas-study-workspace.css";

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
    <section className="section wrap-wide atlas-page atlas-study-page">
      <header className="atlas-page-heading">
        <div>
          <h1>Anatomy atlas</h1>
          <p>Study the airways, breathing muscles, heart, and vessels.</p>
        </div>
        <p className="review-caption">
          <Icon name="info" size={16} /> Clinical review pending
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
            .map(
              ({
                id,
                name,
                synonyms,
                mesh,
                layers,
                function: role,
                location,
              }) => ({
                id,
                name,
                synonyms,
                mesh,
                respiratory: layers.includes("respiratory"),
                cardiovascular: layers.includes("cardiovascular"),
                description: role ?? location,
              }),
            )}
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
    </section>
  );
}
