import { describe, expect, it } from "vitest";
import {
  calculate,
  calculatorReducer,
  initialCalculatorState,
} from "@/lib/calculator-session";
import { calculators, getCalculator } from "@/content/tools";
import { lessonFeedback } from "@/lib/lesson-feedback";
import { findLesson } from "@/content/curriculum";
import { simulations } from "@/content/simulation-cases";
import { applySimulationAction, startSimulation } from "@/lib/simulation";
import { queryCatalog } from "@/lib/catalog";
import { searchDocuments, type SearchDocument } from "@/lib/search";

const pbw = getCalculator("predicted-body-weight")!;
describe("calculator sessions", () => {
  it("invalidates an old result on edit and recalculates the new inputs", () => {
    let state = calculatorReducer(initialCalculatorState, {
      type: "edit",
      name: "sex",
      value: "male",
    });
    state = calculatorReducer(state, {
      type: "edit",
      name: "heightCm",
      value: "180",
    });
    state = calculatorReducer(state, { type: "calculate", spec: pbw });
    expect(state.output).toMatchObject({ ok: true, value: 75.12, unit: "kg" });
    state = calculatorReducer(state, {
      type: "edit",
      name: "heightCm",
      value: "170",
    });
    expect(state).toMatchObject({
      values: { heightCm: "170", sex: "male" },
      output: null,
      edited: true,
    });
    state = calculatorReducer(state, { type: "calculate", spec: pbw });
    expect(state.output).toMatchObject({ ok: true, value: 66.02, unit: "kg" });
    state = calculatorReducer(state, {
      type: "edit",
      name: "sex",
      value: "female",
    });
    expect(state.output).toBeNull();
    expect(state.values.heightCm).toBe("170");
    state = calculatorReducer(state, { type: "calculate", spec: pbw });
    expect(state.output).toMatchObject({ ok: true, value: 61.52 });
    expect(calculatorReducer(state, { type: "reset" })).toEqual(
      initialCalculatorState,
    );
  });
  it.each(["", " ", "abc", "NaN", "Infinity", "100", "251"])(
    "rejects invalid height %j",
    (heightCm) => {
      expect(calculate(pbw, { heightCm, sex: "male" }).ok).toBe(false);
    },
  );
  it("invalidates every declared input across the entire library", () => {
    for (const spec of calculators)
      for (const input of spec.inputs) {
        const state = calculatorReducer(
          {
            values: { retained: "value" },
            output: {
              ok: true,
              value: 1,
              unit: "test",
              steps: [],
              reading: "",
            },
            edited: false,
          },
          { type: "edit", name: input.name, value: "changed" },
        );
        expect(state.output, `${spec.slug}/${input.name}`).toBeNull();
        expect(state.values.retained).toBe("value");
      }
  });
  it("rejects blank and nonnumeric fields even for equations accepting zero", () => {
    const spec = getCalculator("oxygen-content")!;
    for (const paO2 of ["", " ", "not-a-number"])
      expect(
        calculate(spec, { hemoglobin: "15", saturation: "1", paO2 }).ok,
      ).toBe(false);
    expect(
      calculate(spec, { hemoglobin: "15", saturation: "1", paO2: "0" }).ok,
    ).toBe(true);
  });
});

describe("answer-specific lesson feedback", () => {
  const check = findLesson("oxygen-content-and-delivery")!.checks[0];
  it("uses the selected distractor, correct reasoning and optional misconception", () => {
    expect(lessonFeedback(check, 0)).toMatchObject({
      correct: false,
      selected: "98",
      rationale: check.choiceRationales![0],
      reasoning: check.explanation,
      misconception: check.misconception,
    });
    expect(lessonFeedback(check, 2)?.rationale).toContain("9.8%");
    expect(lessonFeedback(check, 1)).toMatchObject({
      correct: true,
      rationale: check.choiceRationales![1],
      misconception: undefined,
    });
  });
  it.each([null, -1, 3, 0.5, NaN])(
    "withholds feedback for unanswered/invalid choice %s",
    (choice) => expect(lessonFeedback(check, choice)).toBeNull(),
  );
  it("preserves legacy explanation-only checks", () => {
    const legacy = {
      question: "Question",
      choices: ["A", "B"],
      answer: 1,
      explanation: "Existing reasoning",
    };
    expect(lessonFeedback(legacy, 0)).toMatchObject({
      correct: false,
      reasoning: "Existing reasoning",
      rationale: undefined,
    });
  });
});

