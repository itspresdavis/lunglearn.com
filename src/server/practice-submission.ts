import { questions, type Question } from "@/content/questions";
import { isPubliclyReadable } from "@/lib/editorial";

export type PracticeAnswer = {
  questionId: string;
  questionVersion: number;
  selectedIndex: number | null;
};

/** Derive results from the current authored key, never from a browser's score. */
export function scorePractice(
  answers: PracticeAnswer[],
  library: Question[] = questions,
) {
  const items = [];
  for (const answer of answers) {
    const question = library.find((item) => item.id === answer.questionId);
    if (!question || !isPubliclyReadable(question.editorial.status))
      return {
        error:
          "A question is no longer available. Your answers remain on this page.",
        status: 409,
      };
    if (answer.questionVersion !== question.editorial.version)
      return {
        error:
          "A question changed since you opened this set. Your answers remain on this page; start a new set to save current results.",
        status: 409,
      };
    if (
      answer.selectedIndex !== null &&
      (!Number.isInteger(answer.selectedIndex) ||
        answer.selectedIndex < 0 ||
        answer.selectedIndex >= question.choices.length)
    )
      return {
        error: "An answer does not match the available choices.",
        status: 400,
      };
    items.push({
      ...answer,
      topic: question.topic,
      missed: answer.selectedIndex !== question.answer,
    });
  }
  return { items };
}
