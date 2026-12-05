import * as z from "zod/mini";
import {
  findTopicPosition,
  topicStepHref,
  type TopicContext,
} from "@/lib/topic-navigation";

export const GUEST_LEARNING_KEY = "lunglearn.learning.v1";
export const GUEST_LEARNING_EVENT = "lunglearn:learning-changed";
const MAX_BYTES = 64_000;
const MAX_BOARD_REVIEW = 12;
const slug = z
  .string()
  .check(z.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), z.maxLength(100));
const timestamp = z
  .int()
  .check(z.nonnegative(), z.maximum(Number.MAX_SAFE_INTEGER));
const lessonSchema = z.strictObject({
  course: slug,
  slug,
  viewedAt: timestamp,
  completed: z.boolean(),
  topic: z.optional(slug.check(z.maxLength(80))),
});
const summarySchema = z
  .strictObject({
    sessionId: z.string().check(z.minLength(1), z.maxLength(100)),
    updatedAt: timestamp,
    total: z.int().check(z.minimum(1), z.maximum(30)),
    correct: z.int().check(z.nonnegative(), z.maximum(30)),
    missedIds: z.array(slug).check(z.maxLength(30)),
  })
  .check(z.refine((value) => value.correct <= value.total));
const goals = [
  "airway-anatomy",
  "blood-gases",
  "oxygenation",
  "mechanical-ventilation",
] as const;
const documentSchema = z.strictObject({
  version: z.literal(1),
  enabled: z.literal(true),
  lessons: z.array(lessonSchema).check(z.maxLength(40)),
  recentStructures: z
    .array(z.strictObject({ id: slug, viewedAt: timestamp }))
    .check(z.maxLength(12)),
  goals: z.array(z.enum(goals)).check(z.maxLength(4)),
  // Feature checkpoints have a second, activity-specific schema. They are never
  // interpreted, restored or written without that feature's validating codec.
  anatomyCheckpoint: z.nullable(z.string().check(z.maxLength(48_000))),
  recentPractice: z.array(summarySchema).check(z.maxLength(5)),
  boardReviewIds: z._default(
    z.array(slug).check(z.maxLength(MAX_BOARD_REVIEW)),
    [],
  ),
});

export type GuestLearning = z.infer<typeof documentSchema>;
export type GuestLesson = z.infer<typeof lessonSchema>;
export type GuestPracticeSummary = z.infer<typeof summarySchema>;
export type GuestLearningStatus =
  "off" | "ready" | "unavailable" | "corrupt" | "incompatible";
export type GuestLearningRead = {
  status: GuestLearningStatus;
  data: GuestLearning | null;
};
export type GuestStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type GuestCodec<T> = (value: unknown) => T | null;

function empty(): GuestLearning {
  return {
    version: 1,
    enabled: true,
    lessons: [],
    recentStructures: [],
    goals: [],
    anatomyCheckpoint: null,
    recentPractice: [],
    boardReviewIds: [],
  };
}

/** Only this explicit opt-in key is read. Unknown future versions are preserved. */
export function readGuestLearning(storage: GuestStorage): GuestLearningRead {
  try {
    const raw = storage.getItem(GUEST_LEARNING_KEY);
    if (raw === null) return { status: "off", data: null };
    if (raw.length > MAX_BYTES) return { status: "corrupt", data: null };
    const value: unknown = JSON.parse(raw);
    if (
      value &&
      typeof value === "object" &&
      "version" in value &&
      value.version !== 1
    )
      return { status: "incompatible", data: null };
    const parsed = documentSchema.safeParse(value);
    return parsed.success
      ? { status: "ready", data: parsed.data }
      : { status: "corrupt", data: null };
  } catch (error) {
    return {
      status: error instanceof SyntaxError ? "corrupt" : "unavailable",
      data: null,
    };
  }
}

function write(storage: GuestStorage, data: GuestLearning): GuestLearningRead {
  try {
    const parsed = documentSchema.safeParse(data);
    if (!parsed.success) return { status: "corrupt", data: null };
    const { boardReviewIds, ...legacyFields } = parsed.data;
    // Keep the original document shape until there is a saved question.
    const raw = JSON.stringify(
      boardReviewIds.length ? parsed.data : legacyFields,
    );
    if (raw.length > MAX_BYTES) return { status: "unavailable", data: null };
    storage.setItem(GUEST_LEARNING_KEY, raw);
    return { status: "ready", data: parsed.data };
  } catch {
    return { status: "unavailable", data: null };
  }
}

export function enableGuestLearning(storage: GuestStorage): GuestLearningRead {
  const current = readGuestLearning(storage);
  if (current.status === "off") return write(storage, empty());
  // A prior write can fail while reads still succeed (for example when storage
  // is full). An explicit retry must prove that writes work before reporting
  // that saving is available again. Preserve unreadable and future versions.
  if (current.status === "ready" && current.data)
    return write(storage, current.data);
  return current;
}

/** Notify other consumers only when an action did not encounter a storage error. */
export function runGuestLearningAction(
  storage: GuestStorage,
  action: (storage: GuestStorage) => GuestLearningRead,
  notify: () => void,
): GuestLearningRead {
  const result = action(storage);
  if (result.status !== "unavailable") notify();
  return result;
}
/** A separately labeled choice is required to replace unreadable/future data. */
export function startFreshGuestLearning(
  storage: GuestStorage,
): GuestLearningRead {
  const current = readGuestLearning(storage);
  return current.status === "unavailable" ? current : write(storage, empty());
}
export function clearGuestLearning(storage: GuestStorage): GuestLearningRead {
  try {
    storage.removeItem(GUEST_LEARNING_KEY);
    return { status: "off", data: null };
  } catch {
    return { status: "unavailable", data: null };
  }
}

