import { describe, expect, it } from "vitest";
import { questions } from "@/content/questions";
import { scorePractice } from "@/server/practice-submission";
import { schemas } from "@/server/request-schemas";

const question = questions[0];
const answer = {
  questionId: question.id,
  questionVersion: question.editorial.version,
  selectedIndex: question.answer,
};
const attemptId = "94e519ad-187c-4c63-9a04-80c7ed1202b7";

describe("versioned practice submissions", () => {
  it("scores correct, incorrect and unanswered choices against the authored key", () => {
    expect(scorePractice([answer])).toMatchObject({
      items: [{ missed: false, questionVersion: 1 }],
    });
    expect(
      scorePractice([
        {
          ...answer,
          selectedIndex: (question.answer + 1) % question.choices.length,
        },
      ]),
    ).toMatchObject({ items: [{ missed: true }] });
    expect(scorePractice([{ ...answer, selectedIndex: null }])).toMatchObject({
      items: [{ missed: true, selectedIndex: null }],
    });
  });
  it("rejects stale or removed questions without silently saving a partial set", () => {
    expect(
      scorePractice([answer, { ...answer, questionId: "retired-item" }]),
    ).toMatchObject({ status: 409 });
    expect(scorePractice([{ ...answer, questionVersion: 2 }])).toMatchObject({
      status: 409,
    });
  });
  it.each(["draft", "archived"] as const)(
    "does not record an attempt containing a %s question",
    (status) => {
      const withdrawn = {
        ...question,
        editorial: { ...question.editorial, status },
      };
      expect(scorePractice([answer], [withdrawn])).toMatchObject({
        status: 409,
      });
    },
  );
  it("rejects choices outside the actual question", () => {
    for (const selectedIndex of [-1, 0.5, question.choices.length]) {
      expect(scorePractice([{ ...answer, selectedIndex }])).toMatchObject({
        status: 400,
      });
    }
  });
  it("requires an attempt ID, unique items and explicit answer versions", () => {
    const body = { action: "practice", attemptId, items: [answer] };
    expect(schemas.study.safeParse(body).success).toBe(true);
    for (const invalid of [
      { ...body, attemptId: "" },
      { ...body, items: [answer, answer] },
      { ...body, items: [{ questionId: question.id, missed: false }] },
    ])
      expect(schemas.study.safeParse(invalid).success).toBe(false);
  });
  it("ignores browser-supplied scoring claims", () => {
    const parsed = schemas.study.parse({
      action: "practice",
      attemptId,
      items: [{ ...answer, selectedIndex: null, missed: false }],
    });
    if (parsed.action !== "practice") throw new Error("Wrong action");
    expect(scorePractice(parsed.items)).toMatchObject({
      items: [{ missed: true }],
    });
  });
});
