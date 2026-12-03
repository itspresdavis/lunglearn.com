"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  equipmentProfiles,
  type VentilatorEquipment,
} from "@/content/simulator/equipment";
import {
  ventilationModeEntries,
  type VentilationMode,
} from "@/content/simulator/modes";
import type { Reference } from "@/lib/editorial";

function matches(fields: string[], query: string) {
  const normalize = (text: string) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/[-/()[\]·,]+/g, " ");
  const haystack = normalize(fields.join(" "));
  return normalize(query)
    .trim()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

function ReferenceLinks({ references }: { references: Reference[] }) {
  return (
    <ul className="sim-reference-source-list">
      {references.map((reference) => (
        <li key={reference.url}>
          <a href={reference.url}>{reference.title}</a>
          <p>
            {reference.source}
            {reference.accessed && ` · Checked ${reference.accessed}`}
            {reference.note && ` · ${reference.note}`}
          </p>
        </li>
      ))}
    </ul>
  );
}

function ModeCard({
  mode,
  equipmentLinks,
  workstationAvailable,
}: {
  mode: VentilationMode;
  equipmentLinks: boolean;
  workstationAvailable: boolean;
}) {
  const devices = equipmentProfiles.flatMap((device) =>
    device.modes
      .filter((entry) => entry.family === mode.id)
      .map((entry) => ({ device, entry })),
  );
  const practice = workstationAvailable && mode.practice;
  return (
    <article className="sim-reference-card" id={mode.id}>
      <header>
        <p className="sim-reference-status">
          {practice ? "Generic simulation preview" : "Reference only"}
        </p>
        <h2>{mode.title}</h2>
        <p className="sim-reference-aliases">{mode.aliases}</p>
      </header>
      <p>{mode.summary}</p>
      {practice && (
        <Link
          className="sim-reference-practice"
          href={`/simulator/ventilator?mode=${practice}`}
        >
          Practice {mode.title.toLowerCase()}
        </Link>
      )}
      <details className="sim-reference-details">
        <summary>Breath behavior and sources</summary>
        <dl className="sim-reference-facts">
          <dt>What the ventilator controls</dt>
          <dd>{mode.control}</dd>
          <dt>Breath sequence</dt>
          <dd>{mode.sequence}</dd>
          <dt>Targeting</dt>
          <dd>{mode.targeting}</dd>
          <dt>What starts inspiration</dt>
          <dd>{mode.trigger}</dd>
          <dt>What ends inspiration</dt>
          <dd>{mode.cycle}</dd>
          <dt>What to observe</dt>
          <dd>{mode.observe}</dd>
          <dt>Where the comparison has limits</dt>
          <dd>{mode.boundary}</dd>
        </dl>
        {equipmentLinks && devices.length > 0 && (
          <>
            <h3>Documented device names</h3>
            <ul className="sim-reference-source-list">
              {devices.map(({ device, entry }) => (
                <li key={device.id}>
                  <Link href={`/simulator/equipment#${device.id}`}>
                    {device.model} · {entry.label}
                  </Link>
                  <p>
                    {entry.detail}{" "}
                    <a href={entry.source.url}>
                      {entry.source.source}, {entry.locator}
                    </a>
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
        <h3>Sources</h3>
        <ReferenceLinks references={mode.references} />
      </details>
    </article>
  );
}

function EquipmentCard({
  equipment,
  modeLinks,
}: {
  equipment: VentilatorEquipment;
  modeLinks: boolean;
}) {
  return (
    <article className="sim-reference-card" id={equipment.id}>
      <header>
        <p className="sim-reference-status">
          {equipment.category} · Reference only
        </p>
        <h2>{equipment.model}</h2>
        <p className="sim-reference-aliases">{equipment.manufacturer}</p>
      </header>
      <p>{equipment.documentation}</p>
      <ul
        className="sim-reference-mode-tags"
        aria-label="Documented mode names"
      >
        {equipment.modes.map((entry) => (
          <li key={entry.family}>{entry.label}</li>
        ))}
      </ul>
      <details className="sim-reference-details">
        <summary>Modes, options and sources</summary>
        <dl className="sim-reference-facts">
          <dt>Patient categories</dt>
          <dd>{equipment.patientGroups}</dd>
          <dt>Therapies</dt>
          <dd>{equipment.therapyTypes}</dd>
          <dt>Configuration</dt>
          <dd>{equipment.options}</dd>
          <dt>Control labels and units</dt>
          <dd>{equipment.controls}</dd>
          <dt>Setting boundaries</dt>
          <dd>{equipment.ranges}</dd>
          <dt>Measurements</dt>
          <dd>{equipment.measurements}</dd>
          <dt>Alarms</dt>
          <dd>{equipment.alarms}</dd>
        </dl>
        <h3>Find the generic family</h3>
        <ul className="sim-reference-source-list">
          {equipment.modes.map((entry) => {
            const family = ventilationModeEntries.find(
              (mode) => mode.id === entry.family,
            );
            return (
              <li key={entry.family}>
                <strong>{entry.label}</strong>
                {family && modeLinks && (
                  <>
                    {" · "}
                    <Link href={`/simulator/modes#${family.id}`}>
                      {family.title}
                    </Link>
                  </>
                )}
                <p>
                  {entry.detail}{" "}
                  <a href={entry.source.url}>
                    {entry.source.source}, {entry.locator}
                  </a>
                </p>
              </li>
            );
          })}
        </ul>
        <h3>Manufacturer sources</h3>
        <ReferenceLinks references={equipment.references} />
        {equipment.training && (
          <p>
            <a href={equipment.training.url}>{equipment.training.title}</a>
          </p>
        )}
      </details>
    </article>
  );
}

export function ReferenceDirectory({
  kind,
  crossLinks,
  workstationAvailable,
}: {
  kind: "modes" | "equipment";
  crossLinks: boolean;
  workstationAvailable: boolean;
}) {
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const modes = kind === "modes";
  const modeResults = modes
    ? ventilationModeEntries.filter((mode) =>
        matches(
          [
            mode.title,
            mode.aliases,
            mode.summary,
            mode.sequence,
            ...(crossLinks
              ? equipmentProfiles.flatMap((equipment) =>
                  equipment.modes
                    .filter((entry) => entry.family === mode.id)
                    .map(
                      (entry) =>
                        `${equipment.manufacturer} ${equipment.model} ${entry.label}`,
                    ),
                )
              : []),
          ],
          query,
        ),
      )
    : [];
  const equipmentResults = modes
    ? []
    : equipmentProfiles.filter((equipment) =>
        matches(
          [
            equipment.manufacturer,
            equipment.model,
            equipment.patientGroups,
            ...equipment.modes.map((entry) => entry.label),
          ],
          query,
        ),
      );
  const total = modes ? modeResults.length : equipmentResults.length;

  return (
    <div className="sim-reference-directory">
      <div
        className="sim-reference-search"
        role="search"
        aria-label="Reference filter"
      >
        <label htmlFor="sim-reference-search">
          {modes ? "Find a mode" : "Find a ventilator"}
        </label>
        <div>
          <input
            id="sim-reference-search"
            ref={searchInput}
            type="search"
            value={query}
            maxLength={100}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              modes
                ? "Try PRVC, pressure, or Hamilton"
                : "Try Servo-u, Dräger, or VC+"
            }
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                searchInput.current?.focus();
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>
      <p className="sim-reference-count" role="status" aria-atomic="true">
        {total === 0
          ? "No matches. Try a shorter term or clear the filter."
          : `${total} ${modes ? (total === 1 ? "mode" : "modes") : total === 1 ? "ventilator" : "ventilators"}`}
      </p>
      <div className="sim-reference-grid">
        {modeResults.map((mode) => (
          <ModeCard
            key={mode.id}
            mode={mode}
            equipmentLinks={crossLinks}
            workstationAvailable={workstationAvailable}
          />
        ))}
        {equipmentResults.map((equipment) => (
          <EquipmentCard
            key={equipment.id}
            equipment={equipment}
            modeLinks={crossLinks}
          />
        ))}
      </div>
    </div>
  );
}
