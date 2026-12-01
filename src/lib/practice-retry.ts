import type { Question } from "@/content/questions";

/** Select questions for a new attempt without changing the completed attempt. */
export function practiceRetrySelection(
  questions: readonly Question[],
  answers: Readonly<Record<string, number>>,
) {
  const incorrect: Question[] = [];
  const unanswered: Question[] = [];
  const retry: Question[] = [];
  for (const question of questions) {
    const answer = answers[question.id];
    if (answer === undefined) {
      unanswered.push(question);
      retry.push(question);
    } else if (answer !== question.answer) {
      incorrect.push(question);
      retry.push(question);
    }
  }
  return { incorrect, unanswered, retry };
}
