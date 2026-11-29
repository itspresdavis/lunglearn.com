import type { Metadata } from "next";
import Link from "next/link";
import { AtlasRecords } from "@/components/atlas-records";
import { AtlasLoader } from "@/components/atlas-loader";
import { anatomyManifest, anatomyRecords } from "@/content/anatomy";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Anatomy atlas",
  description:
    "An interactive adult male thoracic atlas built from BodyParts3D meshes, with text records where a mesh is not available.",
};

export default function AtlasPage() {
  return (
    <section className="section wrap-wide">
      <p className="kicker">Anatomy</p>
      <h1>Respiratory anatomy atlas</h1>
      <p className="lede">
        Follow the airway, explore the diaphragm, and connect each structure to
        respiratory care. Start with a focused 3D view or browse the illustrated
        and text records below.
      </p>
      <details className="atlas-attribution">
        <summary>About this model and its source</summary>
        <p>
          {anatomyManifest.structures} named structures from an adult male
          thoracic model, plus{" "}
          {anatomyRecords.filter((record) => !record.mesh).length} text-only
          records.
        </p>
        <p>{anatomyManifest.attribution}</p>
      </details>
      <p className="review-caption">
        Educational anatomy draft · Qualified human review pending.
      </p>
      <div className="atlas-coverage-note">
        <strong>What you’ll see</strong>
        <p>
          74 structures from an adult male reference. The airway tree is
          modeled; lung surfaces, pleura and microscopic alveoli are not
          included as 3D meshes. Read their linked records instead. This is a
          partial anatomical reference, not a patient scan.
        </p>
      </div>
      <AtlasLoader quiz />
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
