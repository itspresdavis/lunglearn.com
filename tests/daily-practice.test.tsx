import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import DailyPracticePage, { metadata } from "@/app/practice/daily/page";
import { questions, type Question } from "@/content/questions";
import { dailyPracticeQuestion, hasDailyPractice } from "@/lib/daily-practice";

const rotation = questions.slice(0, 3);

afterEach(() => {
  vi.useRealTimers();
});

describe("daily practice", () => {
  it("rotates at midnight UTC and wraps in authored order", () => {
    const days = [
      "1970-01-01T00:00:00.000Z",
      "1970-01-02T00:00:00.000Z",
      "1970-01-03T23:59:59.999Z",
      "1970-01-04T00:00:00.000Z",
      "1969-12-31T23:59:59.999Z",
    ];

    expect(
      days.map((day) => dailyPracticeQuestion(new Date(day), rotation)),
    ).toEqual([
      rotation[0],
      rotation[1],
      rotation[2],
      rotation[0],
      rotation[2],
    ]);
  });

  it("uses one UTC date across local date differences and spring daylight saving", () => {
    const sameUtcDay = [
      "2026-03-08T00:00:00Z",
      "2026-03-07T19:00:00-05:00",
      "2026-03-08T01:59:59-05:00",
      "2026-03-08T03:00:00-04:00",
      "2026-03-09T08:59:59+09:00",
    ];
    const selected = dailyPracticeQuestion(new Date(sameUtcDay[0]), rotation);

    expect(selected).toBeDefined();
    for (const timestamp of sameUtcDay) {
      expect(dailyPracticeQuestion(new Date(timestamp), rotation)).toBe(
        selected,
      );
    }
    expect(
      dailyPracticeQuestion(new Date("2026-03-09T00:00:00Z"), rotation),
    ).not.toBe(selected);
  });

  it("skips archived, withdrawn, premium, credentialing and other off-topic questions", () => {
    const eligible = rotation[0];
    const excluded: Question[] = [
      {
        ...eligible,
        id: "archived",
        editorial: { ...eligible.editorial, status: "archived" },
      },
      {
        ...eligible,
        id: "withdrawn",
        editorial: { ...eligible.editorial, status: "draft" },
      },
      { ...eligible, id: "premium", access: "premium" },
      { ...eligible, id: "credential", topic: "Credential" },
      { ...eligible, id: "admin", topic: "Administration" },
    ];
    const now = new Date("2026-12-05T12:00:00Z");

    expect(dailyPracticeQuestion(now, [...excluded, eligible])).toBe(eligible);
    expect(dailyPracticeQuestion(now, excluded)).toBeUndefined();
    expect(dailyPracticeQuestion(now, [])).toBeUndefined();
    expect(dailyPracticeQuestion(new Date(NaN), rotation)).toBeUndefined();
    expect(hasDailyPractice()).toBe(true);
    expect(hasDailyPractice([...excluded, eligible])).toBe(true);
    expect(hasDailyPractice(excluded)).toBe(false);
    expect(hasDailyPractice([])).toBe(false);
  });

  it("shows the chosen draft question as an untimed attempt with a path to the library", () => {
    const now = new Date("2026-12-05T12:00:00Z");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(now);
    const item = dailyPracticeQuestion(now)!;
    const html = renderToStaticMarkup(<DailyPracticePage />);

    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(html).toContain("<h1>Daily practice</h1>");
    expect(html).toContain("Choose an answer, then check the reasoning.");
    expect(html).toContain("Clinical review required");
    expect(html).toContain(item.stem);
    expect(html).toContain("Untimed practice");
    expect(html).toMatch(/disabled="">Check answer<\/button>/);
    expect(html.split("<noscript>")[0]).not.toContain(item.explanation);
    expect(html).toContain('href="/board-prep">Browse the question library');
  });

  it("offers the same question, answer and references in a closed native reveal without JavaScript", () => {
    const now = new Date("2026-12-05T12:00:00Z");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(now);
    const item = dailyPracticeQuestion(now)!;
    const html = renderToStaticMarkup(<DailyPracticePage />);
    const fallback = html.match(/<noscript>(.*?)<\/noscript>/s)?.[1];

    expect(fallback).toContain(item.stem);
    for (const choice of item.choices) {
      expect(fallback).toContain(`<li>${choice}</li>`);
    }
    expect(fallback).toMatch(
      /<details[^>]*><summary>Reveal answer and reasoning<\/summary>/,
    );
    expect(fallback).not.toMatch(/<details[^>]*\bopen\b/);
    expect(fallback).toContain(
      `<h3>Correct answer</h3><p>${item.choices[item.answer]}</p>`,
    );
    expect(fallback).toContain(item.explanation);
    expect(fallback).not.toContain("<input");
    for (const reference of item.references) {
      expect(fallback).toContain(`href="${reference.url}"`);
    }
  });
});
