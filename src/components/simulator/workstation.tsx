"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { SimulatorScenario } from "@/content/simulator/scenarios";
import type {
  LungParameters,
  VentilationMeasurements,
  VentilatorSettings,
} from "@/lib/simulator/mechanics";
import { WorkstationAlarms } from "./workstation-alarms";
import { WorkstationGasPanel } from "./workstation-gas-panel";
import { WorkstationLung } from "./workstation-lung";
import {
  readWorkstation,
  saveWorkstation,
  useWorkstationSession,
  type WorkstationConfiguration,
  type WorkstationSnapshot,
} from "./workstation-session";
import {
  WorkstationMechanics,
  WorkstationSettings,
  workstationModes,
} from "./workstation-settings";
import { sampleNumber, WorkstationWaveforms } from "./workstation-waveforms";

const monitorValues = [
  ["peakPressureCmH2O", "Peak pressure", "cm H₂O", 1],
  ["plateauPressureCmH2O", "Passive pause pressure", "cm H₂O", 1],
  ["meanPressureCmH2O", "Mean airway pressure", "cm H₂O", 1],
  ["totalPeepCmH2O", "Estimated total PEEP", "cm H₂O", 1],
  ["intrinsicPeepCmH2O", "Estimated intrinsic PEEP", "cm H₂O", 1],
  ["drivingPressureCmH2O", "Estimated driving pressure", "cm H₂O", 1],
  ["inspiredTidalVolumeMl", "Inspired tidal volume", "mL", 0],
  ["exhaledTidalVolumeMl", "Exhaled tidal volume", "mL", 0],
  ["endExpiratoryVolumeMl", "End-expiratory volume above reference", "mL", 0],
  ["inspiratoryTimeSeconds", "Inspiratory time, including pause", "s", 2],
  ["expiratoryTimeSeconds", "Expiratory time", "s", 2],
  ["minuteVentilationLPerMinute", "Exhaled minute ventilation", "L/min", 2],
  ["ratePerMinute", "Total rate", "/min", 1],
  ["mandatoryRatePerMinute", "Mandatory rate", "/min", 1],
  ["spontaneousRatePerMinute", "Spontaneous rate", "/min", 1],
  [
    "totalComplianceMlPerCmH2O",
    "Respiratory system compliance",
    "mL/cm H₂O",
    1,
  ],
  ["timeConstantSeconds", "Expiratory time constant", "s", 2],
] as const satisfies readonly [
  keyof VentilationMeasurements,
  string,
  string,
  number,
][];

const comparisonKeys = new Set<keyof VentilationMeasurements>([
  "peakPressureCmH2O",
  "plateauPressureCmH2O",
  "exhaledTidalVolumeMl",
  "endExpiratoryVolumeMl",
  "intrinsicPeepCmH2O",
]);
type Comparison = {
  label: string;
  measurements: VentilationMeasurements;
};

function WorkstationMeasurements({
  snapshot,
  comparison,
}: {
  snapshot: WorkstationSnapshot;
  comparison: Comparison | null;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (comparison && detailsRef.current) detailsRef.current.open = true;
  }, [comparison]);

  return (
    <details className="ws-measurements" ref={detailsRef}>
      <summary>
        Breath measurements{comparison ? " and comparison" : ""}
      </summary>
      <p>
        End-expiratory volume and passive PEEP estimates come from the end of
        the last completed cycle. Estimated driving pressure is the plateau
        minus recoil pressure before that inflation. Rates and minute
        ventilation use completed cycles only. Pause pressure requires a passive
        pause of at least 0.30 s. A dash means a value is unavailable.
      </p>
      {comparison && (
        <p className="ws-comparison-name" role="status">
          Pinned result: {comparison.label}
        </p>
      )}
      <dl className="ws-reads">
        {monitorValues.map(([key, label, unit, digits]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>
              {sampleNumber(snapshot.measurements[key], digits)}{" "}
              <span>{unit}</span>
            </dd>
            {comparison && comparisonKeys.has(key) && (
              <dd className="ws-pinned-value">
                Pinned {sampleNumber(comparison.measurements[key], digits)}{" "}
                {unit}
              </dd>
            )}
          </div>
        ))}
      </dl>
    </details>
  );
}

function elapsed(seconds: number) {
  const whole = Math.floor(seconds);
  const minutes = String(Math.floor(whole / 60)).padStart(2, "0");
  return `${minutes}:${String(whole % 60).padStart(2, "0")}`;
}

