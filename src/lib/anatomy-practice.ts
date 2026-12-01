import manifest from "@/content/generated/anatomy-meshes.json";
import { anatomyPracticeQuestions } from "@/content/anatomy-practice";
import type { EditorialRecord, Reference } from "@/lib/editorial";

export type AnatomyPracticeKind =
  "visual" | "locate" | "relationship" | "function" | "respiratory-care";
export type AnatomyPracticeChoice = {
  id: string;
  label: string;
  rationale: string;
};
export type AnatomyPracticePrompt = {
  prompt: string;
  choices: AnatomyPracticeChoice[];
  answer: string;
};
export type AnatomyPracticeQuestion = AnatomyPracticePrompt & {
  id: string;
  version: number;
  kind: AnatomyPracticeKind;
  topic: "airways" | "breathing";
  objective: string;
  targetMesh: string;
  hint: string;
  explanation: string;
  alternative?: AnatomyPracticePrompt;
  related: { label: string; href: string }[];
  references: Reference[];
  editorial: EditorialRecord;
};
export type AnatomyPracticeMethod = "model" | "text";
export type AnatomyPracticeResult = {
  questionVersion: number;
  firstAnswer: string;
  firstCorrect: boolean;
  lastAnswer: string;
  lastCorrect: boolean;
  attempts: number;
  usedHint: boolean;
  method: AnatomyPracticeMethod;
};
export type AnatomyPracticeSession = {
  questionIds: string[];
  position: number;
  phase: "question" | "feedback" | "summary";
  method: AnatomyPracticeMethod;
  candidate: string | null;
  hint: boolean;
  minimumSelectionRevision: number;
  results: Record<string, AnatomyPracticeResult>;
};
export type AtlasPracticePresentation = {
  phase: "setup" | AnatomyPracticeSession["phase"];
  questionId: string | null;
  targetMesh: string | null;
  highlightMesh: string | null;
  concealLabels: boolean;
  requiresSelection: boolean;
};

const meshIds = new Set(manifest.meshes.map((mesh) => mesh.mesh));
const questionById = new Map(
  anatomyPracticeQuestions.map((question) => [question.id, question]),
);

export function anatomyPracticeQuestion(id: string) {
  return questionById.get(id);
}

