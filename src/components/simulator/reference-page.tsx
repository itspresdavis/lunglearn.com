import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorialNote } from "@/components/prose";
import { ReferenceDirectory } from "@/components/simulator/reference-directory";
import { equipmentReference } from "@/content/simulator/equipment";
import { modeReference } from "@/content/simulator/modes";
import { ventilatorWorkstation } from "@/content/simulator/workstation";
import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import "./reference-directory.css";

type ReferenceKind = "modes" | "equipment";

const references = { modes: modeReference, equipment: equipmentReference };

export function simulatorReferenceMetadata(kind: ReferenceKind): Metadata {
  const item = references[kind];
  if (!isPubliclyReadableItem(item)) return {};
  return {
    title: item.title,
    description: item.description,
    alternates: { canonical: item.href },
    robots: { index: isIndexable(item), follow: true },
  };
}

export function SimulatorReferencePage({ kind }: { kind: ReferenceKind }) {
  const modes = kind === "modes";
  const item = references[kind];
  if (!isPubliclyReadableItem(item)) notFound();
  const sibling = references[modes ? "equipment" : "modes"];
  const hasSibling = isPubliclyReadableItem(sibling);
  const workstationAvailable = isPubliclyReadableItem(ventilatorWorkstation);

  return (
    <section className="section wrap-wide sim-reference-page">
      <nav className="reference-breadcrumb" aria-label="Breadcrumb">
        <Link href="/simulator">Simulator</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{modes ? "Modes" : "Equipment"}</span>
      </nav>
      <header className="sim-reference-header">
        <h1>
          {modes
            ? "Understand ventilator modes"
            : "Ventilator equipment library"}
        </h1>
        <p>
          {modes
            ? "Start with three questions. What does the ventilator control, what starts inspiration, and what ends it? Then look at how each device names that pattern."
            : "Look up a ventilator’s mode names, control units and available options. Each profile identifies the document and version behind the comparison."}
        </p>
        {(hasSibling || workstationAvailable) && (
          <nav
            aria-label="Simulator references"
            className="sim-reference-jumps"
          >
            {hasSibling && <Link href={sibling.href}>{sibling.title}</Link>}
            {workstationAvailable && (
              <Link href={ventilatorWorkstation.href}>
                Open the generic workstation
              </Link>
            )}
          </nav>
        )}
      </header>
      <EditorialNote item={item} />
      <ReferenceDirectory
        kind={kind}
        crossLinks={hasSibling}
        workstationAvailable={workstationAvailable}
      />
      <footer className="sim-reference-footer">
        <p>
          {modes
            ? "The workstation uses a generic adult model for fictional practice. For actual equipment, use the manufacturer’s instructions that apply to the software, configuration and region."
            : "These profiles are for reading and comparison. For actual equipment, use the manufacturer’s instructions for the installed software and configuration."}
        </p>
        <Link href={`/report?href=${encodeURIComponent(item.href)}`}>
          Report a correction
        </Link>
      </footer>
    </section>
  );
}
