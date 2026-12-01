import { questions, type Question } from "@/content/questions";
import { isPubliclyReadable } from "@/lib/editorial";

export type PracticeTopic = {
  slug: string;
  title: string;
  questions: Question[];
  suggestedMinutes: number;
};

/** Existing teaching questions only; credential-information quizzes stay separate. */
export function practiceTopics(
  items: readonly Question[] = questions,
): PracticeTopic[] {
  const groups = new Map<string, Question[]>();
  for (const question of items) {
    if (
      question.topic === "Credential" ||
      !isPubliclyReadable(question.editorial.status)
    )
      continue;
    const group = groups.get(question.topic) ?? [];
    group.push(question);
    groups.set(question.topic, group);
  }
  return [...groups].map(([title, questions]) => ({
    slug: title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
    title,
    questions,
    // The existing short forms use 90 seconds per item. This timer is optional.
    suggestedMinutes: Math.max(2, Math.ceil(questions.length * 1.5)),
  }));
}

export function getPracticeTopic(slug: string): PracticeTopic | undefined {
  return practiceTopics().find((topic) => topic.slug === slug);
}
