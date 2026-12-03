export const simulatorAlarmDefinitions = {
  "pressure-limit": {
    label: "Pressure-limited breath",
    priority: "High",
    explanation:
      "The controller shortened or prevented inspiration to stay within the pressure limit. Compare the delivered volume with the set volume.",
  },
  "low-exhaled-volume": {
    label: "Low exhaled volume",
    priority: "Medium",
    explanation:
      "The last complete breath exhaled less than the selected practice threshold.",
  },
  "no-patient-trigger": {
    label: "No detected patient trigger",
    priority: "Medium",
    explanation:
      "The model detected no patient-triggered breath during the selected observation interval.",
  },
} as const;

export type SimulatorAlarmId = keyof typeof simulatorAlarmDefinitions;
const alarmIds = Object.keys(simulatorAlarmDefinitions) as SimulatorAlarmId[];

type AlarmEvent = {
  id: SimulatorAlarmId;
  kind: "Onset" | "Acknowledged" | "Resolved";
  timeSeconds: number;
};
export type SimulatorAlarms = {
  active: Partial<Record<SimulatorAlarmId, { acknowledged: boolean }>>;
  events: AlarmEvent[];
};

export function startSimulatorAlarms(): SimulatorAlarms {
  return { active: {}, events: [] };
}

export function hasPatientTriggerTimeout(
  mode: string,
  timeSeconds: number,
  observationStartedAt: number,
  lastTriggerSeconds: number,
  thresholdSeconds: number,
) {
  // CPAP maintains baseline pressure without a ventilator trigger event.
  return (
    mode === "psv" &&
    timeSeconds - Math.max(observationStartedAt, lastTriggerSeconds) >=
      thresholdSeconds
  );
}

export function updateSimulatorAlarms(
  state: SimulatorAlarms,
  signals: Partial<Record<SimulatorAlarmId, boolean>>,
  timeSeconds: number,
): SimulatorAlarms {
  const changes = alarmIds.filter(
    (id) => Boolean(state.active[id]) !== Boolean(signals[id]),
  );
  if (changes.length === 0) return state;
  const active = { ...state.active };
  const events = changes.map((id): AlarmEvent => {
    if (signals[id]) active[id] = { acknowledged: false };
    else delete active[id];
    return { id, kind: signals[id] ? "Onset" : "Resolved", timeSeconds };
  });
  return { active, events: [...state.events, ...events].slice(-24) };
}

export function acknowledgeSimulatorAlarm(
  state: SimulatorAlarms,
  id: SimulatorAlarmId,
  timeSeconds: number,
): SimulatorAlarms {
  const active = state.active[id];
  if (!active || active.acknowledged) return state;
  return {
    active: { ...state.active, [id]: { acknowledged: true } },
    events: [
      ...state.events,
      { id, kind: "Acknowledged" as const, timeSeconds },
    ].slice(-24),
  };
}
