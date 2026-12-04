import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AnatomyPractice } from "@/components/anatomy-practice";
import {
  anatomyPracticeActivity,
  anatomyPracticeQuestions,
  anatomySelectionDescription,
} from "@/content/anatomy-practice";
import manifest from "@/content/generated/anatomy-meshes.json";
import { getAnatomy } from "@/content/anatomy";
import { revealStructure } from "@/lib/atlas-exploration";
import { isIndexable, publishBlockers } from "@/lib/editorial";
import { publicationRecords } from "@/lib/publication-records";
import {
  advanceAnatomyPractice,
  anatomyPracticeIdentity,
  anatomyPracticeMethodSummary,
  anatomyPracticePresentation,
  anatomyPracticePrompt,
  anatomyPracticeQuestion,
  generateAnatomyPractice,
  createAnatomyPracticeSession,
  anatomyPracticeSizes,
  missedAnatomyQuestions,
  normalizeAnatomyPracticeSize,
  restoreAnatomyPracticeSession,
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
    expect(markup).not.toContain("With the 3D model");
    expect(markup).toContain("Start 5-question practice");
    expect(markup).toContain('<details class="anatomy-practice-customize">');
    expect(markup).toContain(
      "Answers stay on this page unless you turn on browser saving.",
    );
    expect(markup).toContain("Clinical review pending.");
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

  it("hides a revealed hint without erasing its use from the answer", () => {
    const questionId = "anatomy-function-trachea";
    const revealed = advanceAnatomyPractice(start([questionId], "text"), {
      type: "hint",
    });
    const hidden = advanceAnatomyPractice(revealed, { type: "hint" });
    expect(revealed.hint).toBe(true);
    expect(hidden.hint).toBe(false);
    expect(
      answer(hidden).results[questionId].byMethod.text?.firstUsedHint,
    ).toBe(true);
  });
});

