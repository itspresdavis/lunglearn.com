import { describe, expect, it } from "vitest";
import { questions } from "@/content/questions";
import { practiceRetrySelection } from "@/lib/practice-retry";

describe("practice retry selection", () => {
  it("keeps incorrect and unanswered questions in their original order", () => {
    const [first, second, third, fourth] = questions;
    const result = practiceRetrySelection([first, second, third, fourth], {
      [first.id]: (first.answer + 1) % first.choices.length,
      [third.id]: third.answer,
      [fourth.id]: (fourth.answer + 1) % fourth.choices.length,
    });
    expect(result.incorrect.map((q) => q.id)).toEqual([first.id, fourth.id]);
    expect(result.unanswered.map((q) => q.id)).toEqual([second.id]);
    expect(result.retry.map((q) => q.id)).toEqual([
      first.id,
      second.id,
      fourth.id,
    ]);
  });

  it("returns no retry when every answer matches", () => {
    const items = questions.slice(0, 3);
    const answers = Object.fromEntries(items.map((q) => [q.id, q.answer]));
    expect(practiceRetrySelection(items, answers)).toEqual({
      incorrect: [],
      unanswered: [],
      retry: [],
    });
  });

  it("handles an unanswered attempt and ignores answers outside the set", () => {
    const items = questions.slice(0, 2);
    const answers = { unrelated: 0 };
    const result = practiceRetrySelection(items, answers);
    expect(result.unanswered).toEqual(items);
    expect(result.incorrect).toEqual([]);
    expect(result.retry).toEqual(items);
    expect(answers).toEqual({ unrelated: 0 });
  });

  it("treats choice zero as an answer and does not change the completed set", () => {
    const item = questions.find((q) => q.answer !== 0)!;
    const items = [item];
    const answers = { [item.id]: 0 };
    expect(practiceRetrySelection(items, answers).incorrect).toEqual(items);
    expect(items).toEqual([item]);
    expect(answers).toEqual({ [item.id]: 0 });
  });
});