// Read the newest document for each operation so one tab does not routinely
// overwrite another tab's lesson/goal update with its stale React snapshot.
function update(
  storage: GuestStorage,
  change: (data: GuestLearning) => GuestLearning,
): GuestLearningRead {
  const current = readGuestLearning(storage);
  if (current.status !== "ready" || !current.data) return current;
  const next = change(current.data);
  return next === current.data ? current : write(storage, next);
}

/** Keep only the questions a learner chose an incorrect answer on. */
export function recordGuestBoardQuestionResult(
  storage: GuestStorage,
  id: string,
  correct: boolean,
): GuestLearningRead {
  if (!slug.safeParse(id).success) return readGuestLearning(storage);
  return update(storage, (data) => {
    if (correct && !data.boardReviewIds.includes(id)) return data;
    if (!correct && data.boardReviewIds[0] === id) return data;
    const remaining = data.boardReviewIds.filter(
      (questionId) => questionId !== id,
    );
    return {
      ...data,
      boardReviewIds: correct
        ? remaining
        : [id, ...remaining].slice(0, MAX_BOARD_REVIEW),
    };
  });
}
export function saveGuestLesson(
  storage: GuestStorage,
  lesson: GuestLesson,
): GuestLearningRead {
  const parsed = lessonSchema.safeParse(lesson);
  if (!parsed.success) return readGuestLearning(storage);
  return update(storage, (data) => {
    const old = data.lessons.find(
      (item) => item.course === lesson.course && item.slug === lesson.slug,
    );
    const entry = {
      ...parsed.data,
      completed: lesson.completed || Boolean(old?.completed),
    };
    return {
      ...data,
      lessons: [
        entry,
        ...data.lessons.filter(
          (item) => item.course !== entry.course || item.slug !== entry.slug,
        ),
      ].slice(0, 40),
    };
  });
}

/** An explicit completion action may enable browser saving, or retry a failed save. */
export function completeGuestLesson(
  storage: GuestStorage,
  lesson: Omit<GuestLesson, "completed">,
): GuestLearningRead {
  const parsed = lessonSchema.safeParse({ ...lesson, completed: true });
  if (!parsed.success) return readGuestLearning(storage);
  const current = readGuestLearning(storage);
  if (current.status === "off") {
    const enabled = enableGuestLearning(storage);
    if (enabled.status !== "ready") return enabled;
  } else if (current.status !== "ready") {
    return current;
  }
  return saveGuestLesson(storage, parsed.data);
}
export function saveGuestGoals(
  storage: GuestStorage,
  selected: string[],
): GuestLearningRead {
  const valid = z
    .array(z.enum(goals))
    .check(z.maxLength(4))
    .safeParse(selected);
  return valid.success
    ? update(storage, (data) => ({ ...data, goals: [...new Set(valid.data)] }))
    : readGuestLearning(storage);
}
export function saveGuestStructure(
  storage: GuestStorage,
  id: string,
  viewedAt: number,
): GuestLearningRead {
  if (!slug.safeParse(id).success || !timestamp.safeParse(viewedAt).success)
    return readGuestLearning(storage);
  return update(storage, (data) => ({
    ...data,
    recentStructures: [
      { id, viewedAt },
      ...data.recentStructures.filter((item) => item.id !== id),
    ].slice(0, 12),
  }));
}
export function readGuestAnatomy<T>(
  data: GuestLearning | null,
  validate: GuestCodec<T>,
): T | null {
  if (!data?.anatomyCheckpoint) return null;
  try {
    return validate(JSON.parse(data.anatomyCheckpoint));
  } catch {
    return null;
  }
}
export function saveGuestAnatomy<T>(
  storage: GuestStorage,
  value: unknown,
  validate: GuestCodec<T>,
  summary?: GuestPracticeSummary,
): GuestLearningRead {
  const valid = validate(value);
  if (!valid) return readGuestLearning(storage);
  let checkpoint: string;
  try {
    checkpoint = JSON.stringify(valid);
  } catch {
    return readGuestLearning(storage);
  }
  if (checkpoint.length > 48_000) return readGuestLearning(storage);
  const checkedSummary = summarySchema.safeParse(summary);
  return update(storage, (data) => ({
    ...data,
    anatomyCheckpoint: checkpoint,
    recentPractice: checkedSummary.success
      ? [
          checkedSummary.data,
          ...data.recentPractice.filter(
            (item) => item.sessionId !== checkedSummary.data.sessionId,
          ),
        ].slice(0, 5)
      : data.recentPractice,
  }));
}

/** Canonical internal paths are derived from IDs, never an arbitrary return URL. */
export function guestLessonHref(
  lesson: Pick<GuestLesson, "course" | "slug">,
): string | null {
  return slug.safeParse(lesson.course).success &&
    slug.safeParse(lesson.slug).success
    ? `/academy/${lesson.course}/${lesson.slug}`
    : null;
}

/** Restore only a topic that still contains this publicly readable lesson. */
export function guestLessonTopicPosition(
  lesson: Pick<GuestLesson, "course" | "slug" | "topic">,
  topics: readonly TopicContext[],
) {
  const href = guestLessonHref(lesson);
  if (!href || !lesson.topic) return null;
  const position = findTopicPosition(topics, lesson.topic, href);
  if (!position) return null;
  return { ...position, href: topicStepHref(position.topic.slug, href) };
}

export const guestLearningGoals = goals;
