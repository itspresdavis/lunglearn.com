export type LessonCheckItem = {
  question: string;
  choices: string[];
  answer: number;
  explanation: string;
  objective?: string;
  difficulty?: "beginner" | "intermediate" | "advanced";
  choiceRationales?: string[];
  correctExplanation?: string;
  misconception?: string;
  related?: { href: string; label: string };
  reference?: { href: string; label: string };
  version?: number;
};

export function lessonFeedback(check: LessonCheckItem, choice: number | null) {
  if (
    choice === null ||
    !Number.isInteger(choice) ||
    choice < 0 ||
    choice >= check.choices.length
  )
    return null;
  const correct = choice === check.answer;
  return {
    correct,
    selected: check.choices[choice],
    rationale: check.choiceRationales?.[choice],
    reasoning: check.correctExplanation ?? check.explanation,
    misconception: correct ? undefined : check.misconception,
  };
}
