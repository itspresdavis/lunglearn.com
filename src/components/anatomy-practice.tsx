"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import manifest from "@/content/generated/anatomy-meshes.json";
import {
  anatomyPracticeQuestions,
  anatomySelectionDescription,
} from "@/content/anatomy-practice";
import {
  GuestLearningControls,
  readGuestAnatomy,
  useGuestLearning,
} from "@/components/learning/guest-learning";
import {
  advanceAnatomyPractice,
  anatomyPracticePresentation,
  anatomyPracticePrompt,
  anatomyPracticeQuestion,
  anatomyPracticeIdentity,
  anatomyPracticeMethodSummary,
  anatomyPracticeSizes,
  createAnatomyPracticeSession,
  isLocateQuestion,
  missedAnatomyQuestions,
  normalizeAnatomyPracticeSize,
  restoreAnatomyPracticeSession,
  type AnatomyPracticeAction,
  type AnatomyPracticeMethod,
  type AnatomyPracticeIdentity,
  type AnatomyPracticeSession,
  type AnatomyPracticeTopic,
  type AtlasPracticePresentation,
} from "@/lib/anatomy-practice";

export type { AtlasPracticePresentation } from "@/lib/anatomy-practice";

type Props = {
  createSessionIdentity?: () => AnatomyPracticeIdentity;
  active?: boolean;
  sessionState?: AnatomyPracticeSession | null;
  onSessionChange?: Dispatch<SetStateAction<AnatomyPracticeSession | null>>;
  selectedMesh: string | null;
  /** Increment only after an explicit learner pick, never an automatic focus. */
  selectionRevision: number;
  modelStatus: "loading" | "ready" | "unavailable";
  onPresentationChange: (presentation: AtlasPracticePresentation) => void;
};
const kinds = {
  visual: "Identify the structure",
  locate: "Find it on the model",
  relationship: "Anatomical relationships",
  function: "Structure and function",
  "respiratory-care": "Respiratory concepts",
};

function meshName(mesh: string | null) {
  return (
    manifest.meshes.find((item) => item.mesh === mesh)?.name ?? "structure"
  );
}

