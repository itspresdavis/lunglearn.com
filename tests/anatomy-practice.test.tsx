import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AnatomyPractice } from "@/components/anatomy-practice";
import {
  anatomyPracticeActivity,
  anatomyPracticeQuestions,
} from "@/content/anatomy-practice";
import manifest from "@/content/generated/anatomy-meshes.json";
import { getAnatomy } from "@/content/anatomy";
import { revealStructure } from "@/lib/atlas-exploration";
import { isIndexable, publishBlockers } from "@/lib/editorial";
import { publicationRecords } from "@/lib/publication-records";
import {
  advanceAnatomyPractice,
  anatomyPracticePresentation,
  anatomyPracticePrompt,
  anatomyPracticeQuestion,
  generateAnatomyPractice,
  missedAnatomyQuestions,
  startAnatomyPractice,
  type AnatomyPracticeAction,
  type AnatomyPracticeMethod,
  type AnatomyPracticeSession,
} from "@/lib/anatomy-practice";

function start(
  ids: string[],
  method: AnatomyPracticeMethod = "model",
  revision = 0,
) {
  const session = startAnatomyPractice(ids, method, revision);
  if (!session) throw new Error("Invalid test session");
  return session;
}

function answer(session: AnatomyPracticeSession, correct = true) {
  const item = anatomyPracticeQuestion(session.questionIds[session.position])!;
  const prompt = anatomyPracticePrompt(item, session.method);
  let state = session;
  if (item.kind === "locate" && session.method === "model") {
    state = advanceAnatomyPractice(state, {
      type: "pick-mesh",
      mesh: correct ? item.targetMesh : "FMA13295",
      revision: state.minimumSelectionRevision + 1,
    });
  } else {
    state = advanceAnatomyPractice(state, {
      type: "choose",
      choice: correct
        ? prompt.answer
        : prompt.choices.find((choice) => choice.id !== prompt.answer)!.id,
    });
  }
  return advanceAnatomyPractice(state, { type: "submit" });
}

describe("anatomy teaching inventory and model scope", () => {
  it("uses unique stable question IDs, explicit versions and genuine modeled targets", () => {
    expect(anatomyPracticeQuestions).toHaveLength(15);
    expect(new Set(anatomyPracticeQuestions.map((item) => item.id)).size).toBe(
      15,
    );
    for (const item of anatomyPracticeQuestions) {
      const mesh = manifest.meshes.find(
        (candidate) => candidate.mesh === item.targetMesh,
      );
      expect(mesh, item.id).toBeDefined();
      expect(item.version).toBe(1);
      expect(item.editorial.version).toBe(item.version);
      expect(getAnatomy(mesh!.id)?.mesh).toBe(item.targetMesh);
      expect(getAnatomy(item.related[0].href.split("/").pop()!)).toBeDefined();
    }
  });
  it("provides valid answer keys and individual rationales for model and text choices", () => {
    for (const item of anatomyPracticeQuestions) {
      for (const method of ["model", "text"] as const) {
        const prompt = anatomyPracticePrompt(item, method);
        if (item.kind === "locate" && method === "model") continue;
        expect(new Set(prompt.choices.map((choice) => choice.id)).size).toBe(
          prompt.choices.length,
        );
        expect(prompt.choices.length).toBeGreaterThanOrEqual(3);
        expect(
          prompt.choices.filter((choice) => choice.id === prompt.answer),
        ).toHaveLength(1);
        for (const choice of prompt.choices)
          expect(choice.rationale.length).toBeGreaterThan(35);
      }
    }
  });
  it("offers concept-based alternatives rather than a name-matching dropdown", () => {
    for (const item of anatomyPracticeQuestions.filter((question) =>
      ["visual", "locate"].includes(question.kind),
    )) {
      expect(item.alternative, item.id).toBeDefined();
      expect(item.alternative!.prompt).not.toBe(item.prompt);
      const structureNames = new Set(
        manifest.meshes.map((mesh) => mesh.name.toLowerCase()),
      );
      expect(
        item.alternative!.choices.every(
          (choice) => !structureNames.has(choice.label.toLowerCase()),
        ),
      ).toBe(true);
    }
  });
  it("keeps every new item unapproved and ineligible for indexing", () => {
    for (const item of anatomyPracticeQuestions) {
      expect(item.editorial.status).toBe("clinical_review_required");
      expect(item.editorial.reviewer).toBeNull();
      expect(isIndexable(item)).toBe(false);
      expect(publishBlockers(item).length).toBeGreaterThan(0);
      expect(
        item.references.every((reference) =>
          reference.url.startsWith("https://openstax.org/"),
        ),
      ).toBe(true);
    }
    const entry = publicationRecords().find(
      (record) => record.href === "/atlas?mode=practice",
    );
    expect(entry?.item).toBe(anatomyPracticeActivity);
    expect(isIndexable(entry!.item)).toBe(false);
  });
  it("makes every target reachable even after all its layers were disabled and the target hidden", () => {
    for (const question of anatomyPracticeQuestions) {
      const mesh = manifest.meshes.find(
        (item) => item.mesh === question.targetMesh,
      )!;
      const revealed = revealStructure(
        question.targetMesh,
        [],
        [question.targetMesh],
      );
      expect(revealed.hidden).not.toContain(question.targetMesh);
      expect(
        mesh.layers.every((layer) => revealed.enabled.includes(layer)),
      ).toBe(true);
    }
  });
});