describe("new-session identity and method-specific feedback", () => {
  it("preserves workspace context in active and summary anatomy remediation links", () => {
    const state = answer(start(["anatomy-locate-left-main"]), false);
    const recordHref = (id: string) =>
      `/atlas/${id}?topic=airway-anatomy&from=lesson`;
    for (const session of [
      state,
      advanceAnatomyPractice(state, { type: "next", revision: 1 }),
    ]) {
      const markup = renderToStaticMarkup(
        <AnatomyPractice
          selectedMesh={null}
          selectionRevision={1}
          modelStatus="ready"
          sessionState={session}
          onSessionChange={() => undefined}
          onPresentationChange={() => undefined}
          recordHref={recordHref}
        />,
      );
      expect(markup).toContain(
        'href="/atlas/fma-7396?topic=airway-anatomy&amp;from=lesson"',
      );
      expect(markup).not.toContain('href="/atlas/fma-7396"');
      if (session.phase === "feedback") {
        expect(markup).toContain(
          'href="/atlas/fma-13295?topic=airway-anatomy&amp;from=lesson"',
        );
        expect(markup).toContain('href="https://openstax.org/');
      }
    }
  });
  it("shows first and corrected answers while keeping missed concepts ahead of the full review", () => {
    const missedQuestion = anatomyPracticeQuestion("anatomy-function-trachea")!;
    const knownQuestion = anatomyPracticeQuestion(
      "anatomy-function-diaphragm",
    )!;
    let state = answer(start([knownQuestion.id, missedQuestion.id], "text"));
    state = advanceAnatomyPractice(state, { type: "next", revision: 0 });
    state = answer(state, false);
    const firstAnswer = state.results[missedQuestion.id].firstAnswer;
    state = advanceAnatomyPractice(state, { type: "retry", revision: 0 });
    state = answer(state);
    state = advanceAnatomyPractice(state, { type: "next", revision: 0 });
    const markup = renderToStaticMarkup(
      <AnatomyPractice
        selectedMesh={null}
        selectionRevision={0}
        modelStatus="unavailable"
        sessionState={state}
        onSessionChange={() => undefined}
        onPresentationChange={() => undefined}
      />,
    );
    const prompt = anatomyPracticePrompt(missedQuestion, "text");
    const wrong = prompt.choices.find((choice) => choice.id === firstAnswer)!;
    expect(markup).toContain("Your first answer");
    expect(markup).toContain("Your latest answer");
    expect(markup).toContain("Answer key");
    expect(markup).toContain(wrong.label);
    expect(markup).toContain(wrong.rationale);
    expect(markup).toContain("Correct after practice");
    expect(markup).toContain('<li value="2">');
    expect(markup.indexOf("Review 1 missed text-mode question")).toBeLessThan(
      markup.indexOf("Questions to revisit"),
    );
    expect(markup.indexOf(missedQuestion.objective)).toBeLessThan(
      markup.indexOf(knownQuestion.objective),
    );
    expect(markup).toContain(
      '<details class="anatomy-practice-correct-review">',
    );
  });
  it("keeps a wrong first response in the second format visible in the review heading", () => {
    const id = "anatomy-locate-left-main";
    let state = answer(start([id], "text"));
    state = advanceAnatomyPractice(state, { type: "retry", revision: 0 });
    state = advanceAnatomyPractice(state, {
      type: "method",
      method: "model",
      revision: 0,
    });
    state = answer(state, false);
    state = advanceAnatomyPractice(state, { type: "next", revision: 1 });
    const markup = renderToStaticMarkup(
      <AnatomyPractice
        selectedMesh={null}
        selectionRevision={1}
        modelStatus="ready"
        sessionState={state}
        onSessionChange={() => undefined}
        onPresentationChange={() => undefined}
      />,
    );
    expect(markup).toContain("Revisit this concept");
    expect(markup).not.toContain("Correct on first response");
    expect(markup).toContain(
      "You had already seen feedback in another format.",
    );
    expect(markup).toContain("Diaphragm");
  });
  it("keeps setup and restart available in a disclosure without an unavailable 3D-mode button", () => {
    const state = start(["anatomy-function-trachea"], "text");
    const markup = renderToStaticMarkup(
      <AnatomyPractice
        selectedMesh={null}
        selectionRevision={0}
        modelStatus="unavailable"
        sessionState={state}
        onSessionChange={() => undefined}
        onPresentationChange={() => undefined}
      />,
    );
    expect(markup).toContain(
      '<details class="anatomy-practice-session-options">',
    );
    expect(markup).toContain("Change practice setup");
    expect(markup).toContain("Restart session");
    expect(markup).not.toContain("Use the 3D model instead");
    expect(state.results).toEqual({});
    expect(state.phase).toBe("question");
  });
  it("replays injected session identities while new identities change the fresh-mount sequence", () => {
    const firstIdentity = anatomyPracticeIdentity("session-alpha", 1000);
    const secondIdentity = anatomyPracticeIdentity("session-bravo", 2000);
    const first = createAnatomyPracticeSession({
      identity: firstIdentity,
      count: 10,
    })!;
    const replay = createAnatomyPracticeSession({
      identity: firstIdentity,
      count: 10,
    })!;
    const second = createAnatomyPracticeSession({
      identity: secondIdentity,
      count: 10,
    })!;
    expect(first).toEqual(replay);
    expect(first.sessionId).not.toBe(second.sessionId);
    expect(first.questionIds).not.toEqual(second.questionIds);
    expect(first.seed).toBe(firstIdentity.seed);
    expect(first.questionIds).toEqual(
      generateAnatomyPractice({ count: 10, seed: first.seed }),
    );
    expect(Object.keys(first.questionVersions)).toEqual(first.questionIds);
  });
  it("records collision-avoidance seeds rather than silently rotating an unreproducible order", () => {
    const identity = anatomyPracticeIdentity("fixed-seed-fixture", 1000);
    const previous = createAnatomyPracticeSession({ identity, count: 5 })!;
    const next = createAnatomyPracticeSession({
      identity: { ...identity, sessionId: "new-session" },
      count: 5,
      previousQuestionIds: previous.questionIds,
    })!;
    expect(next.questionIds).not.toEqual(previous.questionIds);
    expect(next.seed).not.toBe(previous.seed);
    expect(next.questionIds).toEqual(
      generateAnatomyPractice({ count: 5, seed: next.seed }),
    );
  });
  it("restarts the same session identity and order while clearing response history", () => {
    const original = createAnatomyPracticeSession({
      identity: anatomyPracticeIdentity("restart-fixture", 1000),
      count: 5,
      topic: "airways",
    })!;
    const answered = answer(original);
    const restarted = advanceAnatomyPractice(answered, {
      type: "restart",
      revision: answered.minimumSelectionRevision,
    });
    expect(restarted.sessionId).toBe(original.sessionId);
    expect(restarted.seed).toBe(original.seed);
    expect(restarted.startedAt).toBe(original.startedAt);
    expect(restarted.topic).toBe("airways");
    expect(restarted.questionIds).toEqual(original.questionIds);
    expect(restarted.results).toEqual({});
    expect(restarted.candidate).toBeNull();
  });
  it("normalizes supported sizes to the actual focused inventory", () => {
    expect(anatomyPracticeSizes("mixed")).toEqual([5, 10]);
    expect(anatomyPracticeSizes("airways")).toEqual([5, 10]);
    expect(anatomyPracticeSizes("breathing")).toEqual([3]);
    expect(normalizeAnatomyPracticeSize(10, "breathing")).toBe(3);
    expect(normalizeAnatomyPracticeSize(3, "mixed")).toBe(5);
    expect(
      createAnatomyPracticeSession({
        identity: anatomyPracticeIdentity("invalid-count", 1),
        count: NaN,
      }),
    ).toBeNull();
    expect(
      createAnatomyPracticeSession({
        identity: anatomyPracticeIdentity("invalid-count", 1),
        count: -1,
      }),
    ).toBeNull();
    const session = createAnatomyPracticeSession({
      identity: anatomyPracticeIdentity("breathing-fixture", 1),
      count: 10,
      topic: "breathing",
    })!;
    expect(session.questionIds).toHaveLength(3);
    expect(
      session.questionIds.every(
        (id) => anatomyPracticeQuestion(id)!.topic === "breathing",
      ),
    ).toBe(true);
  });
  it("keeps a later model miss visible when the first text response was correct", () => {
    const id = "anatomy-locate-left-main";
    let state = answer(start([id], "text"));
    state = advanceAnatomyPractice(state, { type: "retry", revision: 0 });
    state = advanceAnatomyPractice(state, {
      type: "method",
      method: "model",
      revision: 0,
    });
    state = answer(state, false);
    expect(state.results[id]).toMatchObject({
      firstMethod: "text",
      firstCorrect: true,
      method: "model",
      lastCorrect: false,
    });
    expect(anatomyPracticeMethodSummary(state, "text")).toEqual({
      answered: 1,
      correct: 1,
      firstWithHint: 0,
      afterFeedback: 0,
    });
    expect(anatomyPracticeMethodSummary(state, "model")).toEqual({
      answered: 1,
      correct: 0,
      firstWithHint: 0,
      afterFeedback: 1,
    });
    expect(missedAnatomyQuestions(state)).toEqual([]);
    expect(missedAnatomyQuestions(state, "model")).toEqual([id]);
    expect(missedAnatomyQuestions(state, "text")).toEqual([]);
    const complete = advanceAnatomyPractice(state, {
      type: "next",
      revision: state.minimumSelectionRevision,
    });
    const markup = renderToStaticMarkup(
      <AnatomyPractice
        selectedMesh={null}
        selectionRevision={0}
        modelStatus="ready"
        sessionState={complete}
        onSessionChange={() => undefined}
        onPresentationChange={() => undefined}
      />,
    );
    expect(markup).toContain("3D-mode");
    expect(markup).toContain("Text-mode");
    expect(markup).toContain("followed feedback in another format");
    expect(markup).toContain("missed 3D-mode");
    expect(markup).toContain("New mixed practice");
    expect(markup).toContain("Restart this session");
  });
  it("does not erase hint exposure when switching formats before submitting", () => {
    const id = "anatomy-visual-trachea";
    let state = advanceAnatomyPractice(start([id]), { type: "hint" });
    state = advanceAnatomyPractice(state, {
      type: "method",
      method: "text",
      revision: 0,
    });
    expect(state.hint).toBe(false);
    expect(state.hintUsed).toBe(true);
    state = answer(state);
    expect(state.results[id].firstUsedHint).toBe(true);
    expect(anatomyPracticeMethodSummary(state, "text").firstWithHint).toBe(1);
    state = advanceAnatomyPractice(state, { type: "retry", revision: 0 });
    state = answer(state);
    expect(state.results[id].firstUsedHint).toBe(true);
    expect(state.results[id].attempts).toBe(2);
  });
  it("reuses sourced structure descriptions without inventing notes for unsupported selections", () => {
    expect(anatomySelectionDescription("FMA13295")).toBe(
      getAnatomy("fma-13295")!.function,
    );
    expect(anatomySelectionDescription("FMA7396")).toBe(
      getAnatomy("fma-7396")!.function,
    );
    expect(anatomySelectionDescription("FMA68213")).toBe(
      getAnatomy("fma-68213")!.location,
    );
    expect(anatomySelectionDescription("unknown-mesh")).toBeNull();
    const state = answer(start(["anatomy-locate-left-main"]), false);
    const markup = renderToStaticMarkup(
      <AnatomyPractice
        selectedMesh={null}
        selectionRevision={state.minimumSelectionRevision}
        modelStatus="ready"
        sessionState={state}
        onSessionChange={() => undefined}
        onPresentationChange={() => undefined}
      />,
    );
    expect(markup).toContain("About your selection");
    expect(markup).toContain('href="/atlas/fma-13295"');
  });
});

