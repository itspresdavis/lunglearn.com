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
import { anatomyPracticeQuestions } from "@/content/anatomy-practice";
import {
  advanceAnatomyPractice,
  anatomyPracticePresentation,
  anatomyPracticePrompt,
  anatomyPracticeQuestion,
  generateAnatomyPractice,
  isLocateQuestion,
  missedAnatomyQuestions,
  startAnatomyPractice,
  type AnatomyPracticeAction,
  type AnatomyPracticeMethod,
  type AnatomyPracticeSession,
  type AtlasPracticePresentation,
} from "@/lib/anatomy-practice";

export type { AtlasPracticePresentation } from "@/lib/anatomy-practice";

type Props = {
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
  const [topic, setTopic] = useState<"mixed" | "airways">("mixed");
  const [count, setCount] = useState(5);
  const [method, setMethod] = useState<AnatomyPracticeMethod>(
    session?.method ?? (modelStatus === "unavailable" ? "text" : "model"),
  );
  const sequence = useRef(0);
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

  function act(action: AnatomyPracticeAction) {
    focusRequested.current = ["submit", "next", "retry", "restart"].includes(
      action.type,
    );
    setSession((current) =>
      current ? advanceAnatomyPractice(current, action) : current,
    );
  }
  function begin(ids?: string[]) {
    const generated = generateAnatomyPractice({
      count: ids?.length ?? count,
      seed: sequence.current++,
      topic: ids ? "mixed" : topic,
      ids,
    });
    focusRequested.current = true;
    setSession(startAnatomyPractice(generated, method, selectionRevision));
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
                onChange={(event) =>
                  setTopic(event.target.value as "mixed" | "airways")
                }
              >
                <option value="mixed">Airways and breathing muscles</option>
                <option value="airways">Airways</option>
              </select>
            </label>
            <label className="field">
              Session length
              <select
                value={count}
                onChange={(event) => setCount(Number(event.target.value))}
              >
                <option value={5}>5 questions</option>
                {total >= 10 && <option value={10}>10 questions</option>}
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
            Start {count}-question practice
          </button>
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
            {missed.length > 0 && (
              <button
                type="button"
                className="btn"
                onClick={() => begin(missed)}
              >
                Review {missed.length} missed{" "}
                {missed.length === 1 ? "question" : "questions"}
              </button>
            )}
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
        Answers last on this page only. They are not saved to an account. These
        questions are awaiting qualified clinical review.
      </p>
    </section>
  );
}
