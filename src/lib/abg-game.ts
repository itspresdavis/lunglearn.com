import type { QuickAbgCase } from "@/content/abg-quick";
import type { QuickAbgPhChoice, QuickAbgResponse } from "@/lib/abg-quick";

export const abgRounds = {
  patterns: { label: "Pattern round" },
  ph: { label: "pH warm-up" },
  compensation: { label: "Mixed patterns" },
} as const;

export type AbgRound = keyof typeof abgRounds;

export function abgPhFinding(pH: number): QuickAbgPhChoice {
  if (pH < 7.35) return "acidemia";
  if (pH > 7.45) return "alkalemia";
  return "in-range-ph";
}

export function abgRoundAnswer(sample: QuickAbgCase, mode: AbgRound) {
  return mode === "ph" ? abgPhFinding(sample.sample.pH) : sample.answer;
}

function shuffle(samples: readonly QuickAbgCase[]) {
  const shuffled = [...samples];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

export function abgRoundSamples(
  samples: readonly QuickAbgCase[],
  mode: AbgRound,
) {
  const shuffled = shuffle(samples);
  if (mode === "compensation") {
    return shuffled.filter(({ category }) => category !== "primary");
  }
  if (mode === "ph") {
    const findings = ["acidemia", "alkalemia", "in-range-ph"] as const;
    return shuffle(
      findings.flatMap((finding) =>
        shuffled
          .filter(({ sample }) => abgPhFinding(sample.pH) === finding)
          .slice(0, 2),
      ),
    );
  }
  return shuffled;
}

export function abgRoundScore(
  samples: readonly QuickAbgCase[],
  answers: readonly QuickAbgResponse[],
  mode: AbgRound,
) {
  let points = 0;
  let streak = 0;
  let bestStreak = 0;
  let correct = 0;
  let lastPoints = 0;
  const outcomes = answers.slice(0, samples.length).map((answer, index) => {
    const matches = abgRoundAnswer(samples[index], mode) === answer;
    if (matches) {
      streak += 1;
      correct += 1;
      bestStreak = Math.max(streak, bestStreak);
      lastPoints = 100 + Math.min(streak - 1, 4) * 25;
      points += lastPoints;
    } else {
      streak = 0;
      lastPoints = 0;
    }
    return matches;
  });
  return { points, streak, bestStreak, correct, lastPoints, outcomes };
}
