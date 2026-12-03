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
import { AnatomyPractice } from "@/components/anatomy-practice";
import { Icon } from "@/components/ui/icon";
import { AtlasTour } from "@/components/atlas-tour";
import { CirculationExplorer } from "@/components/learning/circulation-explorer";
import { AlveolarExchange } from "@/components/learning/alveolar-exchange";
import { HemodynamicsExplorer } from "@/components/learning/hemodynamics-explorer";
import { useGuestLearning } from "@/components/learning/guest-learning";
import {
  atlasHref,
  atlasHistoryView,
  ATLAS_TOUR_START,
  parseAtlasLocation,
  shouldLoadAtlas,
  withAtlasHistoryView,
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
import { isPubliclyReadableTour } from "@/content/atlas-tours";
import { circulationContent } from "@/content/circulation";
import { hemodynamicsTeaching } from "@/content/hemodynamics";

const NO_LESSONS: readonly LessonSource[] = [];
const NO_TOPICS: readonly TopicContext[] = [];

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
        <p role="status">Preparing the anatomy workspace…</p>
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
          Use lightweight anatomy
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
  initialReturnSource = null,
  lessonSources = NO_LESSONS,
  topics = NO_TOPICS,
  children,
}: {
  highlight?: string;
  initialMode?: AtlasMode;
  initialTour?: AtlasTourId;
  initialView?: AtlasView;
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
  const [recordSearch, setRecordSearch] = useState("");
  const rememberSelection = useCallback(
    (mesh: string) => {
      const structure = manifest.meshes.find((item) => item.mesh === mesh)?.id;
      if (!structure) return;
      const current = parseAtlasLocation(
        Object.fromEntries(new URLSearchParams(window.location.search)),
        sources,
      );
      if (current.mode === "practice") return;
      if (browserSaving && visitStructure) visitStructure(structure);
      selectionRef.current = mesh;
      window.history.replaceState(
        withAtlasHistoryView(
          window.history.state,
          current.view ?? atlasHistoryView(window.history.state) ?? "3d",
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
  const [loaded, setLoaded] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [preferenceError, setPreferenceError] = useState("");
  useEffect(() => {
    const allow3D = (explicitView: AtlasView | undefined) => {
      let saved = false;
      try {
        saved = localStorage.getItem("ll-atlas-lightweight") === "1";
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
        preferLightweightOnTouch: window.matchMedia(
          "(max-width: 760px), (pointer: coarse)",
        ).matches,
        savedLightweight: saved,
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
    sources,
    lessonSources,
  ]);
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
          current.view ?? atlasHistoryView(window.history.state) ?? "3d",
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
          {
            search: window.location.search,
            hash: window.location.hash,
            sources,
          },
        ),
      );
    },
    [sources, tour],
  );
  const retry3D = () => {
    setFocus(selectionRef.current);
    setAttempt((value) => value + 1);
  };
  const focusWorkspace = () =>
    document.getElementById("atlas-model-workspace")?.focus();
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
        { search: window.location.search, hash: window.location.hash, sources },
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
    focusWorkspace();
  };
  const recordHref = (id: string) => {
    if (
      !manifest.meshes.some((item) => item.id === id) ||
      !isPubliclyReadableItem(getAnatomy(id))
    )
      return "/atlas";
    const workspace = new URL(
      atlasHref(
        { topic, from: returnSource?.href, view: loaded ? "3d" : "text" },
        { sources, search: recordSearch },
      ),
      "https://lunglearn.invalid",
    );
    return `/atlas/${id}${workspace.search}`;
  };
  const focusedRecord = getAnatomy(
    manifest.meshes.find((item) => item.mesh === focus)?.id ?? "",
  );
  return (
    <div className="atlas-entry">
      {returnSource && (
        <p className="atlas-return">
          <Link href={returnSource.href}>
            <Icon name="back" size={16} /> Return to {returnSource.title}
          </Link>
        </p>
      )}
      <div className="atlas-start">
        <nav className="atlas-modes" aria-label="Anatomy learning mode">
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
                onClick={() => navigate(item)}
              >
                {
                  {
                    explore: "Explore",
                    guided: "Guided study",
                    practice: "Practice",
                  }[item]
                }
              </button>
            ))}
        </nav>
        <a href="#records" className="atlas-records-jump">
          <Icon name="search" size={17} /> Find a structure
        </a>
      </div>
      <div id="atlas-model-workspace" tabIndex={-1}>
        {loaded ? (
          <>
            <div className="atlas-model-actions">
              <button
                type="button"
                className="btn-quiet atlas-lightweight-toggle"
                onClick={() => rememberLightweight(true)}
              >
                Use lightweight mode
              </button>
            </div>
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
              />
            </AtlasBoundary>
          </>
        ) : (
          <div className="atlas-lightweight atlas-reading-workspace">
            {mode === "explore" && (
              <section className="atlas-explore-intro">
                <h2>Lightweight anatomy</h2>
                {!focusedRecord && (
                  <p>
                    Search the directory by name or choose Guided study to
                    follow a sequence.
                  </p>
                )}
              </section>
            )}
            {mode === "explore" && isPubliclyReadableItem(focusedRecord) && (
              <section className="atlas-lightweight-record" aria-live="polite">
                <h3>{focusedRecord.name}</h3>
                <p>{focusedRecord.function ?? focusedRecord.location}</p>
                <Link href={recordHref(focusedRecord.id)}>
                  Read anatomy and sources
                </Link>
              </section>
            )}
            {mode === "practice" && (
              <AnatomyPractice
                recordHref={recordHref}
                sessionState={practiceSession}
                onSessionChange={setPracticeSession}
                selectedMesh={null}
                selectionRevision={
                  practiceSession?.minimumSelectionRevision ?? 0
                }
                modelStatus="unavailable"
                onPresentationChange={() => {}}
              />
            )}
            {mode === "guided" && (
              <AtlasTour
                selected={focus}
                tour={tour}
                onTourChange={(next) => navigate("guided", next)}
                onModeChange={openStudy}
                recordHref={recordHref}
                onSelect={(mesh) => {
                  setFocus(mesh);
                  rememberSelection(mesh);
                }}
              />
            )}
            <div className="atlas-model-option">
              <button
                className="btn-quiet"
                type="button"
                onClick={() => rememberLightweight(false)}
              >
                Load 3D model (8 MB)
              </button>
              <span>Optional. Study and practice work without it.</span>
            </div>
          </div>
        )}
      </div>
      {preferenceError && <p role="status">{preferenceError}</p>}
      {children}
      <details className="atlas-further-study">
        <summary>More anatomy and physiology</summary>
        <nav className="atlas-topic-links" aria-label="Cardiopulmonary study">
          {isPubliclyReadableTour("pulmonary-circulation") && (
            <button
              type="button"
              onClick={() => openStudy("guided", "pulmonary-circulation")}
            >
              Study pulmonary circulation
            </button>
          )}
          {isPubliclyReadableTour("heart-chambers") && (
            <button
              type="button"
              onClick={() => openStudy("guided", "heart-chambers")}
            >
              Study the four heart chambers
            </button>
          )}
          {isPubliclyReadableItem(circulationContent) && (
            <a href="#circulation">Blood-flow diagram</a>
          )}
          {isPubliclyReadableItem(alveolarExchange) && (
            <a href="#gas-exchange">Alveolar gas exchange</a>
          )}
          {isPubliclyReadableItem(hemodynamicsTeaching) && (
            <a href="#hemodynamics">Pressure, flow & resistance</a>
          )}
        </nav>
      </details>
      <AlveolarExchange />
      {isPubliclyReadableItem(circulationContent) && (
        <CirculationExplorer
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
      {isPubliclyReadableItem(hemodynamicsTeaching) && <HemodynamicsExplorer />}
    </div>
  );
}
