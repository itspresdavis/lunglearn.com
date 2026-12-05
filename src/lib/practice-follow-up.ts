import { publicQuestions, questions, type Question } from "@/content/questions";

export type PracticeFollowUp = {
  href: `/board-prep/questions/${string}`;
  label: string;
};

/** Move from a concept question to an existing question that applies it. */
const followUps = [
  { from: "q1", to: "q18", label: "Try another airflow question" },
  { from: "q4", to: "q19", label: "Try a static compliance calculation" },
  { from: "q9", to: "q20", label: "Try an inspiratory resistance calculation" },
];

export function practiceFollowUp(
  id: string,
  items: readonly Question[] = questions,
): PracticeFollowUp | undefined {
  const followUp = followUps.find(({ from }) => from === id);
  if (!followUp) return undefined;

  const eligible = publicQuestions(items).filter(
    ({ access }) => access === "free",
  );
  if (
    ![followUp.from, followUp.to].every((id) =>
      eligible.some((item) => item.id === id),
    )
  ) {
    return undefined;
  }

  return {
    href: `/board-prep/questions/${followUp.to}`,
    label: followUp.label,
  };
}
