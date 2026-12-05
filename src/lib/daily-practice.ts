import { publicQuestions, questions, type Question } from "@/content/questions";

const respiratoryTopics = new Set([
  "Airway",
  "Blood gas",
  "Cardiopulmonary circulation",
  "Imaging concepts",
  "Mechanics",
  "Obstructive disease",
  "Oxygenation",
  "Ventilation",
]);

const millisecondsPerDay = 24 * 60 * 60 * 1000;

function eligibleDailyQuestions(items: readonly Question[]) {
  return publicQuestions(items).filter(
    (question) =>
      question.access === "free" && respiratoryTopics.has(question.topic),
  );
}

export function hasDailyPractice(items: readonly Question[] = questions) {
  return eligibleDailyQuestions(items).length > 0;
}

/** Rotate in authored order at midnight UTC, independent of local time and DST. */
export function dailyPracticeQuestion(
  now: Date,
  items: readonly Question[] = questions,
): Question | undefined {
  const utcDay = Math.floor(now.getTime() / millisecondsPerDay);
  if (!Number.isFinite(utcDay)) return undefined;

  const eligible = eligibleDailyQuestions(items);
  if (eligible.length === 0) return undefined;

  const index =
    ((utcDay % eligible.length) + eligible.length) % eligible.length;
  return eligible[index];
}
