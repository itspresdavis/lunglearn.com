import { describe, expect, it } from "vitest";
import {
  GUEST_LEARNING_KEY,
  clearGuestLearning,
  completeGuestLesson,
  enableGuestLearning,
  guestLessonHref,
  readGuestAnatomy,
  readGuestLearning,
  recordGuestBoardQuestionResult,
  runGuestLearningAction,
  saveGuestAnatomy,
  saveGuestGoals,
  saveGuestLesson,
  saveGuestStructure,
  startFreshGuestLearning,
  type GuestStorage,
} from "@/lib/guest-learning";

function memory() {
  const values = new Map<string, string>();
  const writes: string[] = [];
  const port: GuestStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
      writes.push(key);
    },
    removeItem: (key) => {
      values.delete(key);
    },
  };
  return { port, values, writes };
}
const lesson = {
  course: "cardiopulmonary",
  slug: "airway-nose-to-alveolus",
  viewedAt: 100,
  completed: false,
};

describe("opt-in bounded browser learning", () => {
  it("does not create data or record visits before explicit opt-in", () => {
    const { port, writes } = memory();
    expect(readGuestLearning(port).status).toBe("off");
    saveGuestLesson(port, { ...lesson, topic: "airway-anatomy" });
    saveGuestStructure(port, "fma-7394", 10);
    saveGuestGoals(port, ["blood-gases"]);
    recordGuestBoardQuestionResult(port, "q2", false);
    expect(writes).toEqual([]);
  });
  it("reads older documents and keeps learning history when the last missed question is answered correctly", () => {
    const { port, values, writes } = memory();
    enableGuestLearning(port);
    saveGuestLesson(port, lesson);
    expect(JSON.parse(values.get(GUEST_LEARNING_KEY)!)).not.toHaveProperty(
      "boardReviewIds",
    );
    expect(readGuestLearning(port).data?.boardReviewIds).toEqual([]);
    const writeCount = writes.length;
    recordGuestBoardQuestionResult(port, "q2", true);
    expect(writes).toHaveLength(writeCount);

    recordGuestBoardQuestionResult(port, "q2", false);
    expect(readGuestLearning({ ...port }).data?.boardReviewIds).toEqual(["q2"]);
    recordGuestBoardQuestionResult(port, "q2", true);
    expect(readGuestLearning(port).data).toMatchObject({
      lessons: [lesson],
      boardReviewIds: [],
    });
    expect(JSON.parse(values.get(GUEST_LEARNING_KEY)!)).not.toHaveProperty(
      "boardReviewIds",
    );
  });
  it("caps, deduplicates and clears missed board questions without storing checked answers", () => {
    const { port, values, writes } = memory();
    enableGuestLearning(port);
    for (let index = 1; index <= 14; index++) {
      recordGuestBoardQuestionResult(port, `q${index}`, false);
    }
    const earlier = Array.from({ length: 12 }, (_, index) => `q${14 - index}`);
    expect(readGuestLearning(port).data?.boardReviewIds).toEqual(earlier);
    recordGuestBoardQuestionResult(port, "q7", false);
    const writeCount = writes.length;
    recordGuestBoardQuestionResult(port, "q7", false);
    recordGuestBoardQuestionResult(port, "../invalid", false);
    expect(writes).toHaveLength(writeCount);
    expect(JSON.parse(values.get(GUEST_LEARNING_KEY)!).boardReviewIds).toEqual([
      "q7",
      ...earlier.filter((id) => id !== "q7"),
    ]);
    expect(clearGuestLearning(port).status).toBe("off");
    expect(recordGuestBoardQuestionResult(port, "q7", false).status).toBe(
      "off",
    );
    expect(values.has(GUEST_LEARNING_KEY)).toBe(false);
  });
  it("restores lesson marks and current place across a fresh reader without cloud accounts", () => {
    const { port } = memory();
    enableGuestLearning(port);
    saveGuestLesson(port, { ...lesson, completed: true });
    saveGuestLesson(port, { ...lesson, viewedAt: 200, completed: false });
    const restored = readGuestLearning(port);
    expect(restored.data?.lessons).toEqual([
      { ...lesson, viewedAt: 200, completed: true },
    ]);
    expect(guestLessonHref(restored.data!.lessons[0])).toBe(
      "/academy/cardiopulmonary/airway-nose-to-alveolus",
    );
  });
  it("stores only the latest topic ID on a lesson, retaining the existing reading mark", () => {
    const { port, values } = memory();
    const sharedLesson = {
      course: "gases-and-ventilation",
      slug: "oxygen-content-and-delivery",
      viewedAt: 100,
    };
    saveGuestLesson(port, {
      ...sharedLesson,
      completed: false,
      topic: "oxygenation",
    });
    expect(values.has(GUEST_LEARNING_KEY)).toBe(false);
    completeGuestLesson(port, { ...sharedLesson, topic: "oxygenation" });
    saveGuestLesson(port, {
      ...sharedLesson,
      completed: false,
      topic: "cardiopulmonary-circulation",
      viewedAt: 200,
    });
    expect(readGuestLearning(port).data?.lessons).toEqual([
      {
        ...sharedLesson,
        completed: true,
        topic: "cardiopulmonary-circulation",
        viewedAt: 200,
      },
    ]);
    saveGuestLesson(port, {
      ...sharedLesson,
      completed: false,
      viewedAt: 300,
    });
    expect(readGuestLearning(port).data?.lessons).toEqual([
      { ...sharedLesson, completed: true, viewedAt: 300 },
    ]);
    expect(clearGuestLearning(port).status).toBe("off");
    expect(values.has(GUEST_LEARNING_KEY)).toBe(false);
  });
  it("bounds and deduplicates lesson and structure history", () => {
    const { port } = memory();
    enableGuestLearning(port);
    for (let i = 0; i < 60; i++) {
      saveGuestLesson(port, { ...lesson, slug: `lesson-${i}`, viewedAt: i });
      saveGuestStructure(port, `fma-${i}`, i);
    }
    expect(readGuestLearning(port).data?.lessons).toHaveLength(40);
    expect(readGuestLearning(port).data?.recentStructures).toHaveLength(12);
    saveGuestStructure(port, "fma-59", 999);
    expect(readGuestLearning(port).data?.recentStructures[0]).toEqual({
      id: "fma-59",
      viewedAt: 999,
    });
    expect(readGuestLearning(port).data?.recentStructures).toHaveLength(12);
  });
  it("rejects unsafe navigation, unknown goals and invalid timestamp values", () => {
    const { port } = memory();
    enableGuestLearning(port);
    saveGuestLesson(port, { ...lesson, course: "https://example.com" });
    saveGuestLesson(port, { ...lesson, slug: "../account" });
    saveGuestLesson(port, { ...lesson, viewedAt: NaN });
    saveGuestStructure(port, "javascript:alert(1)", 0);
    saveGuestGoals(port, ["patient-medical-history"]);
    expect(readGuestLearning(port).data?.lessons).toEqual([]);
    expect(readGuestLearning(port).data?.goals).toEqual([]);
    expect(
      guestLessonHref({ course: "//elsewhere", slug: "login" }),
    ).toBeNull();
  });
  it("deduplicates selected goals", () => {
    const { port } = memory();
    enableGuestLearning(port);
    saveGuestGoals(port, ["blood-gases", "blood-gases", "oxygenation"]);
    expect(readGuestLearning(port).data?.goals).toEqual([
      "blood-gases",
      "oxygenation",
    ]);
  });
  it("preserves a newer version until an explicit fresh-start choice", () => {
    const { port, values, writes } = memory();
    const future = JSON.stringify({ version: 99, enabled: true });
    values.set(GUEST_LEARNING_KEY, future);
    expect(readGuestLearning(port).status).toBe("incompatible");
    saveGuestLesson(port, lesson);
    recordGuestBoardQuestionResult(port, "q2", false);
    expect(values.get(GUEST_LEARNING_KEY)).toBe(future);
    expect(writes).toEqual([]);
    expect(enableGuestLearning(port).status).toBe("incompatible");
    expect(values.get(GUEST_LEARNING_KEY)).toBe(future);
    expect(startFreshGuestLearning(port).status).toBe("ready");
  });
  it("recovers corrupt, oversized and invalid-schema data through explicit reset", () => {
    const { port, values } = memory();
    for (const value of [
      "{",
      "x".repeat(65_000),
      JSON.stringify({ version: 1, enabled: true, patient: "not allowed" }),
    ]) {
      values.set(GUEST_LEARNING_KEY, value);
      expect(readGuestLearning(port).status).toBe("corrupt");
      expect(clearGuestLearning(port).status).toBe("off");
    }
  });
  it("keeps learning available when reading, writing or deleting storage fails", () => {
    const unavailable: GuestStorage = {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("quota");
      },
      removeItem() {
        throw new Error("blocked");
      },
    };
    expect(readGuestLearning(unavailable).status).toBe("unavailable");
    expect(enableGuestLearning(unavailable).status).toBe("unavailable");
    expect(clearGuestLearning(unavailable).status).toBe("unavailable");
    const { port } = memory();
    enableGuestLearning(port);
    expect(
      saveGuestLesson(
        {
          ...port,
          setItem() {
            throw new Error("quota");
          },
        },
        lesson,
      ).status,
    ).toBe("unavailable");
  });
  it("does not replace a failed save with the older readable progress, and verifies a retry", () => {
    const { port } = memory();
    enableGuestLearning(port);
    saveGuestLesson(port, lesson);
    const full: GuestStorage = {
      ...port,
      setItem() {
        throw new Error("quota");
      },
    };
    let notifications = 0;
    const notify = () => notifications++;
    const failed = runGuestLearningAction(
      full,
      (target) => saveGuestLesson(target, { ...lesson, completed: true }),
      notify,
    );
    expect(failed.status).toBe("unavailable");
    expect(notifications).toBe(0);
    expect(readGuestLearning(port).data?.lessons[0].completed).toBe(false);

    // A retry must not report success merely because the old data is readable.
    expect(
      runGuestLearningAction(full, enableGuestLearning, notify).status,
    ).toBe("unavailable");
    expect(notifications).toBe(0);
    expect(
      runGuestLearningAction(port, enableGuestLearning, notify).status,
    ).toBe("ready");
    expect(notifications).toBe(1);
    expect(readGuestLearning(port).data?.lessons[0].completed).toBe(false);
  });
  it("retries a lesson completion after a storage failure without losing prior progress", () => {
    const { port } = memory();
    enableGuestLearning(port);
    saveGuestLesson(port, lesson);
    let blocked = true;
    const unreliable: GuestStorage = {
      ...port,
      setItem(key, value) {
        if (blocked) throw new Error("quota");
        port.setItem(key, value);
      },
    };
    const completion = {
      course: lesson.course,
      slug: lesson.slug,
      viewedAt: 200,
    };
    expect(completeGuestLesson(unreliable, completion).status).toBe(
      "unavailable",
    );
    expect(readGuestLearning(port).data?.lessons[0].completed).toBe(false);
    blocked = false;
    expect(
      completeGuestLesson(unreliable, completion).data?.lessons[0],
    ).toEqual({
      ...completion,
      completed: true,
    });
  });
  it("only enables saving when the learner explicitly completes a lesson and preserves incompatible data", () => {
    const { port, values, writes } = memory();
    expect(readGuestLearning(port).status).toBe("off");
    expect(
      completeGuestLesson(port, { ...lesson, slug: "../invalid" }).status,
    ).toBe("off");
    expect(writes).toEqual([]);
    expect(completeGuestLesson(port, lesson).data?.lessons[0].completed).toBe(
      true,
    );
    const future = JSON.stringify({ version: 99, enabled: true });
    values.set(GUEST_LEARNING_KEY, future);
    expect(completeGuestLesson(port, lesson).status).toBe("incompatible");
    expect(values.get(GUEST_LEARNING_KEY)).toBe(future);
  });
  it("reads the latest shared document before a second tab updates a different field", () => {
    const { port } = memory();
    const tabB = { ...port };
    enableGuestLearning(port);
    readGuestLearning(tabB);
    saveGuestLesson(port, lesson);
    saveGuestGoals(tabB, ["airway-anatomy"]);
    const result = readGuestLearning(port).data!;
    expect(result.lessons).toEqual([lesson]);
    expect(result.goals).toEqual(["airway-anatomy"]);
    clearGuestLearning(tabB);
    saveGuestLesson(port, lesson);
    expect(readGuestLearning(port).status).toBe("off");
  });
  it("validates feature checkpoints before writing and restores only through its codec", () => {
    const { port, writes } = memory();
    const codec = (value: unknown) =>
      value &&
      typeof value === "object" &&
      "id" in value &&
      value.id === "safe-session"
        ? { id: "safe-session" }
        : null;
    enableGuestLearning(port);
    const before = writes.length;
    saveGuestAnatomy(port, { patientName: "not accepted" }, codec);
    expect(writes.length).toBe(before);
    saveGuestAnatomy(
      port,
      { id: "safe-session", extra: "removed by codec" },
      codec,
    );
    const data = readGuestLearning(port).data;
    expect(readGuestAnatomy(data, codec)).toEqual({ id: "safe-session" });
    expect(data?.anatomyCheckpoint).not.toContain("extra");
    expect(
      readGuestAnatomy({ ...data!, anatomyCheckpoint: "{" }, codec),
    ).toBeNull();
    expect(readGuestAnatomy(data, () => null)).toBeNull();
  });
  it("bounds recent completed sessions to five and rejects impossible counts", () => {
    const { port } = memory();
    enableGuestLearning(port);
    for (let i = 0; i < 8; i++)
      saveGuestAnatomy(port, {}, () => ({}), {
        sessionId: `session-${i}`,
        updatedAt: i,
        total: 5,
        correct: 3,
        missedIds: ["anatomy-a", "anatomy-b"],
      });
    expect(readGuestLearning(port).data?.recentPractice).toHaveLength(5);
    saveGuestAnatomy(port, {}, () => ({}), {
      sessionId: "impossible",
      updatedAt: 10,
      total: 5,
      correct: 10,
      missedIds: [],
    });
    expect(readGuestLearning(port).data?.recentPractice[0].sessionId).toBe(
      "session-7",
    );
  });
  it("clears only its own study data and keeps unrelated browser preferences intact", () => {
    const { port, values } = memory();
    values.set("theme", "dark");
    enableGuestLearning(port);
    saveGuestLesson(port, lesson);
    clearGuestLearning(port);
    expect(readGuestLearning(port).data).toBeNull();
    expect(values.get("theme")).toBe("dark");
  });
});