describe("deterministic anatomy sessions", () => {
  it("produces repeatable five- and ten-question sessions without repetition", () => {
    for (let seed = 0; seed < 30; seed++) {
      for (const count of [5, 10]) {
        const ids = generateAnatomyPractice({ count, seed });
        expect(ids).toEqual(generateAnatomyPractice({ count, seed }));
        expect(ids).toHaveLength(count);
        expect(new Set(ids).size).toBe(count);
        expect(
          new Set(
            ids.slice(0, 5).map((id) => anatomyPracticeQuestion(id)!.kind),
          ).size,
        ).toBe(5);
      }
    }
    expect(generateAnatomyPractice({ count: 10, seed: 0 })).not.toEqual(
      generateAnatomyPractice({ count: 10, seed: 1 }),
    );
  });
  it("honors focus, finite inventory and missed-item restrictions", () => {
    const airway = generateAnatomyPractice({ count: 100, topic: "airways" });
    expect(airway).toHaveLength(12);
    expect(
      airway.every((id) => anatomyPracticeQuestion(id)!.topic === "airways"),
    ).toBe(true);
    expect(
      generateAnatomyPractice({ count: 10, topic: "breathing" }),
    ).toHaveLength(3);
    expect(
      generateAnatomyPractice({
        count: 5,
        ids: [airway[0], airway[0], "not-a-question"],
      }),
    ).toEqual([airway[0]]);
    expect(generateAnatomyPractice({ count: 0 })).toEqual([]);
    expect(generateAnatomyPractice({ count: NaN })).toEqual([]);
    expect(generateAnatomyPractice({ count: 5, seed: Infinity })).toEqual([]);
  });
  it("rejects empty, unknown, duplicate and malformed starting states", () => {
    expect(startAnatomyPractice([])).toBeNull();
    expect(startAnatomyPractice(["missing"])).toBeNull();
    expect(
      startAnatomyPractice([
        "anatomy-visual-trachea",
        "anatomy-visual-trachea",
      ]),
    ).toBeNull();
    expect(
      startAnatomyPractice(["anatomy-visual-trachea"], "model", -1),
    ).toBeNull();
    const session = start(["anatomy-visual-trachea"]);
    const corrupted = { ...session, position: 6 };
    expect(advanceAnatomyPractice(corrupted, { type: "submit" })).toBe(
      corrupted,
    );
  });
  it("requires an explicit fresh mesh selection and explicit submission for locate questions", () => {
    const state = start(["anatomy-locate-left-main"], "model", 4);
    expect(state.candidate).toBeNull();
    expect(advanceAnatomyPractice(state, { type: "submit" })).toBe(state);
    expect(
      advanceAnatomyPractice(state, {
        type: "pick-mesh",
        mesh: "FMA7396",
        revision: 4,
      }),
    ).toBe(state);
    expect(
      advanceAnatomyPractice(state, {
        type: "pick-mesh",
        mesh: "missing",
        revision: 5,
      }),
    ).toBe(state);
    expect(
      advanceAnatomyPractice(state, { type: "choose", choice: "FMA7396" }),
    ).toBe(state);
    const picked = advanceAnatomyPractice(state, {
      type: "pick-mesh",
      mesh: "FMA7396",
      revision: 5,
    });
    expect(picked.results).toEqual({});
    const scored = advanceAnatomyPractice(picked, { type: "submit" });
    expect(scored.results["anatomy-locate-left-main"].lastCorrect).toBe(true);
    expect(advanceAnatomyPractice(scored, { type: "submit" })).toBe(scored);
  });
  it("rejects unanswered, unknown-choice and unexpected actions without scoring", () => {
    const state = start(["anatomy-function-trachea"]);
    expect(advanceAnatomyPractice(state, { type: "submit" })).toBe(state);
    expect(advanceAnatomyPractice(state, { type: "next", revision: 0 })).toBe(
      state,
    );
    expect(
      advanceAnatomyPractice(state, { type: "choose", choice: "not-a-choice" }),
    ).toBe(state);
    const selected = advanceAnatomyPractice(state, {
      type: "choose",
      choice: "conduct",
    });
    expect(
      advanceAnatomyPractice(selected, {
        type: "unknown",
      } as unknown as AnatomyPracticeAction),
    ).toBe(selected);
    expect(selected.results).toEqual({});
  });
  it("keeps incorrect feedback tied to the chosen distractor, not a generic correct answer", () => {
    const question = anatomyPracticeQuestion("anatomy-function-trachea")!;
    const state = answer(start([question.id]), false);
    const result = state.results[question.id];
    expect(result.lastAnswer).toBe("exchange");
    const selected = question.choices.find(
      (choice) => choice.id === result.lastAnswer,
    )!;
    expect(selected.rationale).toContain("not across the tracheal wall");
    expect(selected.rationale).not.toBe(question.explanation);
  });
  it("preserves first-response results through retries and records hints without inflating them", () => {
    const id = "anatomy-function-trachea";
    let state = advanceAnatomyPractice(start([id]), { type: "hint" });
    state = answer(state, false);
    state = advanceAnatomyPractice(state, { type: "retry", revision: 0 });
    expect(state.candidate).toBeNull();
    expect(state.hint).toBe(false);
    state = answer(state, true);
    expect(state.results[id]).toMatchObject({
      firstCorrect: false,
      lastCorrect: true,
      attempts: 2,
      usedHint: true,
      questionVersion: 1,
    });
    expect(missedAnatomyQuestions(state)).toEqual([id]);
  });
  it("finishes every authored item in both response methods, and restart clears all work", () => {
    for (const method of ["model", "text"] as const) {
      const ids = generateAnatomyPractice({ count: 15 });
      const initial = start(ids, method);
      let state = initial;
      for (const id of ids) {
        state = answer(state);
        expect(state.results[id].lastCorrect).toBe(true);
        state = advanceAnatomyPractice(state, {
          type: "next",
          revision: state.minimumSelectionRevision,
        });
      }
      expect(state.phase).toBe("summary");
      expect(Object.keys(state.results)).toHaveLength(15);
      expect(missedAnatomyQuestions(state)).toEqual([]);
      expect(
        advanceAnatomyPractice(state, { type: "choose", choice: "exchange" }),
      ).toBe(state);
      expect(
        advanceAnatomyPractice(state, {
          type: "restart",
          revision: state.minimumSelectionRevision,
        }),
      ).toEqual(start(ids, method, state.minimumSelectionRevision));
    }
  });
  it("clears stale candidates on question or response-method changes", () => {
    let state = answer(
      start(["anatomy-locate-left-main", "anatomy-locate-cricoid"]),
    );
    const revision = state.minimumSelectionRevision;
    state = advanceAnatomyPractice(state, { type: "next", revision });
    expect(state.candidate).toBeNull();
    expect(
      advanceAnatomyPractice(state, {
        type: "pick-mesh",
        mesh: "FMA9615",
        revision,
      }),
    ).toBe(state);
    state = advanceAnatomyPractice(state, {
      type: "method",
      method: "text",
      revision,
    });
    expect(state.candidate).toBeNull();
    expect(
      anatomyPracticePrompt(
        anatomyPracticeQuestion(state.questionIds[state.position])!,
        state.method,
      ).choices,
    ).toHaveLength(3);
    expect(answer(state).results["anatomy-locate-cricoid"].lastCorrect).toBe(
      true,
    );
  });
});