export function AnatomyPractice({
  createSessionIdentity = () =>
    anatomyPracticeIdentity(
      globalThis.crypto?.randomUUID?.() ??
        `practice-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
      Date.now(),
    ),
  active = true,
  sessionState,
  onSessionChange,
  selectedMesh,
  selectionRevision,
  modelStatus,
  onPresentationChange,
}: Props) {
  const [localSession, setLocalSession] =
    useState<AnatomyPracticeSession | null>(null);
  const session = sessionState === undefined ? localSession : sessionState;
  const setSession = onSessionChange ?? setLocalSession;
  const [topic, setTopic] = useState<AnatomyPracticeTopic>(
    session?.topic ?? "mixed",
  );
  const [count, setCount] = useState(5);
  const [waitingToSave, setWaitingToSave] = useState(false);
  const [method, setMethod] = useState<AnatomyPracticeMethod>(
    session?.method ?? (modelStatus === "unavailable" ? "text" : "model"),
  );
  const previousQuestions = useRef(session?.questionIds ?? []);
  const lastSaved = useRef<string | null>(null);
  const activity = useRef(0);
  const stoppedAtActivity = useRef<number | null>(null);
  const guest = useGuestLearning();
  const browserSaving = guest?.enabled ?? false;
  const saveBrowserSession = guest?.saveAnatomySession;
  const savedSession =
    browserSaving && guest
      ? readGuestAnatomy(guest.data, restoreAnatomyPracticeSession)
      : null;
  const observedPick = useRef({ questionId: "", revision: selectionRevision });
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const focusRequested = useRef(false);
  const id = useId();
  const question = session
    ? anatomyPracticeQuestion(session.questionIds[session.position])
    : null;
  const prompt =
    question && session
      ? anatomyPracticePrompt(question, session.method)
      : null;
  const result = question && session?.results[question.id];
  const locate = Boolean(
    question && session && isLocateQuestion(question, session.method),
  );
  const {
    phase,
    questionId,
    targetMesh,
    highlightMesh,
    concealLabels,
    requiresSelection,
  } = anatomyPracticePresentation(session);
  useEffect(() => {
    if (active)
      onPresentationChange({
        phase,
        questionId,
        targetMesh,
        highlightMesh,
        concealLabels,
        requiresSelection,
      });
  }, [
    active,
    onPresentationChange,
    phase,
    questionId,
    targetMesh,
    highlightMesh,
    concealLabels,
    requiresSelection,
  ]);
  useEffect(() => {
    if (modelStatus !== "unavailable") return;
    setMethod("text");
    setSession((current) =>
      current && current.method !== "text"
        ? advanceAnatomyPractice(current, {
            type: "method",
            method: "text",
            revision: selectionRevision,
          })
        : current,
    );
  }, [
    modelStatus,
    selectionRevision,
    session?.phase,
    session?.method,
    setSession,
  ]);
  useEffect(() => {
    const questionId = question?.id ?? "";
    if (observedPick.current.questionId !== questionId) {
      observedPick.current = { questionId, revision: selectionRevision };
      return;
    }
    if (selectionRevision <= observedPick.current.revision) return;
    observedPick.current.revision = selectionRevision;
    if (!active || !selectedMesh || modelStatus !== "ready") return;
    activity.current++;
    setSession((current) =>
      current
        ? advanceAnatomyPractice(current, {
            type: "pick-mesh",
            mesh: selectedMesh,
            revision: selectionRevision,
          })
        : current,
    );
  }, [
    active,
    selectedMesh,
    selectionRevision,
    question?.id,
    modelStatus,
    setSession,
  ]);
  useEffect(() => {
    if (!focusRequested.current) return;
    if (session?.phase === "feedback") feedback.current?.focus();
    else heading.current?.focus();
    focusRequested.current = false;
  }, [session]);
  useEffect(() => {
    if (!browserSaving) {
      lastSaved.current = null;
      stoppedAtActivity.current = activity.current;
      setWaitingToSave(false);
      return;
    }
    // Clearing in another tab must not recreate its checkpoint merely because
    // storage becomes available again. Keep this page's work until a new action.
    if (
      stoppedAtActivity.current !== null &&
      activity.current <= stoppedAtActivity.current
    ) {
      setWaitingToSave(true);
      return;
    }
    if (!session || !saveBrowserSession) return;
    setWaitingToSave(false);
    const valid = restoreAnatomyPracticeSession(session);
    if (!valid) return;
    const signature = JSON.stringify(valid);
    if (lastSaved.current === signature) return;
    lastSaved.current = signature;
    const missed = missedAnatomyQuestions(valid);
    saveBrowserSession(
      valid,
      restoreAnatomyPracticeSession,
      valid.phase === "summary"
        ? {
            sessionId: valid.sessionId,
            updatedAt: Date.now(),
            total: valid.questionIds.length,
            correct: valid.questionIds.length - missed.length,
            missedIds: missed,
          }
        : undefined,
    );
  }, [session, browserSaving, saveBrowserSession]);

  function act(action: AnatomyPracticeAction) {
    activity.current++;
    focusRequested.current = ["submit", "next", "retry", "restart"].includes(
      action.type,
    );
    setSession((current) =>
      current ? advanceAnatomyPractice(current, action) : current,
    );
  }
  function begin(ids?: string[], nextTopic = topic, nextMethod = method) {
    const next = createAnatomyPracticeSession({
      identity: createSessionIdentity(),
      count,
      topic: nextTopic,
      method: nextMethod,
      selectionRevision,
      ids,
      previousQuestionIds: session?.questionIds ?? previousQuestions.current,
    });
    if (!next) return;
    activity.current++;
    previousQuestions.current = next.questionIds;
    setTopic(nextTopic);
    setMethod(nextMethod);
    focusRequested.current = true;
    setSession(next);
  }
  function changeMethod(next: AnatomyPracticeMethod) {
    setMethod(next);
    if (session)
      act({ type: "method", method: next, revision: selectionRevision });
  }
  const modelNeeded = Boolean(
    session?.method === "model" &&
    question &&
    ["visual", "locate"].includes(question.kind),
  );
  const waiting = modelNeeded && modelStatus !== "ready";
  const total = anatomyPracticeQuestions.filter(
    (item) => topic === "mixed" || item.topic === topic,
  ).length;
  const sessionSize = normalizeAnatomyPracticeSize(count, topic);
  const missed = session ? missedAnatomyQuestions(session) : [];
  const answered = session ? Object.keys(session.results).length : 0;

  return (
    <section className="anatomy-practice" aria-label="Anatomy practice">
      {!session ? (
        <>
          <p className="anatomy-practice-kicker">Anatomy practice</p>
          <h2 ref={heading} tabIndex={-1}>
            Learn the airways and breathing muscles
          </h2>
          <p>
            Identify structures, follow their relationships, and explain what
            they do. Each answer includes a teaching explanation.
          </p>
          <div className="anatomy-practice-setup">
            <label className="field">
              Focus
              <select
                value={topic}
                onChange={(event) => {
                  const next = event.target.value as AnatomyPracticeTopic;
                  setTopic(next);
                  setCount(normalizeAnatomyPracticeSize(count, next));
                }}
              >
                <option value="mixed">Airways and breathing muscles</option>
                <option value="airways">Airways</option>
                <option value="breathing">Breathing muscles</option>
              </select>
            </label>
            <label className="field">
              Session length
              <select
                value={sessionSize}
                onChange={(event) => setCount(Number(event.target.value))}
              >
                {anatomyPracticeSizes(topic).map((size) => (
                  <option key={size} value={size}>
                    {size} questions
                  </option>
                ))}
              </select>
            </label>
          </div>
          <fieldset className="anatomy-practice-method">
            <legend>How would you like to practice?</legend>
            <label>
              <input
                type="radio"
                name={`${id}-method`}
                checked={method === "model"}
                disabled={modelStatus === "unavailable"}
                onChange={() => changeMethod("model")}
              />{" "}
              With the 3D model
            </label>
            <label>
              <input
                type="radio"
                name={`${id}-method`}
                checked={method === "text"}
                onChange={() => changeMethod("text")}
              />{" "}
              With text questions
            </label>
          </fieldset>
          <p className="anatomy-practice-note">
            {total} original questions are available for this focus. Text
            questions assess the same anatomical concepts without requiring
            vision or 3D controls.
          </p>
          <button type="button" className="btn" onClick={() => begin()}>
            Start {sessionSize}-question practice
          </button>
          {savedSession && (
            <p>
              <button
                type="button"
                className="btn-quiet"
                onClick={() => {
                  activity.current++;
                  focusRequested.current = true;
                  setMethod(savedSession.method);
                  setTopic(savedSession.topic);
                  previousQuestions.current = savedSession.questionIds;
                  setSession({
                    ...savedSession,
                    minimumSelectionRevision: selectionRevision,
                  });
                }}
              >
                {savedSession.phase === "summary"
                  ? "Review saved session"
                  : "Resume saved session"}
              </button>
            </p>
          )}
          {browserSaving && guest?.data?.anatomyCheckpoint && !savedSession ? (
            <p role="status" className="anatomy-practice-note">
              The saved anatomy session could not be resumed. Its content or
              format may have changed. You can start a new session; other
              browser learning remains available.
            </p>
          ) : null}
          {browserSaving && guest?.data?.recentPractice.length ? (
            <section aria-label="Recent anatomy practice">
              <h3>Recent practice in this browser</h3>
              <p className="anatomy-practice-note">
                First responses to each question. Formats may vary. These
                summaries do not measure mastery.
              </p>
              <ul>
                {guest.data.recentPractice.map((item) => (
                  <li key={item.sessionId}>
                    {item.correct} of {item.total} first responses correct
                    {item.missedIds.length ? (
                      <>
                        {" "}
                        ·{" "}
                        <button
                          type="button"
                          className="anatomy-practice-text-link"
                          onClick={() => begin(item.missedIds)}
                        >
                          Practice missed concepts
                        </button>
                      </>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : session.phase === "summary" ? (
        <>
          <p className="anatomy-practice-kicker">Session complete</p>
          <h2 ref={heading} tabIndex={-1}>
            Review your answers
          </h2>
          <p>
            {session.questionIds.length - missed.length} of{" "}
            {session.questionIds.length} first responses were correct. This is
            practice feedback, not a measure of clinical competence.
          </p>
          {(["model", "text"] as const).map((format) => {
            const summary = anatomyPracticeMethodSummary(session, format);
            return summary.answered ? (
              <p key={format}>
                <strong>
                  {format === "model" ? "3D-mode" : "Text-mode"} first
                  responses: {summary.correct} of {summary.answered}.
                </strong>
                {summary.firstWithHint
                  ? ` ${summary.firstWithHint} used a hint.`
                  : ""}
                {summary.afterFeedback
                  ? ` ${summary.afterFeedback} followed feedback in another format.`
                  : ""}
              </p>
            ) : null;
          })}
          <ol className="anatomy-practice-summary">
            {session.questionIds.map((questionId) => {
              const item = anatomyPracticeQuestion(questionId)!;
              const answer = session.results[questionId];
              return (
                <li key={questionId}>
                  <strong>{item.objective}</strong>
                  <span>
                    {answer?.firstCorrect
                      ? "Correct on first response"
                      : "Revisit this concept"}
                    {answer && answer.attempts > 1
                      ? ` · ${answer.attempts} attempts`
                      : ""}
                    {answer?.usedHint ? " · Hint used" : ""}
                    {answer
                      ? ` · First response in ${answer.firstMethod === "model" ? "3D mode" : "text mode"}`
                      : ""}
                  </span>
                  <p>{item.explanation}</p>
                  <Link href={item.related[0].href}>
                    {item.related[0].label}
                  </Link>
                </li>
              );
            })}
          </ol>
          <div className="anatomy-practice-actions">
            {(["model", "text"] as const).map((format) => {
              const missedInFormat = missedAnatomyQuestions(session, format);
              return missedInFormat.length ? (
                <button
                  key={format}
                  type="button"
                  className="btn"
                  onClick={() =>
                    begin(
                      missedInFormat,
                      "mixed",
                      modelStatus === "unavailable" ? "text" : format,
                    )
                  }
                >
                  Review {missedInFormat.length} missed{" "}
                  {format === "model" ? "3D-mode" : "text-mode"}{" "}
                  {missedInFormat.length === 1 ? "question" : "questions"}
                </button>
              ) : null;
            })}
            <button
              type="button"
              className="btn-quiet"
              onClick={() =>
                act({ type: "restart", revision: selectionRevision })
              }
            >
              Restart this session
            </button>
            <button
              type="button"
              className="btn-quiet"
              onClick={() => begin(undefined, "mixed")}
            >
              New mixed practice
            </button>
            <button
              type="button"
              className="btn-quiet"
              onClick={() => {
                focusRequested.current = true;
                setSession(null);
              }}
            >
              Choose another session
            </button>
          </div>
        </>
      ) : question && prompt ? (
        <>
          <div className="anatomy-practice-progress">
            <span>
              Question {session.position + 1} of {session.questionIds.length}
            </span>
            <span>{kinds[question.kind]}</span>
          </div>
          <progress
            max={session.questionIds.length}
            value={answered}
            aria-label={`${answered} of ${session.questionIds.length} questions answered`}
          />
          <h2 ref={heading} tabIndex={-1}>
            {prompt.prompt}
          </h2>
          {session.phase === "question" ? (
            <>
              {waiting && (
                <p role="status" className="anatomy-practice-notice">
                  The 3D model is loading. You can wait or continue with a text
                  question.
                </p>
              )}
              {locate ? (
                <p aria-live="polite">
                  {session.candidate
                    ? "A structure is selected. Check your answer when you are ready."
                    : "Tap or click a structure in the model to choose your answer."}
                </p>
              ) : (
                <fieldset
                  className="anatomy-practice-choices"
                  disabled={waiting}
                >
                  <legend className="sr-only">Choose one answer</legend>
                  {prompt.choices.map((choice) => (
                    <label key={choice.id}>
                      <input
                        type="radio"
                        name={`${id}-answer`}
                        value={choice.id}
                        checked={session.candidate === choice.id}
                        onChange={() =>
                          act({ type: "choose", choice: choice.id })
                        }
                      />
                      <span>{choice.label}</span>
                    </label>
                  ))}
                </fieldset>
              )}
              <div className="anatomy-practice-actions">
                <button
                  type="button"
                  className="btn"
                  disabled={!session.candidate || waiting}
                  onClick={() => act({ type: "submit" })}
                >
                  Check answer
                </button>
                <button
                  type="button"
                  className="btn-quiet"
                  aria-expanded={session.hint}
                  aria-controls={`${id}-hint`}
                  onClick={() => act({ type: "hint" })}
                >
                  Show a hint
                </button>
              </div>
              {session.hint && (
                <p id={`${id}-hint`} className="anatomy-practice-hint">
                  {question.hint}
                </p>
              )}
              <button
                type="button"
                className="anatomy-practice-text-link"
                disabled={session.method === "text" && modelStatus !== "ready"}
                onClick={() =>
                  changeMethod(session.method === "model" ? "text" : "model")
                }
              >
                {session.method === "model"
                  ? "Use a text question instead"
                  : "Use the 3D model instead"}
              </button>
            </>
          ) : result ? (
            <div
              className="anatomy-practice-feedback"
              ref={feedback}
              tabIndex={-1}
              role="status"
            >
              <h3>
                {result.lastCorrect
                  ? "Correct answer"
                  : "Review the explanation"}
              </h3>
              <p>
                {locate
                  ? result.lastCorrect
                    ? `You selected ${meshName(result.lastAnswer)}.`
                    : `You selected ${meshName(result.lastAnswer)}. The requested structure is ${meshName(question.targetMesh)}.`
                  : prompt.choices.find(
                      (choice) => choice.id === result.lastAnswer,
                    )?.rationale}
              </p>
              <p>{question.explanation}</p>
              {locate &&
              !result.lastCorrect &&
              anatomySelectionDescription(result.lastAnswer) ? (
                <p>
                  <strong>About your selection:</strong>{" "}
                  {anatomySelectionDescription(result.lastAnswer)}{" "}
                  <Link
                    href={`/atlas/${result.lastAnswer.replace("FMA", "fma-")}`}
                  >
                    Read its anatomy record
                  </Link>
                  .
                </p>
              ) : null}
              {result.byMethod[session.method]?.feedbackSeenBeforeFirst ? (
                <p className="anatomy-practice-note">
                  You reviewed this question in another format first. This
                  response is recorded separately.
                </p>
              ) : null}
              <div className="anatomy-practice-sources">
                <Link href={question.related[0].href}>
                  {question.related[0].label}
                </Link>
                {question.references.map((reference) => (
                  <a
                    key={reference.url}
                    href={reference.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Read the source
                    <span className="sr-only">
                      : {reference.title} (opens in a new tab)
                    </span>
                  </a>
                ))}
              </div>
              <div className="anatomy-practice-actions">
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    act({ type: "next", revision: selectionRevision })
                  }
                >
                  {session.position === session.questionIds.length - 1
                    ? "Finish and review"
                    : "Next question"}
                </button>
                {!result.lastCorrect && (
                  <button
                    type="button"
                    className="btn-quiet"
                    onClick={() =>
                      act({ type: "retry", revision: selectionRevision })
                    }
                  >
                    Try this question again
                  </button>
                )}
              </div>
            </div>
          ) : null}
          <button
            type="button"
            className="anatomy-practice-text-link"
            onClick={() =>
              act({ type: "restart", revision: selectionRevision })
            }
          >
            Restart session
          </button>
        </>
      ) : null}
      <p className="anatomy-practice-storage">
        {browserSaving
          ? waitingToSave && session
            ? "Browser saving will keep this session after your next practice action."
            : "Submitted answers and selected options are saved in this browser only. A 3D pick must be made again after reloading."
          : "Answers last on this page only."}{" "}
        They are not saved to an account. These questions are awaiting qualified
        clinical review.
      </p>
      <GuestLearningControls compact />
    </section>
  );
}
