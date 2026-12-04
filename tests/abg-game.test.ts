import { describe, expect, it } from "vitest";
import { quickAbgCases } from "@/content/abg-quick";
import {
  abgPhFinding,
  abgRoundAnswer,
  abgRoundSamples,
  abgRoundScore,
} from "@/lib/abg-game";
import type { QuickAbgResponse } from "@/lib/abg-quick";

describe("ABG practice rounds", () => {
  it("keeps the pH interval endpoints in range", () => {
    expect([7.34, 7.35, 7.45, 7.46].map(abgPhFinding)).toEqual([
      "acidemia",
      "in-range-ph",
      "in-range-ph",
      "alkalemia",
    ]);
  });

  it("uses distinct sets for the pattern, pH and mixed rounds", () => {
    const patterns = abgRoundSamples(quickAbgCases, "patterns");
    const mixed = abgRoundSamples(quickAbgCases, "compensation");
    const ph = abgRoundSamples(quickAbgCases, "ph");
    expect(patterns).toHaveLength(8);
    expect(mixed).toHaveLength(5);
    expect(mixed.every(({ category }) => category !== "primary")).toBe(true);
    expect(ph).toHaveLength(6);
    expect(new Set(ph.map(({ sample }) => abgPhFinding(sample.pH))).size).toBe(
      3,
    );
    for (const round of [patterns, mixed, ph]) {
      expect(new Set(round.map(({ id }) => id)).size).toBe(round.length);
    }
  });

  it("caps the streak bonus and resets it after a miss", () => {
    const answers: QuickAbgResponse[] = quickAbgCases.map(
      ({ answer }) => answer,
    );
    expect(abgRoundScore(quickAbgCases, answers, "patterns")).toMatchObject({
      points: 1350,
      streak: 8,
      bestStreak: 8,
      correct: 8,
      lastPoints: 200,
    });

    answers[3] = answers[3] === "acidemia" ? "alkalemia" : "acidemia";
    expect(
      abgRoundScore(quickAbgCases.slice(0, 5), answers, "patterns"),
    ).toEqual({
      points: 475,
      streak: 1,
      bestStreak: 3,
      correct: 4,
      lastPoints: 100,
      outcomes: [true, true, true, false, true],
    });
  });

  it("scores pH separately and can replay the precise missed subset", () => {
    const ph = abgRoundSamples(quickAbgCases, "ph");
    const answers = ph.map((sample) => abgRoundAnswer(sample, "ph"));
    const misses = [ph[1], ph[3]];
    expect(abgRoundScore(ph, answers, "ph").correct).toBe(ph.length);
    expect(abgRoundSamples(misses, "ph")).toEqual(
      expect.arrayContaining(misses),
    );
    expect(abgRoundSamples(misses, "ph")).toHaveLength(misses.length);
  });
});