export function VentilatorWorkstation({
  scenarios,
  initialScenario,
  initialSettings,
}: {
  scenarios: SimulatorScenario[];
  initialScenario: SimulatorScenario;
  initialSettings: VentilatorSettings;
}) {
  const [scenario, setScenario] = useState(initialScenario);
  const [selected, setSelected] = useState(initialScenario.id);
  const [sessionId, setSessionId] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [toolFeedback, setToolFeedback] = useState("");
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [fullscreen, setFullscreen] = useState<
    "unsupported" | "closed" | "open"
  >("unsupported");
  const workspaceRef = useRef<HTMLDivElement>(null);
  const runButtonRef = useRef<HTMLButtonElement>(null);
  const session = useWorkstationSession({
    settings: initialSettings,
    lung: initialScenario.lung,
  });
  const { snapshot, running, error } = session;
  const scenarioPending = selected !== scenario.id;

  useEffect(() => {
    const update = () =>
      setFullscreen(
        document.fullscreenElement &&
          document.fullscreenElement === workspaceRef.current
          ? "open"
          : document.fullscreenEnabled
            ? "closed"
            : "unsupported",
      );
    update();
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  async function toggleFullscreen() {
    try {
      if (fullscreen === "open") await document.exitFullscreen();
      else await workspaceRef.current?.requestFullscreen();
    } catch {
      setFeedback("This browser couldn’t switch to full screen.");
    }
  }

  function beginNewRun(
    next: SimulatorScenario,
    configuration: WorkstationConfiguration,
  ) {
    session.restart(configuration);
    setSessionId((id) => id + 1);
    setScenario(next);
    setSelected(next.id);
    setToolFeedback("");
  }

  function loadScenario() {
    const next = scenarios.find(({ id }) => id === selected);
    if (!next) return;
    beginNewRun(next, next);
    setFeedback("");
    requestAnimationFrame(() =>
      runButtonRef.current?.focus({ preventScroll: true }),
    );
  }

  function applySettings(settings: VentilatorSettings) {
    session.apply(
      { settings, lung: snapshot.lung },
      `Settings selected · ${workstationModes[settings.mode].label}`,
    );
    setFeedback(
      "Ventilator settings applied. An ongoing inspiration finishes with its previous settings.",
    );
  }

  function applyLung(lung: LungParameters) {
    session.apply(
      { settings: snapshot.settings, lung },
      "Lung mechanics and effort changed",
    );
    setFeedback(
      "Lung mechanics applied. The model kept the volume already in the lung.",
    );
  }

  function restore() {
    const data = readWorkstation();
    const next = data
      ? scenarios.find(({ id }) => id === data.scenarioId)
      : null;
    if (!data || !next) {
      setToolFeedback(
        "No compatible saved settings are available on this device.",
      );
      return;
    }
    beginNewRun(next, data);
    setFeedback("");
    setToolFeedback("Saved settings restored to a fresh run.");
  }

  function pinComparison() {
    const breath = snapshot.breaths.at(-1);
    if (!breath) return;
    setComparison({
      label: `${scenario.title} · ${elapsed(breath.endSeconds)}`,
      measurements: snapshot.measurements,
    });
  }

  return (
    <div className="ws-frame" ref={workspaceRef}>
      <div className="ws-toolbar">
        <div className="ws-scenario-select">
          <div className="ws-scenario-field">
            <label htmlFor="ws-scenario">Scenario</label>
            <select
              id="ws-scenario"
              value={selected}
              aria-describedby={
                scenarioPending ? "ws-scenario-status" : undefined
              }
              onChange={(event) => setSelected(event.target.value)}
            >
              {scenarios.map(({ id, title }) => (
                <option value={id} key={id}>
                  {title}
                </option>
              ))}
            </select>
          </div>
          {scenarioPending && (
            <button className="btn-quiet" type="button" onClick={loadScenario}>
              Load scenario
            </button>
          )}
        </div>
        <div className="ws-run-actions">
          <span className="ws-elapsed">
            <span>
              {snapshot.replaying
                ? running
                  ? "Replaying"
                  : "Replay paused"
                : running
                  ? "Running"
                  : snapshot.sample.timeSeconds
                    ? "Paused"
                    : "Ready"}
            </span>
            <span className="sr-only">Elapsed time</span>
            <time dateTime={`PT${Math.floor(snapshot.sample.timeSeconds)}S`}>
              {elapsed(snapshot.sample.timeSeconds)}
            </time>
          </span>
          <button
            ref={runButtonRef}
            className="btn ws-run"
            type="button"
            disabled={Boolean(error) || (scenarioPending && !running)}
            onClick={session.toggleRunning}
          >
            {running
              ? "Pause"
              : snapshot.sample.timeSeconds > 0
                ? "Resume"
                : "Start simulation"}
          </button>
          <button
            type="button"
            className="btn-quiet"
            disabled={snapshot.sample.timeSeconds === 0 && !error}
            onClick={() => {
              beginNewRun(scenario, snapshot);
              setFeedback(
                "The clock and breath history were reset. Your current settings are ready to run.",
              );
            }}
          >
            Restart
          </button>
          {fullscreen !== "unsupported" && (
            <button
              className="btn-quiet ws-fullscreen"
              type="button"
              onClick={toggleFullscreen}
            >
              {fullscreen === "open" ? "Exit full screen" : "Full screen"}
            </button>
          )}
        </div>
      </div>

      <div className="ws-run-context">
        <p>
          {workstationModes[snapshot.settings.mode].label}
          <span
            id="ws-scenario-status"
            className="ws-scenario-status"
            role="status"
          >
            {scenarioPending &&
              `${scenario.title} is loaded. Choose Load scenario to switch.`}
          </span>
        </p>
        <a className="ws-mobile-controls" href="#ventilator-settings">
          Ventilator settings
        </a>
      </div>
      {session.suspended && (
        <p className="ws-feedback">
          Run paused when this tab was hidden. Resume when ready.
        </p>
      )}
      {error && (
        <p role="alert" className="ws-feedback ws-errors">
          {error}
        </p>
      )}
      {feedback && (
        <p className="ws-feedback" role="status">
          {feedback}
        </p>
      )}

      <div className="ws-primary">
        <WorkstationWaveforms
          key={sessionId}
          snapshot={snapshot}
          running={running}
        />
        <div className="ws-control-rail">
          <WorkstationSettings
            key={`settings-${sessionId}-${snapshot.replaying}`}
            initial={snapshot.settings}
            onApply={applySettings}
            replaying={snapshot.replaying}
          />
          <WorkstationLung sample={snapshot.sample} />
        </div>
      </div>

      <WorkstationAlarms
        sample={snapshot.sample}
        measurements={snapshot.measurements}
        settings={snapshot.settings}
        sessionId={sessionId}
        history={snapshot.history}
      />

      <div className="ws-panel ws-results">
        <div className="ws-actions" role="group" aria-label="Compare results">
          <button
            className="btn-quiet"
            type="button"
            onClick={pinComparison}
            disabled={!snapshot.breaths.length}
          >
            {comparison ? "Replace pinned result" : "Pin result for comparison"}
          </button>
          {comparison && (
            <button
              className="btn-quiet"
              type="button"
              onClick={() => setComparison(null)}
            >
              Remove comparison
            </button>
          )}
        </div>
        <WorkstationMeasurements snapshot={snapshot} comparison={comparison} />
      </div>

      <WorkstationMechanics
        key={`lung-${sessionId}-${snapshot.replaying}`}
        initial={snapshot.lung}
        onApply={applyLung}
        replaying={snapshot.replaying}
      />

      <details className="ws-panel ws-guidance">
        <summary>What to watch in the starting scenario</summary>
        <p>
          {scenario.patient} · {scenario.difficulty}
        </p>
        <p>{scenario.context}</p>
        <ul>
          {scenario.objectives.map((objective) => (
            <li key={objective}>{objective}</li>
          ))}
        </ul>
        <p>{scenario.lens}</p>
        <details>
          <summary>Explain the pattern</summary>
          <p>{scenario.expected}</p>
        </details>
      </details>

      <WorkstationGasPanel snapshot={snapshot} sessionId={sessionId} />

      <details className="ws-panel ws-run-tools">
        <summary>Save, replay and print</summary>
        <div className="ws-actions">
          <button
            className="btn-quiet"
            type="button"
            onClick={() =>
              setToolFeedback(
                saveWorkstation(scenario.id, snapshot)
                  ? "Settings saved in this browser."
                  : "The browser couldn’t save these settings. You can keep exploring in this tab.",
              )
            }
          >
            Save settings
          </button>
          <button className="btn-quiet" type="button" onClick={restore}>
            Restore saved settings
          </button>
          <button
            className="btn-quiet"
            type="button"
            onClick={() => {
              beginNewRun(scenario, scenario);
              setFeedback("");
              setToolFeedback("Scenario settings restored to a fresh run.");
            }}
          >
            Restore scenario preset
          </button>
          <button
            className="btn-quiet"
            type="button"
            disabled={running || !snapshot.canReplay || Boolean(error)}
            onClick={() => {
              if (session.startReplay()) {
                setSessionId((id) => id + 1);
                setToolFeedback(
                  "Replaying your setting and mechanics changes at the same model times.",
                );
              }
            }}
          >
            Replay run
          </button>
          <button
            className="btn-quiet"
            type="button"
            onClick={() => {
              if (running) session.toggleRunning();
              requestAnimationFrame(() => window.print());
            }}
          >
            Print waveform summary
          </button>
        </div>
        {toolFeedback && (
          <p className="ws-feedback" role="status">
            {toolFeedback}
          </p>
        )}
      </details>

      <details className="ws-panel ws-events">
        <summary>
          <Icon name="clock" size={18} /> Run events
        </summary>
        {snapshot.events.length ? (
          <ol>
            {snapshot.events.map((event) => (
              <li key={event.id}>
                <time dateTime={`PT${event.timeSeconds.toFixed(2)}S`}>
                  {event.timeSeconds.toFixed(2)} s
                </time>{" "}
                {event.label}
              </li>
            ))}
          </ol>
        ) : (
          <p>
            Setting changes and selected model events appear here as they
            happen.
          </p>
        )}
      </details>
    </div>
  );
}
