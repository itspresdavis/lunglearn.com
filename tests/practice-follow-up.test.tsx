import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import DailyPracticePage from "@/app/practice/daily/page";
import * as runner from "@/components/practice/exam-runner";
import {
  getPublicQuestion,
  questions,
  type Question,
} from "@/content/questions";
import * as daily from "@/lib/daily-practice";
import { practiceFollowUp } from "@/lib/practice-follow-up";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("practice follow-up questions", () => {
  it.each([
    ["q1", "q18", "Try another airflow question"],
    ["q4", "q19", "Try a static compliance calculation"],
    ["q9", "q20", "Try an inspiratory resistance calculation"],
  ])(
    "offers %s a distinct live question, %s, without looping",
    (from, to, label) => {
      expect(getPublicQuestion(from)?.access).toBe("free");
      expect(getPublicQuestion(to)?.access).toBe("free");
      expect(practiceFollowUp(from)).toEqual({
        href: `/board-prep/questions/${to}`,
        label,
      });
      expect(practiceFollowUp(to)).toBeUndefined();
    },
  );

  it.each(["q4", "q19"])(
    "requires %s to stay free and publicly readable",
    (id) => {
      const substitute = (change: (item: Question) => Question) =>
        questions.map((item) => (item.id === id ? change(item) : item));

      expect(
        practiceFollowUp(
          "q4",
          questions.filter((item) => item.id !== id),
        ),
      ).toBeUndefined();
      expect(
        practiceFollowUp(
          "q4",
          substitute((item) => ({ ...item, access: "premium" })),
        ),
      ).toBeUndefined();
      for (const status of ["archived", "draft"] as const) {
        expect(
          practiceFollowUp(
            "q4",
            substitute((item) => ({
              ...item,
              editorial: { ...item.editorial, status },
            })),
          ),
        ).toBeUndefined();
      }
    },
  );

  it("has no generic fallback for an unmatched question", () => {
    expect(practiceFollowUp("q7")).toBeUndefined();
    expect(practiceFollowUp("q2")).toBeUndefined();
    expect(practiceFollowUp("missing")).toBeUndefined();
  });

  it("keeps the follow-up out of the unfinished question", () => {
    const followUp = practiceFollowUp("q4")!;
    const html = renderToStaticMarkup(
      <runner.QuestionPractice
        item={getPublicQuestion("q4")!}
        followUp={followUp}
      />,
    );
    expect(html).not.toContain(followUp.href);
    expect(html).not.toContain(followUp.label);
  });

  it("passes the follow-up for the question rendered by Daily practice", () => {
    const renderPractice = vi.spyOn(runner, "QuestionPractice");
    vi.spyOn(daily, "dailyPracticeQuestion").mockReturnValue(
      getPublicQuestion("q4"),
    );

    renderToStaticMarkup(<DailyPracticePage />);
    expect(renderPractice.mock.calls[0]?.[0]).toMatchObject({
      item: { id: "q4" },
      followUp: { href: "/board-prep/questions/q19" },
    });
  });
});
