import type { Metadata } from "next";
import Link from "next/link";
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
      <h1>Anatomy atlas</h1>
      <p className="lede">
        Explore thoracic anatomy in three dimensions. Select structures, adjust
        layers, and test your recall.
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
      <AtlasLoader quiz />
      <section id="records">
        <h2>Anatomy records</h2>
        <p>
          Free text references. Anatomical identities and clinical descriptions
          require human review.
        </p>
        <ul className="patient-index">
          {anatomyRecords.map((record) => (
            <li key={record.id}>
              <Link href={`/atlas/${record.id}`}>{record.name}</Link>
            </li>
          ))}
        </ul>
      </section>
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
