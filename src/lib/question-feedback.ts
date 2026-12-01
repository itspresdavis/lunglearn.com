import type { Question } from "@/content/questions";

/** Legacy questions store distractor rationales in choice order, omitting the key. */
export function questionChoiceFeedback(question: Question, choice: number) {
  if (
    !Number.isInteger(choice) ||
    choice < 0 ||
    choice >= question.choices.length ||
    choice === question.answer
  )
    return null;
  const index =
    question.whyWrong.length === question.choices.length
      ? choice
      : choice < question.answer
        ? choice
        : choice - 1;
  return question.whyWrong[index] ?? null;
}
