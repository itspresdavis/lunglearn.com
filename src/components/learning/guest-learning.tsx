"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  GUEST_LEARNING_EVENT,
  GUEST_LEARNING_KEY,
  clearGuestLearning,
  completeGuestLesson,
  enableGuestLearning,
  exportGuestLearning,
  guestLessonHref,
  readGuestAnatomy,
  readGuestLearning,
  runGuestLearningAction,
  saveGuestAnatomy,
  saveGuestGoals,
  saveGuestLesson,
  saveGuestStructure,
  startFreshGuestLearning,
  type GuestCodec,
  type GuestLearningRead,
  type GuestLesson,
  type GuestPracticeSummary,
  type GuestStorage,
} from "@/lib/guest-learning";

function storage(): GuestStorage {
  // Access itself can throw under browser privacy policies, not just setItem.
  try {
    return window.localStorage;
  } catch {
    return {
      getItem() {
        throw new Error("Storage unavailable");
      },
      setItem() {
        throw new Error("Storage unavailable");
      },
      removeItem() {
        throw new Error("Storage unavailable");
      },
    };
  }
}
const initial: GuestLearningRead = { status: "off", data: null };

function downloadGuestHistory() {
  const { data } = readGuestLearning(storage());
  if (!data) return false;
  const file = new Blob([JSON.stringify(exportGuestLearning(data), null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "lunglearn-learning-history.json";
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    // Let the browser start reading the blob before releasing it.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return true;
}

function useGuestLearningState() {
  const [state, setState] = useState<GuestLearningRead>(initial);
  useEffect(() => {
    const refresh = () => setState(readGuestLearning(storage()));
    const changed = (event: StorageEvent) => {
      if (event.key === GUEST_LEARNING_KEY || event.key === null) refresh();
    };
    refresh();
    window.addEventListener("storage", changed);
    window.addEventListener(GUEST_LEARNING_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener(GUEST_LEARNING_EVENT, refresh);
    };
  }, []);
  const run = useCallback(
    (action: (target: GuestStorage) => GuestLearningRead) => {
      const result = runGuestLearningAction(storage(), action, () =>
        window.dispatchEvent(new Event(GUEST_LEARNING_EVENT)),
      );
      setState(result);
      return result;
    },
    [],
  );
  const enable = useCallback(() => run(enableGuestLearning), [run]);
  const reset = useCallback(() => run(clearGuestLearning), [run]);
  const startFresh = useCallback(() => run(startFreshGuestLearning), [run]);
  const visitLesson = useCallback(
    (lesson: GuestLesson) => run((target) => saveGuestLesson(target, lesson)),
    [run],
  );
  const completeLesson = useCallback(
    (lesson: Omit<GuestLesson, "completed">) =>
      run((target) => completeGuestLesson(target, lesson)),
    [run],
  );
  const visitStructure = useCallback(
    (id: string) => run((target) => saveGuestStructure(target, id, Date.now())),
    [run],
  );
  const setGoals = useCallback(
    (goals: string[]) => run((target) => saveGuestGoals(target, goals)),
    [run],
  );
  const saveAnatomySession = useCallback(
    <T,>(
      value: unknown,
      validate: GuestCodec<T>,
      summary?: GuestPracticeSummary,
    ) => run((target) => saveGuestAnatomy(target, value, validate, summary)),
    [run],
  );
  return useMemo(
    () => ({
      ...state,
      enabled: state.status === "ready",
      enable,
      reset,
      startFresh,
      visitLesson,
      completeLesson,
      visitStructure,
      setGoals,
      saveAnatomySession,
    }),
    [
      state,
      enable,
      reset,
      startFresh,
      visitLesson,
      completeLesson,
      visitStructure,
      setGoals,
      saveAnatomySession,
    ],
  );
}
type GuestLearningContextValue = ReturnType<typeof useGuestLearningState>;
const GuestLearningContext = createContext<GuestLearningContextValue | null>(
  null,
);

export function GuestLearningProvider({ children }: { children: ReactNode }) {
  const value = useGuestLearningState();
  return (
    <GuestLearningContext.Provider value={value}>
      {children}
    </GuestLearningContext.Provider>
  );
}

export function useGuestLearning() {
  const value = useContext(GuestLearningContext);
  // Standalone resource renderers/tests remain usable without the optional provider.
  return value;
}

export function GuestLearningControls({
  compact = false,
}: {
  compact?: boolean;
}) {
  const guest = useGuestLearning();
  const [exportFailed, setExportFailed] = useState(false);
  if (!guest) return null;
  const issue =
    guest.status === "unavailable"
      ? "Browser storage is unavailable. You can keep learning without saving."
      : guest.status === "corrupt"
        ? "Saved browser learning could not be read. Start fresh to save again."
        : guest.status === "incompatible"
          ? "This browser has learning data from a different version. It has not been changed. Start fresh only if you want to replace it."
          : null;
  return (
    <div className={`guest-learning-controls${compact ? " is-compact" : ""}`}>
      <p>
        {guest.enabled
          ? "Learning progress is saved in this browser only. It is not synced to an account."
          : "Optional browser saving keeps your place, lesson marks and anatomy practice on this device. Nothing is uploaded."}
      </p>
      {issue && <p role="status">{issue}</p>}
      <button
        type="button"
        className="btn-quiet"
        onClick={() => {
          setExportFailed(false);
          return guest.enabled
            ? guest.reset()
            : guest.status === "corrupt" || guest.status === "incompatible"
              ? guest.startFresh()
              : guest.enable();
        }}
      >
        {guest.enabled
          ? "Clear browser learning and stop saving"
          : guest.status === "corrupt" || guest.status === "incompatible"
            ? "Start fresh in this browser"
            : "Save learning in this browser"}
      </button>
      {guest.enabled && (
        <button
          type="button"
          className="btn-quiet"
          onClick={() => {
            try {
              setExportFailed(!downloadGuestHistory());
            } catch {
              setExportFailed(true);
            }
          }}
        >
          Download learning history
        </button>
      )}
      {guest.enabled && exportFailed && (
        <p role="status">Could not download your history. Please try again.</p>
      )}
    </div>
  );
}

export function GuestLessonTracker({
  course,
  slug,
}: {
  course: string;
  slug: string;
}) {
  const guest = useGuestLearning();
  const enabled = guest?.enabled ?? false;
  const visit = guest?.visitLesson;
  useEffect(() => {
    if (enabled && visit)
      visit({ course, slug, viewedAt: Date.now(), completed: false });
  }, [course, slug, enabled, visit]);
  return null;
}

export function GuestCompleteLesson({
  course,
  slug,
}: {
  course: string;
  slug: string;
}) {
  const guest = useGuestLearning();
  if (!guest)
    return <span className="muted">Lesson marks require browser saving.</span>;
  const complete = guest.data?.lessons.some(
    (item) => item.course === course && item.slug === slug && item.completed,
  );
  if (guest.status === "corrupt" || guest.status === "incompatible")
    return <GuestLearningControls compact />;
  return (
    <span className="study-action no-print">
      <button
        type="button"
        className="btn-quiet"
        disabled={complete}
        onClick={() => {
          guest.completeLesson({
            course,
            slug,
            viewedAt: Date.now(),
          });
        }}
      >
        {complete
          ? "Marked complete in this browser"
          : guest.enabled
            ? "Mark complete in this browser"
            : guest.status === "unavailable"
              ? "Retry saving completion"
              : "Save completion in this browser"}
      </button>
      <span className="muted" role="status">
        {guest.status === "unavailable"
          ? "Could not save. Check your browser storage and try again. Your lesson remains available."
          : "A completion mark records reading, not knowledge mastery. Nothing is uploaded."}
      </span>
    </span>
  );
}

const goalTitles = {
  "airway-anatomy": "Airway anatomy",
  "blood-gases": "Blood gases",
  oxygenation: "Oxygenation",
  "mechanical-ventilation": "Mechanical ventilation",
};
export function GuestLearningDesk({
  lessons,
  structures = [],
  compact = false,
}: {
  lessons: { course: string; slug: string; title: string }[];
  structures?: { id: string; name: string }[];
  compact?: boolean;
}) {
  const guest = useGuestLearning();
  if (!guest) return null;
  const recent = guest.data?.lessons
    .map((item) => ({
      ...item,
      record: lessons.find(
        (entry) => entry.course === item.course && entry.slug === item.slug,
      ),
    }))
    .filter((item) => item.record);
  const anatomy = guest.data?.recentStructures
    .map((item) => structures.find((entry) => entry.id === item.id))
    .filter((item) => item !== undefined);
  const hasPractice = Boolean(guest.data?.anatomyCheckpoint);
  const goals = guest.enabled ? (
    <fieldset className="guest-learning-goals">
      <legend>What would you like to study?</legend>
      {Object.entries(goalTitles).map(([key, title]) => (
        <label key={key}>
          <input
            type="checkbox"
            checked={
              guest.data?.goals.includes(key as keyof typeof goalTitles) ??
              false
            }
            onChange={(event) =>
              guest.setGoals(
                event.target.checked
                  ? [...(guest.data?.goals ?? []), key]
                  : (guest.data?.goals ?? []).filter((item) => item !== key),
              )
            }
          />{" "}
          {title}
        </label>
      ))}
    </fieldset>
  ) : null;
  const preferences = (
    <details className="guest-learning-preferences">
      <summary>
        {guest.enabled
          ? "Browser saving and study goals"
          : "Save your place in this browser"}
      </summary>
      <GuestLearningControls />
      {goals}
    </details>
  );
  const hasHistory = Boolean(
    recent?.length ||
    anatomy?.length ||
    hasPractice ||
    guest.data?.recentPractice.length,
  );
  // First-time visitors see learning first; the optional storage settings remain
  // available without presenting an empty dashboard as another main section.
  if (compact && !hasHistory) return preferences;
  return (
    <section
      className={`guest-learning-desk${compact ? " is-compact" : ""}`}
      aria-labelledby="browser-learning-heading"
    >
      <header>
        <h2 id="browser-learning-heading">
          {guest.enabled ? "Continue learning" : "Pick up where you leave off"}
        </h2>
      </header>
      {!compact && <GuestLearningControls />}
      {guest.enabled && (
        <>
          {recent?.length ? (
            <ul className="guest-learning-links">
              {recent.slice(0, 3).map((item) => (
                <li key={`${item.course}/${item.slug}`}>
                  <Link href={guestLessonHref(item)!}>
                    {item.completed ? "Revisit" : "Continue"}:{" "}
                    {item.record!.title}
                  </Link>
                  {item.completed && <span>Marked complete</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p>Open a lesson to add a real starting point here.</p>
          )}
          {hasPractice && (
            <p>
              <Link href="/atlas?mode=practice">
                Resume or review your saved anatomy session
              </Link>
            </p>
          )}
          {guest.data?.recentPractice.length ? (
            <p>
              {guest.data.recentPractice.length} recent anatomy{" "}
              {guest.data.recentPractice.length === 1
                ? "session is"
                : "sessions are"}{" "}
              saved in this browser. Open practice to review.
            </p>
          ) : null}
          {anatomy?.length ? (
            <p>
              Recently explored:{" "}
              {anatomy.slice(0, 3).map((item, index) => (
                <span key={item.id}>
                  {index ? ", " : ""}
                  <Link href={`/atlas?structure=${item.id}`}>{item.name}</Link>
                </span>
              ))}
            </p>
          ) : null}
          {!compact && goals}
          {guest.data?.goals.length ? (
            <nav aria-label="Your learning goals">
              {guest.data.goals.map((goal) => (
                <Link key={goal} href={`/topics/${goal}`}>
                  Study {goalTitles[goal]}
                </Link>
              ))}
            </nav>
          ) : null}
        </>
      )}
      {compact && preferences}
    </section>
  );
}

export { readGuestAnatomy };
