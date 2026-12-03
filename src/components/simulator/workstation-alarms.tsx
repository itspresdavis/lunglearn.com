"use client";

import { useEffect, useRef, useState } from "react";
import {
  acknowledgeSimulatorAlarm,
  hasPatientTriggerTimeout,
  simulatorAlarmDefinitions,
  startSimulatorAlarms,
  updateSimulatorAlarms,
  type SimulatorAlarmId,
} from "@/lib/simulator/alarms";
import type {
  VentilationMeasurements,
  VentilationSample,
  VentilatorSettings,
} from "@/lib/simulator/mechanics";
import "@/styles/simulator-workstation-panels.css";

type AlarmPanelProps = {
  sample: VentilationSample;
  measurements: VentilationMeasurements;
  settings: VentilatorSettings;
  sessionId: number | string;
  history: readonly VentilationSample[];
};

function AlarmPanel({
  sample,
  measurements,
  settings,
  history,
}: Omit<AlarmPanelProps, "sessionId">) {
  const [alarms, setAlarms] = useState(startSimulatorAlarms);
  const [lowVolume, setLowVolume] = useState("200");
  const [triggerTimeout, setTriggerTimeout] = useState("12");
  const lastTrigger = history.findLast((point) => point.trigger === "patient");
  const { timeSeconds, pressureLimited } = sample;
  const { exhaledTidalVolumeMl, lastBreathPressureLimited } = measurements;
  const { mode } = settings;
  const observation = useRef({ mode, startedAt: timeSeconds });
  const lastTriggerSeconds = lastTrigger?.timeSeconds ?? 0;

  useEffect(() => {
    if (observation.current.mode !== mode) {
      observation.current = { mode, startedAt: timeSeconds };
    }
    setAlarms((previous) =>
      updateSimulatorAlarms(
        previous,
        {
          "pressure-limit": pressureLimited || lastBreathPressureLimited,
          "low-exhaled-volume":
            exhaledTidalVolumeMl !== null &&
            exhaledTidalVolumeMl < Number(lowVolume),
          "no-patient-trigger": hasPatientTriggerTimeout(
            mode,
            timeSeconds,
            observation.current.startedAt,
            lastTriggerSeconds,
            Number(triggerTimeout),
          ),
        },
        timeSeconds,
      ),
    );
  }, [
    exhaledTidalVolumeMl,
    lastBreathPressureLimited,
    pressureLimited,
    mode,
    lastTriggerSeconds,
    lowVolume,
    timeSeconds,
    triggerTimeout,
  ]);

  const active = Object.keys(alarms.active) as SimulatorAlarmId[];
  return (
    <section
      className="sim-instrument-panel sim-alarm-panel"
      aria-labelledby="sim-alarms-title"
    >
      <div className="sim-instrument-heading">
        <div>
          <h2 id="sim-alarms-title">Practice alarms</h2>
          <p role="status">
            {active.length === 0
              ? "No active practice alarms."
              : `${active.length} active: ${active.map((id) => simulatorAlarmDefinitions[id].label).join(", ")}.`}
          </p>
        </div>
      </div>
      {active.length > 0 && (
        <ul className="sim-alarm-list" role="list">
          {active.map((id) => {
            const { label, priority, explanation } =
              simulatorAlarmDefinitions[id];
            const acknowledged = alarms.active[id]?.acknowledged;
            return (
              <li key={id}>
                <div>
                  <strong>{label}</strong> · {priority} priority
                  <p>{explanation}</p>
                </div>
                {acknowledged ? (
                  <span>Acknowledged · still active</span>
                ) : (
                  <button
                    type="button"
                    className="btn-quiet"
                    onClick={() =>
                      setAlarms((previous) =>
                        acknowledgeSimulatorAlarm(previous, id, timeSeconds),
                      )
                    }
                    aria-label={`Acknowledge ${label.toLowerCase()}`}
                  >
                    Acknowledge
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <details className="sim-instrument-detail">
        <summary>Alarm thresholds and history</summary>
        <p>
          The selected thresholds apply only to this fictional practice
          workspace. Acknowledgment leaves the condition active until it clears.
        </p>
        <div className="sim-alarm-thresholds">
          <label>
            Low exhaled volume
            <select
              value={lowVolume}
              onChange={(event) => setLowVolume(event.target.value)}
            >
              {["100", "200", "300", "400"].map((value) => (
                <option key={value} value={value}>
                  {value} mL
                </option>
              ))}
            </select>
          </label>
          {mode === "psv" && (
            <label>
              Time without a patient trigger
              <select
                value={triggerTimeout}
                onChange={(event) => setTriggerTimeout(event.target.value)}
              >
                {["8", "12", "20"].map((value) => (
                  <option key={value} value={value}>
                    {value} s
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        {alarms.events.length === 0 ? (
          <p>No alarm events yet.</p>
        ) : (
          <ol>
            {alarms.events.map(({ id, kind, timeSeconds: time }, index) => (
              <li key={`${time}:${id}:${kind}:${index}`}>
                {time.toFixed(1)} s · {kind} ·{" "}
                {simulatorAlarmDefinitions[id].label}
              </li>
            ))}
          </ol>
        )}
      </details>
    </section>
  );
}

export function WorkstationAlarms({ sessionId, ...props }: AlarmPanelProps) {
  return <AlarmPanel key={sessionId} {...props} />;
}