describe("versioned anatomy checkpoint validation", () => {
  function roundTrip(value: unknown) {
    return JSON.parse(JSON.stringify(value));
  }
  it("preserves an unfinished option but never restores a stale 3D locate pick", () => {
    let text = advanceAnatomyPractice(
      start(["anatomy-function-trachea"], "text"),
      { type: "choose", choice: "exchange" },
    );
    text = advanceAnatomyPractice(text, { type: "hint" });
    const restoredText = restoreAnatomyPracticeSession(roundTrip(text))!;
    expect(restoredText.candidate).toBe("exchange");
    expect(restoredText.hint).toBe(false);
    expect(restoredText.hintUsed).toBe(true);
    expect(restoredText.results).toEqual({});
    const picked = advanceAnatomyPractice(
      start(["anatomy-locate-left-main"], "model", 10),
      { type: "pick-mesh", mesh: "FMA7396", revision: 11 },
    );
    const restored = restoreAnatomyPracticeSession(roundTrip(picked))!;
    expect(restored.candidate).toBeNull();
    expect(restored.minimumSelectionRevision).toBe(0);
    expect(advanceAnatomyPractice(restored, { type: "submit" })).toBe(restored);
    expect(
      advanceAnatomyPractice(restored, {
        type: "pick-mesh",
        mesh: "FMA7396",
        revision: 0,
      }),
    ).toBe(restored);
    expect(
      advanceAnatomyPractice(restored, {
        type: "pick-mesh",
        mesh: "FMA7396",
        revision: 1,
      }).candidate,
    ).toBe("FMA7396");
  });
  it("restores completed finite sessions and method-specific results without changing their score", () => {
    for (const format of ["model", "text"] as const) {
      let state = createAnatomyPracticeSession({
        identity: anatomyPracticeIdentity(`round-trip-${format}`, 1000),
        count: 10,
        method: format,
      })!;
      for (const id of state.questionIds) {
        expect(anatomyPracticeQuestion(id)).toBeDefined();
        state = answer(state, state.position % 2 === 0);
        state = advanceAnatomyPractice(state, {
          type: "next",
          revision: state.minimumSelectionRevision,
        });
      }
      const restored = restoreAnatomyPracticeSession(roundTrip(state))!;
      expect(restored).not.toBeNull();
      expect(restored.results).toEqual(state.results);
      expect(restored.questionIds).toEqual(state.questionIds);
      expect(restored.sessionId).toBe(state.sessionId);
      expect(restored.phase).toBe("summary");
      expect(anatomyPracticeMethodSummary(restored, format)).toEqual(
        anatomyPracticeMethodSummary(state, format),
      );
    }
  });
  it("rejects incompatible versions, unknown IDs, stale question versions and extra payload fields", () => {
    const valid = start(["anatomy-visual-trachea"]);
    expect(restoreAnatomyPracticeSession(null)).toBeNull();
    expect(
      restoreAnatomyPracticeSession({ ...valid, schemaVersion: 1 }),
    ).toBeNull();
    expect(
      restoreAnatomyPracticeSession({ ...valid, schemaVersion: 3 }),
    ).toBeNull();
    expect(
      restoreAnatomyPracticeSession({ ...valid, sessionId: "<script>" }),
    ).toBeNull();
    expect(
      restoreAnatomyPracticeSession({
        ...valid,
        questionIds: ["retired-question"],
      }),
    ).toBeNull();
    expect(
      restoreAnatomyPracticeSession({
        ...valid,
        questionVersions: { "anatomy-visual-trachea": 99 },
      }),
    ).toBeNull();
    expect(
      restoreAnatomyPracticeSession({
        ...valid,
        sessionToken: "must-not-be-part-of-learning-data",
      }),
    ).toBeNull();
    expect(
      restoreAnatomyPracticeSession({
        ...valid,
        results: [],
        candidate: "trachea",
      }),
    ).toBeNull();
    expect(
      restoreAnatomyPracticeSession({ ...valid, candidate: "unknown-option" }),
    ).toBeNull();
    expect(
      restoreAnatomyPracticeSession(Object.assign(new Date(), valid)),
    ).toBeNull();
  });
  it("rejects impossible progress, unsubmitted completion and stale ownership-free results", () => {
    const valid = start([
      "anatomy-function-trachea",
      "anatomy-function-diaphragm",
    ]);
    expect(restoreAnatomyPracticeSession({ ...valid, position: 1 })).toBeNull();
    expect(
      restoreAnatomyPracticeSession({ ...valid, phase: "feedback" }),
    ).toBeNull();
    expect(
      restoreAnatomyPracticeSession({
        ...valid,
        position: 1,
        phase: "summary",
      }),
    ).toBeNull();
    expect(
      restoreAnatomyPracticeSession({ ...valid, hint: true, hintUsed: false }),
    ).toBeNull();
    const future = answer(start(["anatomy-function-diaphragm"]));
    expect(
      restoreAnatomyPracticeSession({ ...valid, results: future.results }),
    ).toBeNull();
    expect(
      restoreAnatomyPracticeSession({ ...valid, topic: "breathing" }),
    ).toBeNull();
  });
  it("rejects mismatched scoring, counts, methods or fabricated clean first attempts", () => {
    const id = "anatomy-locate-left-main";
    let state = answer(start([id]), false);
    state = advanceAnatomyPractice(state, {
      type: "retry",
      revision: state.minimumSelectionRevision,
    });
    state = advanceAnatomyPractice(state, {
      type: "method",
      method: "text",
      revision: state.minimumSelectionRevision,
    });
    state = answer(state);
    expect(restoreAnatomyPracticeSession(roundTrip(state))).not.toBeNull();
    for (const change of [
      (value: AnatomyPracticeSession) => {
        value.results[id].firstCorrect = true;
      },
      (value: AnatomyPracticeSession) => {
        value.results[id].attempts = 100;
      },
      (value: AnatomyPracticeSession) => {
        value.results[id].byMethod.text!.feedbackSeenBeforeFirst = false;
      },
      (value: AnatomyPracticeSession) => {
        value.results[id].byMethod.model!.firstAnswer = "not-a-mesh";
      },
      (value: AnatomyPracticeSession) => {
        value.results[id].questionVersion = 99;
      },
      (value: AnatomyPracticeSession) => {
        value.method = "model";
      },
    ]) {
      const altered: AnatomyPracticeSession = roundTrip(state);
      change(altered);
      expect(restoreAnatomyPracticeSession(altered)).toBeNull();
    }
  });
});