describe("anatomy scene integration and accessible entry", () => {
  it("conceals names before submission and highlights visual targets without leaking locate answers", () => {
    const visual = start(["anatomy-visual-trachea"]);
    const presentation = anatomyPracticePresentation(visual);
    expect(presentation).toMatchObject({
      targetMesh: "FMA7394",
      highlightMesh: "FMA7394",
      concealLabels: true,
      requiresSelection: false,
    });
    const selected = advanceAnatomyPractice(visual, {
      type: "choose",
      choice: "trachea",
    });
    expect(anatomyPracticePresentation(selected)).toEqual(presentation);
    const locate = start(["anatomy-locate-left-main"]);
    expect(anatomyPracticePresentation(locate)).toMatchObject({
      targetMesh: "FMA7396",
      highlightMesh: null,
      requiresSelection: true,
      concealLabels: true,
    });
    expect(anatomyPracticePresentation(answer(locate))).toMatchObject({
      highlightMesh: "FMA7396",
      concealLabels: false,
      phase: "feedback",
    });
  });
  it("does not require 3D or point at a model target for a text answer", () => {
    const state = start(["anatomy-locate-left-main"], "text");
    expect(anatomyPracticePresentation(state)).toMatchObject({
      highlightMesh: null,
      requiresSelection: false,
    });
    expect(answer(state).results["anatomy-locate-left-main"].lastCorrect).toBe(
      true,
    );
    expect(anatomyPracticePresentation(null)).toMatchObject({
      phase: "setup",
      targetMesh: null,
    });
    const finished = advanceAnatomyPractice(answer(state), {
      type: "next",
      revision: 0,
    });
    expect(anatomyPracticePresentation(finished)).toMatchObject({
      phase: "summary",
      targetMesh: null,
    });
  });
  it("renders semantic session controls and an honest guest/review disclosure without WebGL", () => {
    const markup = renderToStaticMarkup(
      <AnatomyPractice
        selectedMesh={null}
        selectionRevision={0}
        modelStatus="unavailable"
        onPresentationChange={() => undefined}
      />,
    );
    expect(markup).toContain('aria-label="Anatomy practice"');
    expect(markup).toContain("With text questions");
    expect(markup).toContain("Start 5-question practice");
    expect(markup).toContain("They are not saved to an account");
    expect(markup).toContain("awaiting qualified clinical review");
    expect(markup).not.toContain("window.prompt");
    expect(markup).not.toContain("canvas");
  });
  it("renders a concealed visual question without the correct explanation or anatomy-record link", () => {
    const question = anatomyPracticeQuestion("anatomy-visual-trachea")!;
    const markup = renderToStaticMarkup(
      <AnatomyPractice
        selectedMesh={"FMA7394"}
        selectionRevision={0}
        modelStatus="ready"
        sessionState={start([question.id])}
        onSessionChange={() => undefined}
        onPresentationChange={() => undefined}
      />,
    );
    // The correct label is one of three answer options, never a selected inspector or answer reveal.
    expect(markup.match(/type="radio"/g)).toHaveLength(3);
    expect(markup).not.toContain("checked=");
    expect(markup).not.toContain(question.explanation);
    expect(markup).not.toContain(question.related[0].href);
    expect(markup).toContain('disabled=""');
    expect(markup).toContain("Check answer");
  });
  it("renders the selected distractor's explanation only after explicit submission", () => {
    const question = anatomyPracticeQuestion("anatomy-function-trachea")!;
    const state = answer(start([question.id]), false);
    const markup = renderToStaticMarkup(
      <AnatomyPractice
        selectedMesh={null}
        selectionRevision={0}
        modelStatus="ready"
        sessionState={state}
        onSessionChange={() => undefined}
        onPresentationChange={() => undefined}
      />,
    );
    expect(markup).toContain('role="status"');
    expect(markup).toContain(
      question.choices.find((choice) => choice.id === "exchange")!.rationale,
    );
    expect(markup).not.toContain(
      question.choices.find((choice) => choice.id === "pump")!.rationale,
    );
    expect(markup).toContain("Try this question again");
    expect(markup).toContain("Finish and review");
  });
});
