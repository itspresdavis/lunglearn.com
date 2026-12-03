import type { Metadata } from "next";
import Link from "next/link";
import { AlveolarExchange } from "@/components/learning/alveolar-exchange";
import { CirculationExplorer } from "@/components/learning/circulation-explorer";
import { Icon } from "@/components/ui/icon";
import { alveolarExchange } from "@/content/alveolar-exchange";
import { circulationContent } from "@/content/circulation";
import { getLesson } from "@/content/curriculum";
import { hemodynamicsTeaching } from "@/content/hemodynamics";
import {
  isPubliclyReadableTour,
  type AtlasTourId,
} from "@/content/atlas-tours";
import { atlasHref } from "@/lib/atlas-location";
import { isPubliclyReadableItem } from "@/lib/editorial";
import { BreathStudy } from "./breath-study";
import styles from "./physiology.module.css";

export const metadata: Metadata = {
  title: "Respiratory physiology diagrams",
  description:
    "Choose a phase of quiet breathing, follow gas exchange, or trace blood through the heart and lungs.",
  alternates: { canonical: "/atlas/physiology" },
  robots: { index: false, follow: true },
};

const studies = [
  { id: "breathing", label: "Quiet breathing", available: true },
  {
    id: "gas-exchange",
    label: "Gas exchange",
    available: isPubliclyReadableItem(alveolarExchange),
  },
  {
    id: "blood-flow",
    label: "Blood flow",
    available: isPubliclyReadableItem(circulationContent),
  },
] as const;

type Study = (typeof studies)[number]["id"];

function studyHref(id: Study) {
  return id === "breathing"
    ? "/atlas/physiology#physiology-study"
    : `/atlas/physiology?study=${id}#physiology-study`;
}

function guidedStudy(tour: AtlasTourId, label: string) {
  return isPubliclyReadableTour(tour)
    ? { href: atlasHref({ mode: "guided", tour, view: "text" }), label }
    : null;
}

function lessonLink(course: string, slug: string, label: string) {
  return isPubliclyReadableItem(getLesson(course, slug))
    ? { href: `/academy/${course}/${slug}`, label }
    : null;
}

export default async function PhysiologyPage({
  searchParams,
}: {
  searchParams: Promise<{ study?: string | string[] }>;
}) {
  const { study } = await searchParams;
  const available = studies.filter((item) => item.available);
  const active = available.find(({ id }) => id === study) ?? studies[0];
  const continuations =
    active.id === "breathing"
      ? [
          guidedStudy("breathing", "Find the diaphragm in the atlas"),
          lessonLink(
            "cardiopulmonary",
            "mechanics-of-breathing",
            "Read the mechanics of breathing lesson",
          ),
        ]
      : [
          guidedStudy("pulmonary-circulation", "Trace the pulmonary vessels"),
          active.id === "gas-exchange"
            ? lessonLink(
                "gases-and-ventilation",
                "oxygen-content-and-delivery",
                "Read the oxygen delivery lesson",
              )
            : isPubliclyReadableItem(hemodynamicsTeaching)
              ? {
                  href: "/atlas#hemodynamics",
                  label: "Compare pressure, flow and resistance",
                }
              : null,
        ];

  return (
    <article className={`section ${styles.page}`}>
      <header className={styles.header}>
        <Link className={styles.back} href={atlasHref({ view: "text" })}>
          <Icon name="arrow" size={17} className={styles.backIcon} />
          Back to the anatomy atlas
        </Link>
        <h1>Physiology diagrams</h1>
        <p className={styles.intro}>
          Compare inhaling and exhaling, follow gases between air and blood, or
          trace blood through the heart and lungs.
        </p>
        <p className={styles.review}>
          Educational draft · Clinical review pending
        </p>
      </header>
      <nav className={styles.studies} aria-label="Physiology studies">
        {available.map(({ id, label }) => (
          <Link
            key={id}
            href={studyHref(id)}
            aria-current={active.id === id ? "page" : undefined}
            prefetch={false}
          >
            {label}
          </Link>
        ))}
      </nav>
      <section
        id="physiology-study"
        aria-label={`${active.label} study`}
        className={styles.activity}
        tabIndex={-1}
      >
        {active.id === "breathing" ? (
          <BreathStudy />
        ) : active.id === "gas-exchange" ? (
          <>
            <AlveolarExchange
              circulationHref={
                isPubliclyReadableItem(circulationContent)
                  ? studyHref("blood-flow")
                  : null
              }
              morePhysiologyHref={null}
            />
            <details className={styles.studyDetails}>
              <summary>How gases travel in blood</summary>
              <p>
                Most oxygen in blood is bound to hemoglobin. A small amount is
                dissolved. Carbon dioxide travels as bicarbonate, bound to
                proteins, and dissolved in blood.
              </p>
              <p>
                <a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases">
                  OpenStax · Transport of gases
                </a>
              </p>
            </details>
          </>
        ) : (
          <>
            <CirculationExplorer />
            <p className={styles.studyNote}>
              Pulmonary arteries carry mixed-venous blood to the lung
              capillaries. Pulmonary veins return blood to the left atrium.
            </p>
          </>
        )}
      </section>
      {continuations.some(Boolean) && (
        <nav className={styles.continueStudy} aria-label="Keep studying">
          {continuations.map((item, index) =>
            item ? (
              <Link
                key={item.href}
                href={item.href}
                className={index === 0 ? "btn" : "btn-quiet"}
              >
                {item.label}
                {index === 0 && <Icon name="arrow" size={16} />}
              </Link>
            ) : null,
          )}
        </nav>
      )}
    </article>
  );
}
