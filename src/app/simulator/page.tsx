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
        <div>
          <strong>Example waveforms</strong>
          <p>Three volume-controlled breaths with passive exhalation.</p>
        </div>
        <Icon name="lungs" size={34} />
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

const learningSections: {
  id: string;
  title: string;
  links: { href: string; icon: IconName; description: string }[];
}[] = [
  {
    id: "sim-practice",
    title: "Guided practice",
    links: [
      {
        href: "/simulator/scenarios",
        icon: "practice",
        description: "Start with a guided case and see how the lung responds.",
      },
      {
        href: "/simulator/challenges",
        icon: "pulse",
        description: "Read a waveform and check your explanation.",
      },
    ],
  },
  {
    id: "sim-reference",
    title: "Modes and equipment",
    links: [
      {
        href: "/simulator/modes",
        icon: "book",
        description: "Compare how different modes deliver a breath.",
      },
      {
        href: "/simulator/equipment",
        icon: "layers",
        description: "Look up device terminology in manufacturer sources.",
      },
    ],
  },
];

export default function SimulatorPage() {
  const modulesByHref = new Map(
    publicSimulatorModules().map((item) => [item.href, item]),
  );
  const ventilator = modulesByHref.get("/simulator/ventilator");
  const bloodGas = modulesByHref.get("/simulator/blood-gas");
  const lesson = getLesson(
    "gases-and-ventilation",
    "ventilation-pressure-patterns",
  );

  return (
    <div className="section wrap-wide sim-home">
      <header className={ventilator ? "sim-home-hero" : undefined}>
        <div className="sim-home-copy">
          <h1>Respiratory simulator</h1>
          <p className="sim-home-intro">
            Explore how ventilator settings change a fictional adult’s breathing
            and blood gases.
          </p>
          {(ventilator || bloodGas) && (
            <nav className="sim-home-actions" aria-label="Simulator labs">
              {ventilator && (
                <Link className="btn" href={ventilator.href}>
                  Open ventilator <Icon name="arrow" size={16} />
                </Link>
              )}
              {bloodGas && (
                <Link className="btn-quiet" href={bloodGas.href}>
                  Open blood gas lab
                </Link>
              )}
            </nav>
          )}
          <p className="sim-home-access">Free to use. No account required.</p>
          <p className="sim-home-disclosure">
            <Icon name="info" size={16} />
            <span>For learning only. Clinical review pending.</span>
          </p>
        </div>
        {ventilator && <LaboratoryPreview />}
      </header>
      <div className="sim-home-directory">
        {learningSections.map(({ title, id, links }) => {
          const entries = links.flatMap((link) => {
            const item = modulesByHref.get(link.href);
            return item ? [{ ...link, title: item.title }] : [];
          });
          if (!entries.length) return null;
          return (
            <section className="sim-home-section" key={id} aria-labelledby={id}>
              <h2 id={id}>{title}</h2>
              <ul role="list">
                {entries.map(({ href, icon, description, title }) => (
                  <li key={href}>
                    <Link href={href}>
                      <Icon name={icon} size={22} />
                      <span>
                        <strong>{title}</strong>
                        <span>{description}</span>
                      </span>
                      <Icon name="arrow" size={17} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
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
