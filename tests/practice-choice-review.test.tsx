import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  ExamRunner,
  PracticeChoiceReview,
  QuestionPractice,
} from "@/components/practice/exam-runner";
import { questions } from "@/content/questions";

const question = questions.find((item) => item.id === "q1")!;

describe("practice choice review", () => {
  it("pairs each incorrect choice with its own explanation, including the selected one", () => {
    const html = renderToStaticMarkup(
      <PracticeChoiceReview item={question} selected={2} />,
    );
    expect(html).toContain("Why the other choices do not fit");
    expect(html).toContain(
      "Pleural pressure becomes positive and pushes air in. (your answer)",
    );
    expect(html).toContain(
      "Pleural pressure becomes more negative in ordinary inspiration, not positive.",
    );
    expect(html).toContain("A rise in alveolar pressure would push air out.");
    expect(html).toContain("atmospheric pressure remains steady");
    expect(html).not.toContain(question.choices[question.answer]);
  });

  it("does not invent missing explanations or falsely label an unanswered item", () => {
    const html = renderToStaticMarkup(
      <PracticeChoiceReview
        item={{ ...question, whyWrong: [] }}
        selected={undefined}
      />,
    );
    expect(html).toContain("A specific explanation is not yet available.");
    expect(html).not.toContain("(your answer)");
  });

  it("uses choice-aligned rationales when the question includes one for the key", () => {
    const html = renderToStaticMarkup(
      <PracticeChoiceReview
        item={{
          ...question,
          whyWrong: [
            "First rationale",
            "Key rationale",
            "Third rationale",
            "Fourth rationale",
          ],
        }}
        selected={3}
      />,
    );
    expect(html).toContain("First rationale");
    expect(html).toContain("Third rationale");
    expect(html).toContain("Fourth rationale");
    expect(html).not.toContain("Key rationale");
  });

  it("does not reveal the explanation in an unfinished session", () => {
    const html = renderToStaticMarkup(
      <ExamRunner
        title="Practice"
        minutes={5}
        items={[question]}
        note="Try a question"
      />,
    );
    expect(html).not.toContain("Why the other choices do not fit");
    expect(html).not.toContain(question.explanation);
    expect(html).not.toContain(question.whyWrong[0]);
  });

  it("offers one-question feedback without requiring optional setup or revealing the answer", () => {
    const html = renderToStaticMarkup(<QuestionPractice item={question} />);
    expect(html).toMatch(/disabled="">Check answer<\/button>/);
    expect(html).toContain("Untimed practice");
    expect(html).toMatch(
      /<details class="practice-one-options"><summary>Timer and review options<\/summary>/,
    );
    expect(html).not.toContain(question.explanation);
    expect(html).not.toContain("Finish &amp; review now");
  });
});
