import { describe, expect, it } from "vitest";
import { createPracticeTimer } from "@/lib/practice-timer";
import { questionChoiceFeedback } from "@/lib/question-feedback";
import { questions } from "@/content/questions";

describe("deadline-based practice timing", () => {
  it("deducts elapsed time rather than the number of callbacks", () => {
    const timer = createPracticeTimer(120);
    timer.resume(10_000);
    expect(timer.read(11_000).remainingSeconds).toBe(119);
    // No callbacks arrive for 75 seconds while the tab is backgrounded.
    expect(timer.read(86_000).remainingSeconds).toBe(44);
  });

  it("expires on the deadline after browser sleep and reports expiration once", () => {
    const timer = createPracticeTimer(60);
    timer.resume(1_000);
    expect(timer.read(61_000)).toEqual({
      remainingSeconds: 0,
      expired: true,
      justExpired: true,
    });
    for (const now of [61_000, 61_010, 600_000]) {
      expect(timer.read(now)).toEqual({
        remainingSeconds: 0,
        expired: true,
        justExpired: false,
      });
    }
    expect(timer.resume(700_000).remainingSeconds).toBe(0);
  });

  it("does not end a session before the exact deadline", () => {
    const timer = createPracticeTimer(1);
    timer.resume(0);
    expect(timer.read(999)).toEqual({
      remainingSeconds: 1,
      expired: false,
      justExpired: false,
    });
    expect(timer.read(1_000).expired).toBe(true);
  });

  it("preserves fractional elapsed time across explicit pauses", () => {
    const timer = createPracticeTimer(60);
    timer.resume(0);
    expect(timer.pause(1_100).remainingSeconds).toBe(59);
    expect(timer.read(120_000).remainingSeconds).toBe(59);
    timer.resume(120_000);
    expect(timer.read(178_899).remainingSeconds).toBe(1);
    expect(timer.read(178_900).expired).toBe(true);
  });

  it("cannot reset its deadline by receiving duplicate resume events", () => {
    const timer = createPracticeTimer(10);
    timer.resume(0);
    timer.resume(5_000);
    expect(timer.read(10_000).expired).toBe(true);
  });

  it("recognizes expiration even when pausing after a throttled deadline", () => {
    const timer = createPracticeTimer(10);
    timer.resume(0);
    expect(timer.pause(30_000).justExpired).toBe(true);
    expect(timer.resume(40_000).expired).toBe(true);
  });

  it("never replenishes time following a backward clock adjustment", () => {
    const timer = createPracticeTimer(60);
    timer.resume(100_000);
    expect(timer.read(110_000).remainingSeconds).toBe(50);
    expect(timer.read(105_000).remainingSeconds).toBe(50);
    expect(timer.read(160_000).remainingSeconds).toBe(0);
  });

  it("keeps independent sessions independent", () => {
    const first = createPracticeTimer(10);
    const second = createPracticeTimer(10);
    first.resume(0);
    second.resume(5_000);
    expect(first.read(10_000).expired).toBe(true);
    expect(second.read(10_000).remainingSeconds).toBe(5);
  });

  it.each([-1, NaN, Infinity])("rejects invalid duration %s", (duration) => {
    expect(() => createPracticeTimer(duration)).toThrow(RangeError);
  });

  it("rejects an invalid clock value without altering the deadline", () => {
    const timer = createPracticeTimer(10);
    timer.resume(0);
    expect(() => timer.read(NaN)).toThrow(RangeError);
    expect(timer.read(10_000).expired).toBe(true);
  });
});

describe("practice distractor feedback", () => {
  it("maps all existing compact rationales to the corresponding incorrect choice", () => {
    for (const question of questions) {
      expect(question.whyWrong).toHaveLength(question.choices.length - 1);
      const distractors = question.choices
        .map((_, index) => index)
        .filter((index) => index !== question.answer);
      for (const [rationaleIndex, choice] of distractors.entries())
        expect(questionChoiceFeedback(question, choice)).toBe(
          question.whyWrong[rationaleIndex],
        );
    }
  });

  it("matches the pleural-pressure distractor rather than the atmosphere rationale", () => {
    expect(questionChoiceFeedback(questions[0], 2)).toBe(
      "Pleural pressure becomes more negative in ordinary inspiration, not positive.",
    );
    expect(questionChoiceFeedback(questions[0], 3)).toBe(
      "In this example atmospheric pressure remains steady. Alveolar pressure falls below it.",
    );
  });

  it("also supports a future full choice-aligned rationale array", () => {
    const full = {
      ...questions[0],
      whyWrong: ["Choice A", "Correct reasoning", "Choice C", "Choice D"],
    };
    expect(questionChoiceFeedback(full, 2)).toBe("Choice C");
    expect(questionChoiceFeedback(full, full.answer)).toBeNull();
  });

  it.each([-1, 1, 4, 0.5, NaN])(
    "does not show incorrect feedback for invalid or correct choice %s",
    (choice) => expect(questionChoiceFeedback(questions[0], choice)).toBeNull(),
  );
});
