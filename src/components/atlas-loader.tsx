"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AnatomyPracticeSession } from "@/lib/anatomy-practice";
import { AnatomyPlate, hasAnatomyPlate } from "@/components/anatomy-plate";
import { AnatomyPractice } from "@/components/anatomy-practice";
import { Icon } from "@/components/ui/icon";
import { AtlasTour } from "@/components/atlas-tour";
import { CirculationExplorer } from "@/components/learning/circulation-explorer";
import { AlveolarExchange } from "@/components/learning/alveolar-exchange";
import { HemodynamicsExplorer } from "@/components/learning/hemodynamics-explorer";
import { useGuestLearning } from "@/components/learning/guest-learning";
import {
  atlasCirculationStage,
  atlasHref,
  atlasHistoryView,
  ATLAS_TOUR_START,
  parseAtlasLocation,
  shouldLoadAtlas,
  withAtlasHistoryView,
  type AtlasDiagramSource,
  type AtlasMode,
  type AtlasTourId,
  type AtlasView,
} from "@/lib/atlas-location";
import {
  lessonReturnSource,
  type LessonSource,
  type TopicContext,
} from "@/lib/topic-navigation";
import manifest from "@/content/generated/anatomy-meshes.json";
import { getAnatomy } from "@/content/anatomy";
import { alveolarExchange } from "@/content/alveolar-exchange";
import { isPubliclyReadableItem } from "@/lib/editorial";
import { anatomyPracticeActivity } from "@/content/anatomy-practice";
import { atlasTours, isPubliclyReadableTour } from "@/content/atlas-tours";
import {
  circulationContent,
  type CirculationStageId,
} from "@/content/circulation";
import { hemodynamicsTeaching } from "@/content/hemodynamics";

const NO_LESSONS: readonly LessonSource[] = [];
const NO_TOPICS: readonly TopicContext[] = [];
const studyModes = {
  explore: { label: "Browse", icon: "layers" },
  guided: { label: "Guided study", icon: "book" },
  practice: { label: "Practice", icon: "practice" },
} as const;
const pathways = [
  {
    tour: "airway",
    icon: "layers",
    summary: "Follow the trachea into the main bronchi.",
  },
  {
    tour: "breathing",
    icon: "lungs",
    summary: "See where the diaphragm sits below the airways.",
  },
  {
    tour: "pulmonary-circulation",
    icon: "pulse",
    summary: "Trace blood between the heart and lungs.",
  },
] as const;
// Positions projected from the source meshes in the anterior overview plate.
const airwayLandmarks = [
  { id: "fma-7394", name: "Trachea", side: "left", x: 49, y: 35 },
  { id: "fma-68418", name: "Right main bronchus", side: "left", x: 45, y: 58 },
  { id: "fma-7396", name: "Left main bronchus", side: "right", x: 56, y: 56 },
] as const;
const atlasFragments = new Set([
  "atlas-model-workspace",
  "records",
  "circulation",
  "gas-exchange",
  "hemodynamics",
]);

