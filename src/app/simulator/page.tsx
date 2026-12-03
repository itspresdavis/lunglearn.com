import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";
import { getLesson } from "@/content/curriculum";
import { publicSimulatorModules } from "@/content/simulator/modules";
import { isPubliclyReadableItem } from "@/lib/editorial";
import {
  calculateConsecutiveMechanics,
  defaultMechanics,
  type MechanicsPoint,
} from "@/lib/respiratory-mechanics";
import "@/styles/simulator-home.css";

export const metadata: Metadata = {
  title: "Respiratory simulator",
  description:
    "Explore a fictional adult ventilator, investigate how breathing changes blood gases, and practice reading waveforms. Free respiratory education.",
  alternates: { canonical: "/simulator" },
  robots: { index: false, follow: true },
};

const previewBreaths = calculateConsecutiveMechanics(defaultMechanics, 3);
const previewDuration = previewBreaths.reduce(
  (total, breath) => total + breath.metrics.cycleSeconds,
  0,
);
const previewPoints = previewBreaths.flatMap(({ points, metrics }, index) =>
  points.map((point) => ({
    ...point,
    timeSeconds: point.timeSeconds + index * metrics.cycleSeconds,
  })),
);

const traces = [
  { key: "pressureCmH2O", label: "Pressure", unit: "cm H₂O", color: "#a9dbf8" },
  { key: "flowLPerMinute", label: "Flow", unit: "L/min", color: "#8de1c8" },
  { key: "volumeMl", label: "Volume", unit: "mL", color: "#f5ce9a" },
] as const;

function tracePoints(key: (typeof traces)[number]["key"]) {
  const values = previewPoints.map((point: MechanicsPoint) => point[key]);
  const low = Math.min(0, ...values);
  const range = Math.max(...values) - low;
  return {
    zeroY: 66 - (-low / range) * 57,
    path: previewPoints
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"}${((point.timeSeconds / previewDuration) * 360).toFixed(1)} ${(66 - ((point[key] - low) / range) * 57).toFixed(1)}`,
      )
      .join(" "),
  };
}

function LaboratoryPreview() {
  return (
    <figure className="sim-home-figure">
      <figcaption className="sim-home-figure-intro">
        <p>When the lung is passive</p>
        <Icon name="lungs" size={112} />
        <span>
          Three volume-controlled breaths. The same flow delivers each breath,
          then the lung empties passively.
        </span>
      </figcaption>
      <div className="sim-home-traces" aria-hidden="true">
        {traces.map(({ key, label, unit, color }) => {
          const { zeroY, path } = tracePoints(key);
          return (
            <div key={key}>
              <p>
                {label} <span>({unit})</span>
              </p>
              <svg viewBox="0 0 360 71" preserveAspectRatio="none">
                <path
                  d={`M0 ${zeroY}H360 M0 0V70 M120 0V70 M240 0V70 M360 0V70`}
                  fill="none"
                  stroke="#426269"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={path}
                  fill="none"
                  stroke={color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          );
        })}
        <p className="sim-home-axis">
          <span>0 s</span>
          <span>5 s</span>
          <span>10 s</span>
          <span>15 s</span>
        </p>
      </div>
    </figure>
  );
}

const moduleIcons: Record<string, IconName> = {
  "/simulator/ventilator": "pulse",
  "/simulator/blood-gas": "flask",
  "/simulator/scenarios": "practice",
  "/simulator/challenges": "pulse",
  "/simulator/modes": "book",
  "/simulator/equipment": "layers",
};

export default function SimulatorPage() {
  const modules = publicSimulatorModules();
  const labs = modules.filter(({ group }) => group === "lab");
  const activities = modules.filter(({ group }) => group === "practice");
  const ventilator = labs.find(({ href }) => href === "/simulator/ventilator");
  const scenarios = activities.find(
    ({ href }) => href === "/simulator/scenarios",
  );
  const lesson = getLesson(
    "gases-and-ventilation",
    "ventilation-pressure-patterns",
  );

  return (
    <div className="section wrap-wide sim-home">
      <header className="sim-home-hero">
        <div className="sim-home-copy">
          <h1>Respiratory simulator</h1>
          <p>
            Change how a fictional adult breathes and watch what happens to
            pressure, flow and volume. Explore how ventilation changes blood
            gases.
          </p>
          <div className="sim-home-actions">
            {ventilator && (
              <Link className="btn" href={ventilator.href}>
                Open ventilator <Icon name="arrow" size={18} />
              </Link>
            )}
            {scenarios && (
              <Link href={scenarios.href}>Start with a guided case</Link>
            )}
          </div>
          <p className="sim-home-access">Free. No account required.</p>
        </div>
        <LaboratoryPreview />
      </header>
      <aside className="sim-home-disclosure" aria-label="Scope and review">
        <Icon name="info" size={19} />
        <p>
          <strong>Educational preview.</strong> Clinical review is pending. All
          cases are fictional. Use the simulator for learning only.
        </p>
      </aside>
      {[
        { title: "Choose a lab", id: "sim-labs", entries: labs },
        { title: "Practice a skill", id: "sim-practice", entries: activities },
      ].map(({ title, id, entries }) =>
        entries.length ? (
          <section className="sim-home-section" key={id} aria-labelledby={id}>
            <h2 id={id}>{title}</h2>
            <ul role="list">
              {entries.map(({ title, href, description }) => (
                <li key={href}>
                  <Link href={href}>
                    <Icon name={moduleIcons[href] ?? "book"} size={26} />
                    <span>
                      <strong>{title}</strong>
                      <span>{description}</span>
                    </span>
                    <Icon name="arrow" size={19} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null,
      )}
      {isPubliclyReadableItem(lesson) && (
        <p className="sim-home-related">
          Prefer to read first?{" "}
          <Link href="/academy/gases-and-ventilation/ventilation-pressure-patterns">
            Learn what shapes a ventilator waveform
          </Link>
        </p>
      )}
    </div>
  );
}
