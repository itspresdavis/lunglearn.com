import type { AbgCase } from "@/content/abg-lab";

export type AbgMode = "guided" | "independent";
export type AbgSession = {
  caseId: string;
  mode: AbgMode;
  step: number;
  answers: (number | null)[];
  reviewing: boolean;
  complete: boolean;
};

/** Keep interpretation cues out of an independent attempt until its review. */
export function abgCasePresentation(
  item: AbgCase,
  index: number,
  mode: AbgMode,
  complete: boolean,
) {
  const neutralTitle = `Sample ${index + 1}`;
  return {
    selectionLabel:
      mode === "independent" ? neutralTitle : `${index + 1}. ${item.title}`,
    title: mode === "independent" && !complete ? neutralTitle : item.title,
    showObjective: mode === "guided" || complete,
  };
}
export function startAbgCase(
  item: AbgCase,
  mode: AbgMode = "guided",
): AbgSession {
  return {
    caseId: item.id,
    mode,
    step: 0,
    answers: item.steps.map(() => null),
    reviewing: false,
    complete: false,
  };
}
export type AbgAction =
  | { type: "answer"; choice: number }
  | { type: "submit" }
  | { type: "next" }
  | { type: "previous" }
  | { type: "restart" };

/** An unfinished attempt with any selected answer should not be discarded silently. */
export function requiresAbgResetConfirmation(state: AbgSession): boolean {
  return !state.complete && state.answers.some((answer) => answer !== null);
}

/** Pure state transitions; no account, storage, timing or network side effects. */
export function advanceAbg(
  item: AbgCase,
  state: AbgSession,
  action: AbgAction,
): AbgSession {
  if (
    state.caseId !== item.id ||
    !Number.isInteger(state.step) ||
    state.step < 0 ||
    state.step >= item.steps.length
  )
    return state;
  if (action.type === "restart") return startAbgCase(item, state.mode);
  if (state.complete) return state;
  const question = item.steps[state.step];
  if (action.type === "answer") {
    if (
      state.reviewing ||
      !Number.isInteger(action.choice) ||
      action.choice < 0 ||
      action.choice >= question.choices.length
    )
      return state;
    return {
      ...state,
      answers: state.answers.map((answer, index) =>
        index === state.step ? action.choice : answer,
      ),
    };
  }
  if (action.type === "previous")
    return state.mode === "independent" && state.step > 0
      ? { ...state, step: state.step - 1 }
      : state;
  if (action.type === "submit") {
    if (state.mode === "independent") {
      const answered =
        state.answers.length === item.steps.length &&
        item.steps.every((step, index) => {
          const choice = state.answers[index];
          return (
            choice !== null &&
            Number.isInteger(choice) &&
            choice >= 0 &&
            choice < step.choices.length
          );
        });
      return answered ? { ...state, complete: true } : state;
    }
    return state.answers[state.step] === null
      ? state
      : { ...state, reviewing: true };
  }
  if (state.mode === "guided" && !state.reviewing) return state;
  if (state.answers[state.step] === null) return state;
  if (state.step === item.steps.length - 1)
    return state.mode === "guided"
      ? { ...state, complete: true, reviewing: false }
      : state;
  return { ...state, step: state.step + 1, reviewing: false };
}