const Viewer = dynamic(
  () =>
    import("@/components/atlas-viewer").then((module) => module.AtlasViewer),
  {
    ssr: false,
    loading: () => (
      <div className="atlas-loading-preview">
        <Image
          src="/anatomy/thoracic-preview.png"
          alt="Preview of the partial thoracic reference model"
          width={576}
          height={576}
        />
        <p role="status">Opening the 3D model…</p>
      </div>
    ),
  },
);
class AtlasBoundary extends Component<
  { children: ReactNode; onRetry: () => void; onLightweight: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="banner" role="alert">
        <p>The 3D display could not open. Anatomy records remain available.</p>
        <button type="button" className="btn" onClick={this.props.onRetry}>
          Retry 3D
        </button>{" "}
        <button
          type="button"
          className="btn-quiet"
          onClick={this.props.onLightweight}
        >
          Study without 3D
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
export function AtlasLoader({
  highlight,
  initialMode = "explore",
  initialTour = "airway",
  initialView,
  initialDiagramSource,
  initialReturnSource = null,
  lessonSources = NO_LESSONS,
  topics = NO_TOPICS,
  children,
}: {
  highlight?: string;
  initialMode?: AtlasMode;
  initialTour?: AtlasTourId;
  initialView?: AtlasView;
  initialDiagramSource?: AtlasDiagramSource;
  initialReturnSource?: LessonSource | null;
  lessonSources?: readonly LessonSource[];
  topics?: readonly TopicContext[];
  children?: ReactNode;
}) {
  const sources = useMemo(
    () => ({ lessons: lessonSources, topics }),
    [lessonSources, topics],
  );
  const guest = useGuestLearning();
  const browserSaving = guest?.enabled ?? false;
  const visitStructure = guest?.visitStructure;
  const [practiceSession, setPracticeSession] =
    useState<AnatomyPracticeSession | null>(null);
  const [mode, setMode] = useState<AtlasMode>(initialMode);
  const [tour, setTour] = useState<AtlasTourId>(initialTour);
  const [focus, setFocus] = useState(highlight);
  const [focusRevision, setFocusRevision] = useState(0);
  const selectionRef = useRef(highlight);
  const userChoice = useRef<AtlasView | undefined>(undefined);
  const [returnSource, setReturnSource] = useState(initialReturnSource);
  const [topic, setTopic] = useState<string | undefined>();
  const [diagramSource, setDiagramSource] = useState(initialDiagramSource);
  const [recordSearch, setRecordSearch] = useState("");
  const rememberSelection = useCallback(
    (mesh?: string) => {
      const structure = manifest.meshes.find((item) => item.mesh === mesh)?.id;
      if (mesh && !structure) return;
      const current = parseAtlasLocation(
        Object.fromEntries(new URLSearchParams(window.location.search)),
        sources,
      );
      if (current.mode === "practice") return;
      if (structure && browserSaving && visitStructure)
        visitStructure(structure);
      selectionRef.current = mesh;
      window.history.replaceState(
        withAtlasHistoryView(
          window.history.state,
          current.view ?? atlasHistoryView(window.history.state) ?? "text",
        ),
        "",
        atlasHref(
          {
            structure,
            mode: current.mode,
            tour: current.tour,
            view: current.view,
            topic: current.topic,
            from: current.from,
          },
          {
            search: window.location.search,
            hash: window.location.hash,
            sources,
          },
        ),
      );
    },
    [sources, browserSaving, visitStructure],
  );
  const [loaded, setLoaded] = useState(initialView === "3d");
  const [attempt, setAttempt] = useState(0);
  const [preferenceError, setPreferenceError] = useState("");
  useEffect(() => {
    const allow3D = (explicitView: AtlasView | undefined) => {
      let savedView: AtlasView | undefined;
      try {
        const saved = localStorage.getItem("ll-atlas-lightweight");
        savedView = saved === "1" ? "text" : saved === "0" ? "3d" : undefined;
      } catch {
        /* Optional preference only. */
      }
      const connection = (
        navigator as Navigator & { connection?: { saveData?: boolean } }
      ).connection;
      return shouldLoadAtlas({
        explicitView,
        userChoice:
          atlasHistoryView(window.history.state) ?? userChoice.current,
        savedView,
        saveData: connection?.saveData === true,
        reducedData: window.matchMedia("(prefers-reduced-data: reduce)")
          .matches,
      });
    };
    const synchronize = () => {
      const location = parseAtlasLocation(
        Object.fromEntries(new URLSearchParams(window.location.search)),
        sources,
      );
      setMode(location.mode);
      setTour(location.tour);
      setFocus(location.highlight);
      selectionRef.current = location.highlight;
      const display3D = allow3D(location.view);
      setLoaded(display3D);
      window.history.replaceState(
        withAtlasHistoryView(window.history.state, display3D ? "3d" : "text"),
        "",
        window.location.href,
      );
      setReturnSource(lessonReturnSource(location.from, lessonSources));
      setTopic(location.topic);
      setDiagramSource(location.atlasFrom);
      setRecordSearch(window.location.search);
    };
    synchronize();
    window.addEventListener("popstate", synchronize);
    return () => window.removeEventListener("popstate", synchronize);
  }, [
    highlight,
    initialMode,
    initialTour,
    initialView,
    initialDiagramSource,
    sources,
    lessonSources,
  ]);
  useEffect(() => {
    let scrollFrame = 0;
    const revealSection = () => {
      const hash = window.location.hash;
      const id = hash.slice(1);
      if (!atlasFragments.has(id)) return;
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(() => {
        if (window.location.hash !== hash) return;
        const target = document.getElementById(id);
        if (!target) return;
        const disclosure = target.closest<HTMLDetailsElement>(
          "details[data-atlas-expand]",
        );
        if (disclosure) disclosure.open = true;
        target.scrollIntoView({ block: "start", behavior: "instant" });
        if (document.activeElement === document.body)
          target.focus({ preventScroll: true });
      });
    };
    revealSection();
    window.addEventListener("hashchange", revealSection);
    return () => {
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("hashchange", revealSection);
    };
  }, [diagramSource, loaded, mode, initialView]);
  const navigate = useCallback(
    (nextMode: AtlasMode, nextTour: AtlasTourId = tour) => {
      if (
        (nextMode === "practice" &&
          !isPubliclyReadableItem(anatomyPracticeActivity)) ||
        (nextMode === "guided" && !isPubliclyReadableTour(nextTour))
      )
        return;
      if (nextMode === "guided") setFocusRevision((value) => value + 1);
      setMode(nextMode);
      setTour(nextTour);
      const nextFocus =
        nextMode === "guided"
          ? ATLAS_TOUR_START[nextTour]
          : selectionRef.current;
      setFocus(nextFocus);
      selectionRef.current = nextFocus;
      const structure = manifest.meshes.find(
        (mesh) => mesh.mesh === nextFocus,
      )?.id;
      const current = parseAtlasLocation(
        Object.fromEntries(new URLSearchParams(window.location.search)),
        sources,
      );
      window.history.pushState(
        withAtlasHistoryView(
          window.history.state,
          current.view ??
            atlasHistoryView(window.history.state) ??
            (loaded ? "3d" : "text"),
        ),
        "",
        atlasHref(
          {
            mode: nextMode,
            tour: nextTour,
            structure: nextMode === "practice" ? undefined : structure,
            view: current.view,
            topic: current.topic,
            from: current.from,
          },
          { search: window.location.search, sources },
        ),
      );
    },
    [loaded, sources, tour],
  );
  const retry3D = () => {
    setFocus(selectionRef.current);
    setAttempt((value) => value + 1);
    focusWorkspace();
  };
  const focusWorkspace = (id = "atlas-model-workspace") =>
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  const openStudy = (nextMode: AtlasMode, nextTour?: AtlasTourId) => {
    navigate(nextMode, nextTour);
    focusWorkspace();
  };
  const rememberLightweight = (value: boolean) => {
    const view = value ? "text" : "3d";
    userChoice.current = view;
    setLoaded(!value);
    const current = parseAtlasLocation(
      Object.fromEntries(new URLSearchParams(window.location.search)),
      sources,
    );
    setFocus(selectionRef.current);
    window.history.pushState(
      withAtlasHistoryView(window.history.state, view),
      "",
      atlasHref(
        {
          ...current,
          structure:
            current.mode === "practice" ? undefined : current.structure,
          view,
        },
        { search: window.location.search, sources },
      ),
    );
    setPreferenceError("");
    try {
      localStorage.setItem("ll-atlas-lightweight", value ? "1" : "0");
    } catch {
      setPreferenceError(
        "Your browser could not save this preference. It applies to this visit.",
      );
    }
    focusWorkspace(
      value && mode === "explore" && !current.structure ? "records" : undefined,
    );
  };
  const recordHref = (id: string, atlasFrom?: AtlasDiagramSource) => {
    if (!isPubliclyReadableItem(getAnatomy(id))) return "/atlas";
    const workspace = new URL(
      atlasHref(
        {
          structure: !atlasFrom && mode !== "practice" ? id : undefined,
          mode,
          tour,
          topic,
          from: returnSource?.href,
          view: loaded ? "3d" : "text",
          atlasFrom,
        },
        { sources, search: recordSearch },
      ),
      "https://lunglearn.invalid",
    );
    return `/atlas/${id}${workspace.search}`;
  };
  const circulationStage = atlasCirculationStage(diagramSource);
  const rememberCirculationStage = (stage: CirculationStageId) => {
    const current = new URL(window.location.href);
    current.searchParams.set("atlasFrom", stage);
    current.hash = "circulation";
    window.history.replaceState(window.history.state, "", current);
  };
  const focusedRecord = getAnatomy(
    manifest.meshes.find((item) => item.mesh === focus)?.id ?? "",
  );
  const displayRecord = isPubliclyReadableItem(focusedRecord)
    ? focusedRecord
    : undefined;
  const inlineDirectory = mode === "explore" && !loaded;
  const availablePathways = pathways.filter(({ tour: id }) =>
    isPubliclyReadableTour(id),
  );
  const pathwayChoices = mode === "explore" && availablePathways.length > 0 && (
    <details className="atlas-study-pathways">
      <summary>
        <Icon name="book" size={23} />
        <span>Study a pathway</span>
        <Icon name="chevron" size={18} />
      </summary>
      <ul role="list">
        {availablePathways.map(({ tour: id, icon, summary }) => (
          <li key={id}>
            <button type="button" onClick={() => openStudy("guided", id)}>
              <Icon name={icon} size={20} />
              <span className="atlas-pathway-copy">
                <strong>{atlasTours[id].title}</strong>
                <span>{summary}</span>
              </span>
              <Icon name="arrow" size={17} />
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
  const physiologyLink = (
    <Link className="atlas-physiology-link" href="/atlas/physiology">
      <Icon name="lungs" size={23} />
      <span>Physiology diagrams</span>
      <Icon name="chevron" size={18} />
    </Link>
  );
  const directory = (
    <aside
      key="directory"
      className="atlas-study-sidebar"
      aria-label="Anatomy directory"
    >
      <details
        className="atlas-study-directory"
        data-atlas-expand=""
        open={inlineDirectory || undefined}
      >
        <summary hidden={inlineDirectory}>Find anatomy</summary>
        {children}
      </details>
    </aside>
  );
  const workspace = (
    <div
      key="workspace"
      className="atlas-study-workspace"
      id="atlas-model-workspace"
      tabIndex={-1}
    >
      {loaded ? (
        <AtlasBoundary
          key={attempt}
          onRetry={retry3D}
          onLightweight={() => rememberLightweight(true)}
        >
          <Viewer
            practiceSession={practiceSession}
            onPracticeSessionChange={setPracticeSession}
            onSelectionChange={rememberSelection}
            highlight={focus}
            focusRevision={focusRevision}
            mode={mode}
            tour={tour}
            onTourChange={(next) => navigate("guided", next)}
            onModeChange={openStudy}
            recordHref={recordHref}
            onRetry={retry3D}
            onLightweight={() => rememberLightweight(true)}
          />
        </AtlasBoundary>
      ) : mode === "explore" ? (
        <section
          className="atlas-study-overview"
          aria-labelledby="atlas-overview-title"
        >
          <div className="atlas-overview-heading">
            <h2 id="atlas-overview-title">
              {displayRecord?.name ?? "Airways"}
            </h2>
            <div className="atlas-overview-action">
              <button
                className="atlas-open-model"
                type="button"
                aria-describedby="atlas-model-download"
                onClick={() => rememberLightweight(false)}
              >
                Open 3D <Icon name="arrow" size={16} />
              </button>
              <p id="atlas-model-download" className="atlas-model-download">
                8 MB download
              </p>
            </div>
          </div>
          {displayRecord && (
            <div className="atlas-overview-record">
              <p>{displayRecord.location}</p>
              <Link href={recordHref(displayRecord.id)}>
                Read structure notes
              </Link>
            </div>
          )}
          {displayRecord ? (
            <AnatomyPlate id={displayRecord.id} name={displayRecord.name} />
          ) : (
            <figure>
              <div className="atlas-study-plate">
                <Image
                  src="/anatomy/plates/airway-overview.webp"
                  alt="Front view of the larynx, trachea and branching bronchi in the partial BodyParts3D model"
                  width={1000}
                  height={734}
                  sizes="(max-width: 760px) calc(100vw - 36px), (max-width: 1250px) 56vw, 660px"
                />
                {airwayLandmarks
                  .filter(({ id }) => isPubliclyReadableItem(getAnatomy(id)))
                  .map(({ id, name, side, x, y }) => (
                    <div
                      className="atlas-plate-landmark"
                      data-side={side}
                      key={id}
                      style={{
                        top: `${y}%`,
                        width: `${side === "left" ? x : 100 - x}%`,
                      }}
                    >
                      <Link
                        href={recordHref(id, "airways")}
                        aria-label={`Anatomy notes: ${name}`}
                      >
                        <span>{name}</span>
                      </Link>
                    </div>
                  ))}
              </div>
              <figcaption>
                Front view. The patient’s right is on your left.
              </figcaption>
            </figure>
          )}
        </section>
      ) : (
        <div className="atlas-reading-workspace atlas-study-reading">
          {mode === "practice" ? (
            <AnatomyPractice
              recordHref={recordHref}
              sessionState={practiceSession}
              onSessionChange={setPracticeSession}
              selectedMesh={null}
              selectionRevision={practiceSession?.minimumSelectionRevision ?? 0}
              modelStatus="unavailable"
              onPresentationChange={() => {}}
            />
          ) : (
            <AtlasTour
              selected={focus}
              tour={tour}
              onTourChange={(next) => navigate("guided", next)}
              onModeChange={openStudy}
              recordHref={recordHref}
              renderPlate={(mesh) => {
                const entry = getAnatomy(
                  manifest.meshes.find((item) => item.mesh === mesh)?.id ?? "",
                );
                return isPubliclyReadableItem(entry) &&
                  hasAnatomyPlate(entry.id) ? (
                  <AnatomyPlate
                    id={entry.id}
                    name={entry.name}
                    compact
                    showOrientation={
                      tour === "airway" && mesh !== ATLAS_TOUR_START.airway
                    }
                  />
                ) : null;
              }}
              onSelect={(mesh) => {
                setFocus(mesh);
                rememberSelection(mesh);
              }}
            />
          )}
          <button
            className="atlas-alternate-view"
            type="button"
            onClick={() => rememberLightweight(false)}
          >
            Open this study in 3D <Icon name="arrow" size={15} />
          </button>
        </div>
      )}
    </div>
  );
  return (
    <div className="atlas-entry" data-mode={mode} data-model={loaded}>
      {returnSource && (
        <p className="atlas-return">
          <Link href={returnSource.href}>
            <Icon name="back" size={16} /> Return to {returnSource.title}
          </Link>
        </p>
      )}
      {inlineDirectory &&
        !displayRecord &&
        isPubliclyReadableTour("airway") && (
          <section
            className="atlas-start-guide"
            aria-labelledby="atlas-start-heading"
          >
            <div>
              <h2 id="atlas-start-heading">Follow the airways</h2>
              <p>
                Find the trachea and its two branches in three illustrated
                steps.
              </p>
            </div>
            <Link
              className="btn"
              href={atlasHref(
                {
                  mode: "guided",
                  tour: "airway",
                  view: "text",
                  topic,
                  from: returnSource?.href,
                },
                {
                  search: recordSearch,
                  hash: "#atlas-model-workspace",
                  sources,
                },
              )}
            >
              Start airway guide <Icon name="arrow" size={17} />
            </Link>
          </section>
        )}
      <div className="atlas-study-toolbar">
        <nav className="atlas-study-modes" aria-label="Anatomy learning mode">
          {(["explore", "guided", "practice"] as const)
            .filter(
              (item) =>
                item !== "practice" ||
                isPubliclyReadableItem(anatomyPracticeActivity),
            )
            .map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={mode === item}
                aria-controls="atlas-model-workspace"
                onClick={() => {
                  if (item !== mode) navigate(item);
                }}
              >
                <Icon name={studyModes[item].icon} size={17} />
                {studyModes[item].label}
              </button>
            ))}
        </nav>
        {loaded && (
          <div className="atlas-workspace-actions">
            {mode === "explore" && (
              <a
                className="atlas-study-view"
                href="#records"
                onClick={(event) => {
                  if (
                    event.altKey ||
                    event.ctrlKey ||
                    event.metaKey ||
                    event.shiftKey
                  )
                    return;
                  const directory = document
                    .getElementById("records")
                    ?.closest<HTMLDetailsElement>("details[data-atlas-expand]");
                  if (directory) directory.open = true;
                }}
              >
                Find anatomy
              </a>
            )}
            <button
              className="atlas-study-view"
              type="button"
              aria-controls="atlas-model-workspace"
              onClick={() => rememberLightweight(true)}
            >
              Use text study
            </button>
          </div>
        )}
      </div>
      {preferenceError && <p role="status">{preferenceError}</p>}
      <div className="atlas-study-layout" data-inline={inlineDirectory}>
        {inlineDirectory ? [directory, workspace] : [workspace, directory]}
        {inlineDirectory && (
          <div className="atlas-directory-actions atlas-inline-actions">
            {pathwayChoices}
            {physiologyLink}
          </div>
        )}
      </div>
      <section
        className="atlas-study-resources"
        aria-label="Anatomy and physiology resources"
      >
        {!inlineDirectory && (
          <div className="atlas-directory-actions">
            {pathwayChoices}
            {physiologyLink}
          </div>
        )}
        {(isPubliclyReadableItem(alveolarExchange) ||
          isPubliclyReadableItem(circulationContent) ||
          isPubliclyReadableItem(hemodynamicsTeaching)) && (
          <details
            className="atlas-study-diagrams"
            data-atlas-expand=""
            open={
              Boolean(diagramSource && diagramSource !== "airways") || undefined
            }
          >
            <summary>Interactive diagrams</summary>
            <nav aria-label="Go to a diagram">
              {isPubliclyReadableItem(alveolarExchange) && (
                <a href="#gas-exchange">Alveolar gas exchange</a>
              )}
              {isPubliclyReadableItem(circulationContent) && (
                <a href="#circulation">Blood flow</a>
              )}
              {isPubliclyReadableItem(hemodynamicsTeaching) && (
                <a href="#hemodynamics">Pressure, flow and resistance</a>
              )}
            </nav>
            <AlveolarExchange
              alveolusHref={
                isPubliclyReadableItem(getAnatomy("text-alveolus"))
                  ? recordHref("text-alveolus", "gas-exchange")
                  : undefined
              }
            />
            {isPubliclyReadableItem(circulationContent) && (
              <CirculationExplorer
                key={circulationStage ?? "initial"}
                initialStage={circulationStage}
                onStageChange={rememberCirculationStage}
                recordHref={recordHref}
                onSelect={(id) => {
                  const mesh = manifest.meshes.find((item) => item.id === id);
                  if (!mesh) return;
                  selectionRef.current = mesh.mesh;
                  setFocusRevision((value) => value + 1);
                  navigate("explore");
                  if (browserSaving && visitStructure) visitStructure(id);
                  focusWorkspace();
                }}
              />
            )}
            {isPubliclyReadableItem(hemodynamicsTeaching) && (
              <HemodynamicsExplorer />
            )}
          </details>
        )}
      </section>
    </div>
  );
}
