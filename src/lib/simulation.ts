export type SimAction = {
  id: string;
  label: string;
  appropriate: boolean;
  explanation: string;
  vitals?: Record<string, string>;
};

export type SimStep = {
  prompt: string;
  hint?: string;
  actions: SimAction[];
};

export type SimScenario = {
  id: string;
  title: string;
  access: "free" | "premium";
  minutes: number;
  setting: string;
  stem: string;
  objectives?: string[];
  guidedContext?: string;
  review?: {
    observations: string[];
    reasoning: string;
    limitations: string[];
    related: { href: string; label: string }[];
  };
  assumptions: string[];
  simplifications: string[];
  initial: Record<string, string>;
  steps: SimStep[];
};

export type SimulationMode = "independent" | "guided";
export function simulationContext(scenario: SimScenario, mode: SimulationMode) {
  return {
    stem: scenario.stem,
    guidance: mode === "guided" ? scenario.guidedContext : undefined,
  };
}

export type SimSnapshot = {
  scenarioId: string;
  step: number;
  vitals: Record<string, string>;
  log: {
    step: number;
    actionId: string;
    label: string;
    appropriate: boolean;
    explanation: string;
  }[];
  completed: boolean;
};

export function startSimulation(scenario: SimScenario): SimSnapshot {
  return {
    scenarioId: scenario.id,
    step: 0,
    vitals: { ...scenario.initial },
    log: [],
    completed: scenario.steps.length === 0,
  };
}

export function applySimulationAction(
  scenario: SimScenario,
  snapshot: SimSnapshot,
  actionId: string,
): SimSnapshot | { error: string } {
  if (snapshot.scenarioId !== scenario.id)
    return {
      error:
        "This progress belongs to a different case. Restart this case to continue.",
    };
  if (!Number.isInteger(snapshot.step) || snapshot.step < 0)
    return {
      error: "This decision is invalid. Restart this case to continue.",
    };
  if (snapshot.completed) return { error: "This case is already complete." };
  const step = scenario.steps[snapshot.step];
  if (!step) return { error: "This case has no further decision." };
  const action = step.actions.find((candidate) => candidate.id === actionId);
  if (!action) return { error: "That action is not part of this decision." };
  const vitals = { ...snapshot.vitals, ...action.vitals };
  const log = [
    ...snapshot.log,
    {
      step: snapshot.step,
      actionId,
      label: action.label,
      appropriate: action.appropriate,
      explanation: action.explanation,
    },
  ];
  if (!action.appropriate) {
    return { ...snapshot, vitals, log };
  }
  const next = snapshot.step + 1;
  const completed = next >= scenario.steps.length;
  return {
    scenarioId: scenario.id,
    step: completed ? snapshot.step : next,
    vitals,
    log,
    completed,
  };
}
