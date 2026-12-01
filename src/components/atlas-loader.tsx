"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AnatomyPracticeSession } from "@/lib/anatomy-practice";
import { AnatomyPractice } from "@/components/anatomy-practice";
import { AtlasTour } from "@/components/atlas-tour";
import {
  atlasHref,
  ATLAS_TOUR_START,
  parseAtlasLocation,
  shouldLoadAtlas,
  type AtlasMode,
  type AtlasTourId,
} from "@/lib/atlas-location";
import manifest from "@/content/generated/anatomy-meshes.json";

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
  { children: ReactNode; onRetry: () => void },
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
        <Link href="/atlas?view=text">Use lightweight anatomy</Link>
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
  initialLightweight = false,
}: {
  highlight?: string;
  initialMode?: AtlasMode;
  initialTour?: AtlasTourId;
  initialLightweight?: boolean;
}) {
  const [practiceSession, setPracticeSession] =
    useState<AnatomyPracticeSession | null>(null);
  const [mode, setMode] = useState<AtlasMode>(initialMode);
  const [tour, setTour] = useState<AtlasTourId>(initialTour);
  const [focus, setFocus] = useState(highlight);
  const selectionRef = useRef(highlight);
  const rememberSelection = useCallback((mesh: string) => {
    const structure = manifest.meshes.find((item) => item.mesh === mesh)?.id;
    if (!structure) return;
    selectionRef.current = mesh;
    const current = parseAtlasLocation(
      Object.fromEntries(new URLSearchParams(window.location.search)),
    );
    if (current.mode === "practice") return;
    window.history.replaceState(
      null,
      "",
      atlasHref({
        structure,
        mode: current.mode,
        tour: current.tour,
        lightweight: current.lightweight,
      }),
    );
  }, []);
  const [loaded, setLoaded] = useState(false);
  const [checked, setChecked] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [preferenceError, setPreferenceError] = useState("");
  useEffect(() => {
    const allow3D = (explicitLightweight: boolean) => {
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
        explicitLightweight,
        savedLightweight: saved,
        saveData: connection?.saveData === true,
        reducedData: window.matchMedia("(prefers-reduced-data: reduce)")
          .matches,
      });
    };
    setMode(initialMode);
    setTour(initialTour);
    setFocus(
      highlight ??
        (initialMode === "guided" ? ATLAS_TOUR_START[initialTour] : undefined),
    );
    selectionRef.current =
      highlight ??
      (initialMode === "guided" ? ATLAS_TOUR_START[initialTour] : undefined);
    setLoaded(allow3D(initialLightweight));
    setChecked(true);
    const back = () => {
      const location = parseAtlasLocation(
        Object.fromEntries(new URLSearchParams(window.location.search)),
      );
      setMode(location.mode);
      setTour(location.tour);
      setFocus(location.highlight);
      selectionRef.current = location.highlight;
      setLoaded(allow3D(location.lightweight));
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [highlight, initialMode, initialTour, initialLightweight]);
  const navigate = useCallback(
    (nextMode: AtlasMode, nextTour: AtlasTourId = tour) => {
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
      window.history.pushState(
        null,
        "",
        atlasHref({
          mode: nextMode,
          tour: nextTour,
          structure: nextMode === "practice" ? undefined : structure,
          lightweight: !loaded,
        }),
      );
    },
    [loaded, tour],
  );
  const rememberLightweight = (value: boolean) => {
    setLoaded(!value);
    setPreferenceError("");
    try {
      localStorage.setItem("ll-atlas-lightweight", value ? "1" : "0");
    } catch {
      setPreferenceError(
        "Your browser could not save this preference. It applies to this visit.",
      );
    }
  };
  return (
    <div className="atlas-entry">
      <nav className="atlas-modes" aria-label="Anatomy learning mode">
        {(["explore", "guided", "practice"] as const).map((item) => (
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
        <a href="#records">Anatomy records</a>
      </nav>
      {loaded ? (
        <>
          <AtlasBoundary
            key={attempt}
            onRetry={() => setAttempt((value) => value + 1)}
          >
            <Viewer
              practiceSession={practiceSession}
              onPracticeSessionChange={setPracticeSession}
              onSelectionChange={rememberSelection}
              highlight={focus}
              mode={mode}
              tour={tour}
              onTourChange={(next) => navigate("guided", next)}
              onRetry={() => setAttempt((value) => value + 1)}
            />
          </AtlasBoundary>
          <button
            type="button"
            className="btn-quiet atlas-lightweight-toggle"
            onClick={() => rememberLightweight(true)}
          >
            Use lightweight mode
          </button>
        </>
      ) : (
        <section className="atlas-lightweight">
          <div className="atlas-lightweight-heading">
            <div>
              <h2>
                {checked
                  ? "Lightweight anatomy"
                  : "Opening the anatomy workspace"}
              </h2>
              <p>
                {checked
                  ? "3D is paused for this visit or your data-saving preference. Read records, study landmarks or practice without the model."
                  : "Checking your data preference before downloading the model."}
              </p>
            </div>
            <Image
              src="/anatomy/thoracic-preview.png"
              width={180}
              height={180}
              alt="Partial adult male thoracic reference preview"
            />
          </div>
          {checked && (
            <button
              className="btn"
              type="button"
              onClick={() => rememberLightweight(false)}
            >
              Load 3D model (8 MB)
            </button>
          )}
          {mode === "practice" && (
            <AnatomyPractice
              sessionState={practiceSession}
              onSessionChange={setPracticeSession}
              selectedMesh={null}
              selectionRevision={practiceSession?.minimumSelectionRevision ?? 0}
              modelStatus="unavailable"
              onPresentationChange={() => {}}
            />
          )}
          {mode === "guided" && (
            <AtlasTour
              selected={focus}
              tour={tour}
              onTourChange={(next) => navigate("guided", next)}
              onSelect={(mesh) => {
                setFocus(mesh);
                rememberSelection(mesh);
              }}
            />
          )}
        </section>
      )}
      {preferenceError && <p role="status">{preferenceError}</p>}
    </div>
  );
}