describe("authored simulation lifecycle", () => {
  it.each(simulations)(
    "restarts $id with independent state and preserves coherent histories",
    (scenario) => {
      const initial = startSimulation(scenario);
      const wrong = scenario.steps[0].actions.find(
        (action) => !action.appropriate,
      )!;
      let state = applySimulationAction(scenario, initial, wrong.id);
      if ("error" in state) throw new Error(state.error);
      expect(state.step).toBe(0);
      expect(state.log[0]).toMatchObject({
        step: 0,
        actionId: wrong.id,
        label: wrong.label,
      });
      for (const step of scenario.steps) {
        state = applySimulationAction(
          scenario,
          state,
          step.actions.find((action) => action.appropriate)!.id,
        );
        if ("error" in state) throw new Error(state.error);
      }
      expect(state.completed).toBe(true);
      expect(state.log).toHaveLength(scenario.steps.length + 1);
      expect(applySimulationAction(scenario, state, wrong.id)).toHaveProperty(
        "error",
      );
      const restarted = startSimulation(scenario);
      expect(restarted).toEqual(initial);
      expect(restarted.vitals).not.toBe(scenario.initial);
      expect(restarted.log).toEqual([]);
    },
  );
  it("rejects unknown actions and mismatched or invalid progress without mutating it", () => {
    const scenario = simulations[0];
    const initial = startSimulation(scenario);
    const before = structuredClone(initial);
    expect(applySimulationAction(scenario, initial, "unknown")).toHaveProperty(
      "error",
    );
    for (const state of [
      { ...initial, scenarioId: "other" },
      { ...initial, step: -1 },
      { ...initial, step: 0.5 },
      { ...initial, step: 99 },
    ])
      expect(
        applySimulationAction(scenario, state, scenario.steps[0].actions[0].id),
      ).toHaveProperty("error");
    expect(initial).toEqual(before);
  });
});

describe("medical search relevance", () => {
  it.each(["ABG", "Arterial blood gases"])(
    "ranks the authored sequence ahead of incidental mentions for %s",
    (query) => {
      const hits = queryCatalog(query, Infinity);
      const incidental = hits.findIndex(
        (hit) => hit.title === "Professional obligations",
      );
      for (const href of [
        "/topics/blood-gases",
        "/simulations/abg-ward-round",
        "/calculators/acid-base",
      ]) {
        const index = hits.findIndex((hit) => hit.href === href);
        expect(index).toBeGreaterThanOrEqual(0);
        if (incidental >= 0) expect(index).toBeLessThan(incidental);
      }
    },
  );
  it.each([
    "PaCO₂",
    "HCO₃",
    "COPD",
    "PEEP",
    "Ventilator modes",
    "Oxygen content",
    "Spirometry",
    "Mainstem bronchus",
  ])("finds real resources for %s", (query) =>
    expect(queryCatalog(query).length).toBeGreaterThan(0),
  );
  it("ranks titles above explicit topics above prose, with word boundaries", () => {
    const base = { href: "/", type: "Lesson", access: "free" as const };
    const docs: SearchDocument[] = [
      { ...base, id: "body", title: "Professional obligations", text: "ABG" },
      {
        ...base,
        id: "topic",
        title: "Practice",
        text: "",
        keywords: ["arterial blood gas"],
      },
      { ...base, id: "title", title: "ABG", text: "" },
      { ...base, id: "substring", title: "XABGY", text: "" },
    ];
    expect(searchDocuments(docs, "ABG").map((hit) => hit.id)).toEqual([
      "title",
      "topic",
      "body",
    ]);
  });
});