function hash(value: string): number {
  let result = 2166136261;
  for (const character of value) {
    result ^= character.charCodeAt(0);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

/** Reproducible order, without replacement. Unsupported counts never invent items. */
export function generateAnatomyPractice({
  count,
  seed = 0,
  topic = "mixed",
  ids,
}: {
  count: number;
  seed?: number;
  topic?: "mixed" | "airways" | "breathing";
  ids?: string[];
}): string[] {
  if (!Number.isInteger(count) || count < 1 || !Number.isSafeInteger(seed))
    return [];
  const requested = ids ? new Set(ids) : null;
  const ranked = anatomyPracticeQuestions
    .filter(
      (question) =>
        meshIds.has(question.targetMesh) &&
        (topic === "mixed" || question.topic === topic) &&
        (!requested || requested.has(question.id)),
    )
    .map((question) => ({
      id: question.id,
      kind: question.kind,
      rank: hash(`${seed}:${question.id}`),
    }))
    .sort(
      (left, right) =>
        left.rank - right.rank || left.id.localeCompare(right.id),
    );
  const kinds: AnatomyPracticeKind[] = [
    "visual",
    "locate",
    "relationship",
    "function",
    "respiratory-care",
  ];
  const buckets = kinds.map((kind) =>
    ranked.filter((item) => item.kind === kind),
  );
  const idsInOrder: string[] = [];
  for (let row = 0; idsInOrder.length < ranked.length; row++) {
    for (const bucket of buckets) {
      if (bucket[row]) idsInOrder.push(bucket[row].id);
    }
  }
  return idsInOrder.slice(0, count);
}

export function startAnatomyPractice(
  questionIds: string[],
  method: AnatomyPracticeMethod = "model",
  selectionRevision = 0,
): AnatomyPracticeSession | null {
  if (
    !questionIds.length ||
    new Set(questionIds).size !== questionIds.length ||
    questionIds.some((id) => !questionById.has(id)) ||
    !["model", "text"].includes(method) ||
    !Number.isSafeInteger(selectionRevision) ||
    selectionRevision < 0
  )
    return null;
  return {
    questionIds: [...questionIds],
    position: 0,
    phase: "question",
    method,
    candidate: null,
    hint: false,
    minimumSelectionRevision: selectionRevision,
    results: {},
  };
}

export function anatomyPracticePrompt(
  question: AnatomyPracticeQuestion,
  method: AnatomyPracticeMethod,
): AnatomyPracticePrompt {
  return method === "text" && question.alternative
    ? question.alternative
    : question;
}

export function isLocateQuestion(
  question: AnatomyPracticeQuestion,
  method: AnatomyPracticeMethod,
): boolean {
  return question.kind === "locate" && method === "model";
}

export type AnatomyPracticeAction =
  | { type: "choose"; choice: string }
  | { type: "pick-mesh"; mesh: string; revision: number }
  | { type: "method"; method: AnatomyPracticeMethod; revision: number }
  | { type: "hint" }
  | { type: "submit" }
  | { type: "retry"; revision: number }
  | { type: "next"; revision: number }
  | { type: "restart"; revision: number };

/** Scoring has no renderer, storage, account or random-number dependency. */
export function advanceAnatomyPractice(
  state: AnatomyPracticeSession,
  action: AnatomyPracticeAction,
): AnatomyPracticeSession {
  if (
    !Number.isInteger(state.position) ||
    state.position < 0 ||
    state.position >= state.questionIds.length ||
    new Set(state.questionIds).size !== state.questionIds.length ||
    state.questionIds.some((id) => !questionById.has(id))
  )
    return state;
  const question = questionById.get(state.questionIds[state.position])!;
  const revisionValid = (revision: number) =>
    Number.isSafeInteger(revision) &&
    revision >= state.minimumSelectionRevision;
  if (action.type === "restart")
    return revisionValid(action.revision)
      ? (startAnatomyPractice(
          state.questionIds,
          state.method,
          action.revision,
        ) ?? state)
      : state;
  if (state.phase === "summary") return state;
  if (action.type === "method")
    return state.phase === "question" &&
      ["model", "text"].includes(action.method) &&
      revisionValid(action.revision)
      ? {
          ...state,
          method: action.method,
          candidate: null,
          minimumSelectionRevision: action.revision,
        }
      : state;
  if (action.type === "retry")
    return state.phase === "feedback" && revisionValid(action.revision)
      ? {
          ...state,
          phase: "question",
          candidate: null,
          hint: false,
          minimumSelectionRevision: action.revision,
        }
      : state;
  if (action.type === "next") {
    if (state.phase !== "feedback" || !revisionValid(action.revision))
      return state;
    return state.position === state.questionIds.length - 1
      ? { ...state, phase: "summary", candidate: null }
      : {
          ...state,
          position: state.position + 1,
          phase: "question",
          candidate: null,
          hint: false,
          minimumSelectionRevision: action.revision,
        };
  }
  if (state.phase !== "question") return state;
  if (action.type === "hint") return { ...state, hint: true };
  const prompt = anatomyPracticePrompt(question, state.method);
  const locate = isLocateQuestion(question, state.method);
  if (action.type === "choose")
    return !locate &&
      prompt.choices.some((choice) => choice.id === action.choice)
      ? { ...state, candidate: action.choice }
      : state;
  if (action.type === "pick-mesh")
    return locate &&
      meshIds.has(action.mesh) &&
      Number.isSafeInteger(action.revision) &&
      action.revision > state.minimumSelectionRevision
      ? {
          ...state,
          candidate: action.mesh,
          minimumSelectionRevision: action.revision,
        }
      : state;
  if (action.type !== "submit") return state;
  const candidate = state.candidate;
  if (!candidate) return state;
  if (
    locate
      ? !meshIds.has(candidate)
      : !prompt.choices.some((choice) => choice.id === candidate)
  )
    return state;
  const correct = candidate === (locate ? question.targetMesh : prompt.answer);
  const previous = state.results[question.id];
  return {
    ...state,
    phase: "feedback",
    results: {
      ...state.results,
      [question.id]: {
        questionVersion: question.version,
        firstAnswer: previous?.firstAnswer ?? candidate,
        firstCorrect: previous?.firstCorrect ?? correct,
        lastAnswer: candidate,
        lastCorrect: correct,
        attempts: (previous?.attempts ?? 0) + 1,
        usedHint: Boolean(previous?.usedHint || state.hint),
        method: state.method,
      },
    },
  };
}

export function anatomyPracticePresentation(
  state: AnatomyPracticeSession | null,
): AtlasPracticePresentation {
  const question = state && questionById.get(state.questionIds[state.position]);
  if (!state || state.phase === "summary" || !question)
    return {
      phase: state?.phase === "summary" ? "summary" : "setup",
      questionId: null,
      targetMesh: null,
      highlightMesh: null,
      concealLabels: false,
      requiresSelection: false,
    };
  const concealed = state.phase === "question";
  return {
    phase: state.phase,
    questionId: question.id,
    targetMesh: question.targetMesh,
    highlightMesh:
      state.method === "model" && (question.kind === "visual" || !concealed)
        ? question.targetMesh
        : null,
    concealLabels: concealed,
    requiresSelection: concealed && isLocateQuestion(question, state.method),
  };
}

export function missedAnatomyQuestions(
  state: AnatomyPracticeSession,
): string[] {
  return state.questionIds.filter(
    (id) => state.results[id]?.firstCorrect === false,
  );
}
