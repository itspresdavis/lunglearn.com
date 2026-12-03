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
export type AnatomyPracticeTopic = "mixed" | "airways" | "breathing";
export type AnatomyPracticeMethodResult = {
  firstAnswer: string;
  firstCorrect: boolean;
  firstUsedHint: boolean;
  feedbackSeenBeforeFirst: boolean;
  lastAnswer: string;
  lastCorrect: boolean;
  attempts: number;
  usedHint: boolean;
};
export type AnatomyPracticeResult = Omit<
  AnatomyPracticeMethodResult,
  "feedbackSeenBeforeFirst"
> & {
  questionVersion: number;
  firstMethod: AnatomyPracticeMethod;
  /** The most recent response method, used when rendering its feedback. */
  method: AnatomyPracticeMethod;
  byMethod: Partial<Record<AnatomyPracticeMethod, AnatomyPracticeMethodResult>>;
};
export type AnatomyPracticeIdentity = {
  sessionId: string;
  seed: number;
  startedAt: number;
};
export type AnatomyPracticeSession = AnatomyPracticeIdentity & {
  schemaVersion: 2;
  topic: AnatomyPracticeTopic;
  questionVersions: Record<string, number>;
  questionIds: string[];
  position: number;
  phase: "question" | "feedback" | "summary";
  method: AnatomyPracticeMethod;
  candidate: string | null;
  hint: boolean;
  /** A previously viewed hint still counts if the learner changes format. */
  hintUsed: boolean;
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

export function anatomyPracticeSizes(topic: AnatomyPracticeTopic): number[] {
  const available = anatomyPracticeQuestions.filter(
    (question) => topic === "mixed" || question.topic === topic,
  ).length;
  return available >= 10
    ? [5, 10]
    : available >= 5
      ? [5]
      : available
        ? [available]
        : [];
}

export function normalizeAnatomyPracticeSize(
  count: number,
  topic: AnatomyPracticeTopic,
): number {
  const sizes = anatomyPracticeSizes(topic);
  return [...sizes].reverse().find((size) => size <= count) ?? sizes[0] ?? 0;
}

function hash(value: string): number {
  let result = 2166136261;
  for (const character of value) {
    result ^= character.charCodeAt(0);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

/** Identity and clock are supplied by the caller; replaying them is reproducible. */
export function anatomyPracticeIdentity(
  sessionId: string,
  startedAt: number,
): AnatomyPracticeIdentity {
  return { sessionId, startedAt, seed: hash(sessionId) };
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
  topic?: AnatomyPracticeTopic;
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
  const offset = ((seed % kinds.length) + kinds.length) % kinds.length;
  const orderedKinds = [...kinds.slice(offset), ...kinds.slice(0, offset)];
  const buckets = orderedKinds.map((kind) =>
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
  metadata: AnatomyPracticeIdentity & { topic?: AnatomyPracticeTopic } = {
    sessionId: `manual-${hash(questionIds.join(":"))}`,
    seed: 0,
    startedAt: 0,
  },
): AnatomyPracticeSession | null {
  if (
    !questionIds.length ||
    new Set(questionIds).size !== questionIds.length ||
    questionIds.some((id) => !questionById.has(id)) ||
    !["model", "text"].includes(method) ||
    !Number.isSafeInteger(selectionRevision) ||
    selectionRevision < 0 ||
    !validIdentity(metadata) ||
    !["mixed", "airways", "breathing"].includes(metadata.topic ?? "mixed") ||
    questionIds.some(
      (id) =>
        metadata.topic &&
        metadata.topic !== "mixed" &&
        questionById.get(id)!.topic !== metadata.topic,
    )
  )
    return null;
  return {
    schemaVersion: 2,
    sessionId: metadata.sessionId,
    seed: metadata.seed,
    startedAt: metadata.startedAt,
    topic: metadata.topic ?? "mixed",
    questionVersions: Object.fromEntries(
      questionIds.map((id) => [id, questionById.get(id)!.version]),
    ),
    questionIds: [...questionIds],
    position: 0,
    phase: "question",
    method,
    candidate: null,
    hint: false,
    hintUsed: false,
    minimumSelectionRevision: selectionRevision,
    results: {},
  };
}

export function createAnatomyPracticeSession({
  identity,
  count,
  topic = "mixed",
  method = "model",
  selectionRevision = 0,
  ids,
  previousQuestionIds,
}: {
  identity: AnatomyPracticeIdentity;
  count: number;
  topic?: AnatomyPracticeTopic;
  method?: AnatomyPracticeMethod;
  selectionRevision?: number;
  ids?: string[];
  previousQuestionIds?: string[];
}): AnatomyPracticeSession | null {
  if (!ids && (!Number.isInteger(count) || count < 1)) return null;
  let seed = identity.seed;
  const generate = () =>
    generateAnatomyPractice({
      count: ids?.length ?? normalizeAnatomyPracticeSize(count, topic),
      seed,
      topic: ids ? "mixed" : topic,
      ids,
    });
  let questionIds = generate();
  // Record the effective seed so even collision avoidance can be replayed exactly.
  if (
    previousQuestionIds &&
    questionIds.length > 1 &&
    questionIds.join(":") === previousQuestionIds.join(":")
  ) {
    seed = (seed + 1) >>> 0;
    questionIds = generate();
  }
  return startAnatomyPractice(questionIds, method, selectionRevision, {
    ...identity,
    seed,
    topic: ids ? "mixed" : topic,
  });
}

function validIdentity(value: AnatomyPracticeIdentity): boolean {
  return (
    typeof value.sessionId === "string" &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]{0,99}$/.test(value.sessionId) &&
    Number.isSafeInteger(value.seed) &&
    value.seed >= 0 &&
    value.seed <= 0xffffffff &&
    Number.isSafeInteger(value.startedAt) &&
    value.startedAt >= 0
  );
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
    state.schemaVersion !== 2 ||
    !validIdentity(state) ||
    !Number.isInteger(state.position) ||
    state.position < 0 ||
    state.position >= state.questionIds.length ||
    new Set(state.questionIds).size !== state.questionIds.length ||
    state.questionIds.some(
      (id) =>
        !questionById.has(id) ||
        state.questionVersions[id] !== questionById.get(id)!.version,
    )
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
          {
            sessionId: state.sessionId,
            seed: state.seed,
            startedAt: state.startedAt,
            topic: state.topic,
          },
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
          hint: false,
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
          hintUsed: false,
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
          hintUsed: false,
          minimumSelectionRevision: action.revision,
        };
  }
  if (state.phase !== "question") return state;
  if (action.type === "hint")
    return { ...state, hint: !state.hint, hintUsed: true };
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
  const previousMethod = previous?.byMethod[state.method];
  const methodResult: AnatomyPracticeMethodResult = {
    firstAnswer: previousMethod?.firstAnswer ?? candidate,
    firstCorrect: previousMethod?.firstCorrect ?? correct,
    firstUsedHint: previousMethod?.firstUsedHint ?? state.hintUsed,
    feedbackSeenBeforeFirst:
      previousMethod?.feedbackSeenBeforeFirst ?? Boolean(previous),
    lastAnswer: candidate,
    lastCorrect: correct,
    attempts: (previousMethod?.attempts ?? 0) + 1,
    usedHint: Boolean(previousMethod?.usedHint || state.hintUsed),
  };
  return {
    ...state,
    phase: "feedback",
    results: {
      ...state.results,
      [question.id]: {
        questionVersion: question.version,
        firstAnswer: previous?.firstAnswer ?? candidate,
        firstCorrect: previous?.firstCorrect ?? correct,
        firstMethod: previous?.firstMethod ?? state.method,
        firstUsedHint: previous?.firstUsedHint ?? state.hintUsed,
        lastAnswer: candidate,
        lastCorrect: correct,
        attempts: (previous?.attempts ?? 0) + 1,
        usedHint: Boolean(previous?.usedHint || state.hintUsed),
        method: state.method,
        byMethod: { ...previous?.byMethod, [state.method]: methodResult },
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
  method?: AnatomyPracticeMethod,
): string[] {
  return state.questionIds.filter(
    (id) =>
      (method
        ? state.results[id]?.byMethod[method]?.firstCorrect
        : state.results[id]?.firstCorrect) === false,
  );
}

export function anatomyPracticeMethodSummary(
  state: AnatomyPracticeSession,
  method: AnatomyPracticeMethod,
) {
  const responses = state.questionIds.flatMap((id) => {
    const result = state.results[id]?.byMethod[method];
    return result ? [result] : [];
  });
  return {
    answered: responses.length,
    correct: responses.filter((result) => result.firstCorrect).length,
    firstWithHint: responses.filter((result) => result.firstUsedHint).length,
    afterFeedback: responses.filter((result) => result.feedbackSeenBeforeFirst)
      .length,
  };
}

function object(value: unknown): value is Record<string, unknown> {
  return Boolean(
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value)),
  );
}
function onlyKeys(value: Record<string, unknown>, keys: string[]) {
  return Object.keys(value).every((key) => keys.includes(key));
}
function method(value: unknown): value is AnatomyPracticeMethod {
  return value === "model" || value === "text";
}
function validAnswer(
  question: AnatomyPracticeQuestion,
  format: AnatomyPracticeMethod,
  value: unknown,
): value is string {
  return (
    typeof value === "string" &&
    (isLocateQuestion(question, format)
      ? meshIds.has(value)
      : anatomyPracticePrompt(question, format).choices.some(
          (choice) => choice.id === value,
        ))
  );
}
function correctAnswer(
  question: AnatomyPracticeQuestion,
  format: AnatomyPracticeMethod,
  answer: string,
) {
  return (
    answer ===
    (isLocateQuestion(question, format)
      ? question.targetMesh
      : anatomyPracticePrompt(question, format).answer)
  );
}
function restoreMethodResult(
  question: AnatomyPracticeQuestion,
  format: AnatomyPracticeMethod,
  value: unknown,
): AnatomyPracticeMethodResult | null {
  if (
    !object(value) ||
    !onlyKeys(value, [
      "firstAnswer",
      "firstCorrect",
      "firstUsedHint",
      "feedbackSeenBeforeFirst",
      "lastAnswer",
      "lastCorrect",
      "attempts",
      "usedHint",
    ]) ||
    !validAnswer(question, format, value.firstAnswer) ||
    !validAnswer(question, format, value.lastAnswer) ||
    typeof value.firstCorrect !== "boolean" ||
    typeof value.lastCorrect !== "boolean" ||
    typeof value.firstUsedHint !== "boolean" ||
    typeof value.feedbackSeenBeforeFirst !== "boolean" ||
    typeof value.usedHint !== "boolean" ||
    !Number.isSafeInteger(value.attempts) ||
    Number(value.attempts) < 1 ||
    value.firstCorrect !== correctAnswer(question, format, value.firstAnswer) ||
    value.lastCorrect !== correctAnswer(question, format, value.lastAnswer) ||
    (value.firstUsedHint && !value.usedHint)
  )
    return null;
  return {
    firstAnswer: value.firstAnswer,
    firstCorrect: value.firstCorrect,
    firstUsedHint: value.firstUsedHint,
    feedbackSeenBeforeFirst: value.feedbackSeenBeforeFirst,
    lastAnswer: value.lastAnswer,
    lastCorrect: value.lastCorrect,
    attempts: Number(value.attempts),
    usedHint: value.usedHint,
  };
}

/** Validate untrusted browser data; it is never an account entitlement or mastery record. */
export function restoreAnatomyPracticeSession(
  value: unknown,
): AnatomyPracticeSession | null {
  if (
    !object(value) ||
    !onlyKeys(value, [
      "schemaVersion",
      "sessionId",
      "seed",
      "startedAt",
      "topic",
      "questionVersions",
      "questionIds",
      "position",
      "phase",
      "method",
      "candidate",
      "hint",
      "hintUsed",
      "minimumSelectionRevision",
      "results",
    ]) ||
    value.schemaVersion !== 2 ||
    !method(value.method) ||
    typeof value.topic !== "string" ||
    !["mixed", "airways", "breathing"].includes(value.topic) ||
    !Array.isArray(value.questionIds) ||
    value.questionIds.length < 1 ||
    value.questionIds.length > anatomyPracticeQuestions.length ||
    value.questionIds.some(
      (id) => typeof id !== "string" || !questionById.has(id),
    ) ||
    new Set(value.questionIds).size !== value.questionIds.length ||
    !object(value.questionVersions) ||
    Object.keys(value.questionVersions).length !== value.questionIds.length ||
    !object(value.results) ||
    typeof value.hint !== "boolean" ||
    typeof value.hintUsed !== "boolean" ||
    (value.hint && !value.hintUsed) ||
    !Number.isSafeInteger(value.minimumSelectionRevision) ||
    Number(value.minimumSelectionRevision) < 0 ||
    !Number.isInteger(value.position) ||
    Number(value.position) < 0 ||
    Number(value.position) >= value.questionIds.length ||
    typeof value.phase !== "string" ||
    !["question", "feedback", "summary"].includes(value.phase)
  )
    return null;
  const ids = value.questionIds as string[];
  const versions = value.questionVersions;
  const topic = value.topic as AnatomyPracticeTopic;
  if (
    !onlyKeys(versions, ids) ||
    ids.some(
      (id) =>
        versions[id] !== questionById.get(id)!.version ||
        (topic !== "mixed" && questionById.get(id)!.topic !== topic),
    )
  )
    return null;
  const identity = {
    sessionId: value.sessionId,
    seed: value.seed,
    startedAt: value.startedAt,
  } as AnatomyPracticeIdentity;
  if (!validIdentity(identity)) return null;
  const restored = startAnatomyPractice(ids, value.method, 0, {
    ...identity,
    topic,
  });
  if (!restored) return null;
  const position = Number(value.position);
  const phase = value.phase as AnatomyPracticeSession["phase"];
  const current = questionById.get(ids[position])!;
  if (
    value.candidate !== null &&
    !validAnswer(current, value.method, value.candidate)
  )
    return null;
  const results: AnatomyPracticeSession["results"] = {};
  for (const [id, raw] of Object.entries(value.results)) {
    const question = questionById.get(id);
    if (
      !question ||
      !ids.includes(id) ||
      ids.indexOf(id) > position ||
      !object(raw) ||
      !onlyKeys(raw, [
        "questionVersion",
        "firstAnswer",
        "firstCorrect",
        "firstUsedHint",
        "firstMethod",
        "lastAnswer",
        "lastCorrect",
        "attempts",
        "usedHint",
        "method",
        "byMethod",
      ]) ||
      raw.questionVersion !== question.version ||
      !method(raw.firstMethod) ||
      !method(raw.method) ||
      !object(raw.byMethod) ||
      !onlyKeys(raw.byMethod, ["model", "text"])
    )
      return null;
    const byMethod: AnatomyPracticeResult["byMethod"] = {};
    for (const format of ["model", "text"] as const) {
      if (!(format in raw.byMethod)) continue;
      const response = restoreMethodResult(
        question,
        format,
        raw.byMethod[format],
      );
      if (
        !response ||
        response.feedbackSeenBeforeFirst !== (format !== raw.firstMethod)
      )
        return null;
      byMethod[format] = response;
    }
    const first = byMethod[raw.firstMethod];
    const last = byMethod[raw.method];
    const responses = Object.values(byMethod);
    if (
      !first ||
      !last ||
      raw.firstAnswer !== first.firstAnswer ||
      raw.firstCorrect !== first.firstCorrect ||
      raw.firstUsedHint !== first.firstUsedHint ||
      raw.lastAnswer !== last.lastAnswer ||
      raw.lastCorrect !== last.lastCorrect ||
      !Number.isSafeInteger(raw.attempts) ||
      raw.attempts !==
        responses.reduce((sum, response) => sum + response.attempts, 0) ||
      raw.usedHint !== responses.some((response) => response.usedHint)
    )
      return null;
    results[id] = {
      questionVersion: question.version,
      firstAnswer: first.firstAnswer,
      firstCorrect: first.firstCorrect,
      firstUsedHint: first.firstUsedHint,
      firstMethod: raw.firstMethod,
      lastAnswer: last.lastAnswer,
      lastCorrect: last.lastCorrect,
      attempts: Number(raw.attempts),
      usedHint: Boolean(raw.usedHint),
      method: raw.method,
      byMethod,
    };
  }
  if (
    ids.slice(0, position).some((id) => !results[id]) ||
    (phase === "feedback" &&
      (!results[current.id] || results[current.id].method !== value.method)) ||
    (phase === "summary" &&
      (position !== ids.length - 1 || ids.some((id) => !results[id])))
  )
    return null;
  return {
    ...restored,
    position,
    phase,
    results,
    hintUsed: value.hintUsed,
    candidate:
      phase === "question" && !isLocateQuestion(current, value.method)
        ? (value.candidate as string | null)
        : null,
  };
}
