import type { Metadata } from "next";
import Link from "next/link";
import { AtlasRecords } from "@/components/atlas-records";
import { AtlasLoader } from "@/components/atlas-loader";
import { parseAtlasLocation } from "@/lib/atlas-location";
import { anatomyManifest, anatomyRecords } from "@/content/anatomy";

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
  const location = parseAtlasLocation(await searchParams);
  return (
    <section className="section wrap-wide atlas-page">
      <header className="atlas-page-heading">
        <div>
          <h1>Respiratory anatomy</h1>
          <p>Explore the model, study landmarks or test your anatomy.</p>
        </div>
        <p className="review-caption">
          Educational draft · Clinical review pending
        </p>
      </header>
      <AtlasLoader
        highlight={location.highlight}
        initialMode={location.mode}
        initialTour={location.tour}
        initialLightweight={location.lightweight}
      />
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
      <AtlasRecords
        records={anatomyRecords.map(({ id, name, synonyms, mesh, layers }) => ({
          id,
          name,
          synonyms,
          mesh,
          respiratory: layers.includes("respiratory"),
        }))}
      />
      <p className="actions">
        <Link className="btn-quiet" href="/atlas/physiology">
          Physiological diagrams
        </Link>
        <Link className="btn-quiet" href="/atlas/fma-7394">
          Trachea record
        </Link>
      </p>
    </section>
  );
}
