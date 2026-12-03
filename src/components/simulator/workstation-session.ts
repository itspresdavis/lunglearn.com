"use client";

import { useEffect, useRef, useState } from "react";
import {
  createVentilationEngine,
  mechanicsStepSeconds,
  validateLungParameters,
  validateVentilatorSettings,
  type CompletedVentilationBreath,
  type LungParameters,
  type VentilationMeasurements,
  type VentilationSample,
  type VentilatorSettings,
} from "@/lib/simulator/mechanics";

export type WorkstationConfiguration = {
  settings: VentilatorSettings;
  lung: LungParameters;
};
export type WorkstationSnapshot = WorkstationConfiguration & {
  sample: VentilationSample;
  measurements: VentilationMeasurements;
  history: VentilationSample[];
  breaths: readonly CompletedVentilationBreath[];
  events: WorkstationEvent[];
  replaying: boolean;
  canReplay: boolean;
};
type WorkstationEvent = {
  id: number;
  timeSeconds: number;
  label: string;
};
type Engine = ReturnType<typeof createVentilationEngine>;
type InputChange = {
  tick: number;
  configuration: WorkstationConfiguration;
  label: string;
};
type ReplayPlan = {
  endTick: number;
  changes: readonly InputChange[];
};

const historyCapacity = 1700;
const maximumReplayChanges = 120;
const maximumReplaySeconds = 480;
const saveKey = "lung-learn.simulator.configuration.v1";
const maxFrameSeconds = 0.12;
const publishIntervalMs = 90;

class SampleHistory {
  private values = new Array<VentilationSample>(historyCapacity);
  private offset = 0;
  private size = 0;

  push(sample: VentilationSample) {
    if (this.size === historyCapacity) {
      this.values[this.offset] = sample;
      this.offset = (this.offset + 1) % historyCapacity;
      return;
    }
    this.values[(this.offset + this.size) % historyCapacity] = sample;
    this.size += 1;
  }

  read() {
    return Array.from(
      { length: this.size },
      (_, index) => this.values[(this.offset + index) % historyCapacity],
    );
  }
}

export class WorkstationRun {
  private engine: Engine;
  private history = new SampleHistory();
  private events: WorkstationEvent[] = [];
  private eventId = 0;
  private tick = 0;
  private remainderSeconds = 0;
  private limited = false;
  private readonly initial: WorkstationConfiguration;
  private changes: InputChange[] | null = [];
  private replayPosition = 0;

  constructor(
    private configuration: WorkstationConfiguration,
    private replay?: ReplayPlan,
  ) {
    this.initial = configuration;
    this.engine = createVentilationEngine(
      configuration.settings,
      configuration.lung,
    );
    this.history.push(this.engine.latest());
  }

  private record(
    label: string,
    timeSeconds = this.engine.latest().timeSeconds,
  ) {
    this.events = [
      { id: ++this.eventId, timeSeconds, label },
      ...this.events.slice(0, 23),
    ];
  }

  private handleReplayBoundary() {
    if (!this.replay) return false;
    const { endTick, changes } = this.replay;
    while (changes[this.replayPosition]?.tick === this.tick) {
      const { configuration, label } = changes[this.replayPosition];
      this.change(configuration, label);
      this.replayPosition += 1;
    }
    if (this.tick < endTick) return false;
    this.replay = undefined;
    this.remainderSeconds = 0;
    this.record("Replay finished");
    return true;
  }

  runFor(seconds: number) {
    this.remainderSeconds += Math.min(seconds, maxFrameSeconds);
    if (this.handleReplayBoundary()) return true;
    while (this.remainderSeconds + 1e-10 >= mechanicsStepSeconds) {
      const sample = this.engine.step();
      const limitChanged = sample.pressureLimited !== this.limited;
      this.tick += 1;
      if (this.tick % 5 === 0 || sample.trigger || limitChanged) {
        this.history.push(sample);
      }
      if (limitChanged) {
        this.limited = sample.pressureLimited;
        if (this.limited)
          this.record("Pressure limit ended inspiration", sample.timeSeconds);
      }
      if (sample.trigger === "backup")
        this.record("Timed backup breath triggered", sample.timeSeconds);
      this.remainderSeconds -= mechanicsStepSeconds;
      if (this.handleReplayBoundary()) return true;
    }
    return false;
  }

  change(configuration: WorkstationConfiguration, label: string) {
    if (configuration.settings !== this.configuration.settings) {
      this.engine.applySettings(configuration.settings);
    }
    if (configuration.lung !== this.configuration.lung) {
      this.engine.applyLung(configuration.lung);
    }
    this.configuration = configuration;
    this.record(label);
    if (this.changes) {
      if (this.changes.length === maximumReplayChanges) this.changes = null;
      else this.changes.push({ tick: this.tick, configuration, label });
    }
  }

  replayFromStart() {
    if (!this.changes || !this.canReplay()) return null;
    return new WorkstationRun(this.initial, {
      endTick: this.tick,
      changes: this.changes.slice(),
    });
  }

  private canReplay() {
    return (
      !this.replay &&
      this.changes !== null &&
      this.tick > 0 &&
      this.tick * mechanicsStepSeconds <= maximumReplaySeconds
    );
  }

  snapshot(): WorkstationSnapshot {
    return {
      ...this.configuration,
      sample: this.engine.latest(),
      measurements: this.engine.measurements(),
      history: this.history.read(),
      breaths: this.engine.completedBreaths(),
      events: this.events,
      replaying: Boolean(this.replay),
      canReplay: this.canReplay(),
    };
  }
}

export function useWorkstationSession(initial: WorkstationConfiguration) {
  const [run, setRun] = useState(() => new WorkstationRun(initial));
  const [snapshot, setSnapshot] = useState(() => run.snapshot());
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [suspended, setSuspended] = useState(false);
  const frameId = useRef(0);

  useEffect(() => {
    if (!running) return;
    let lastTime = performance.now();
    let lastPublish = lastTime;
    function suspendWhenHidden() {
      if (document.hidden) {
        cancelAnimationFrame(frameId.current);
        setRunning(false);
        setSuspended(true);
        setSnapshot(run.snapshot());
      }
    }

    function frame(now: number) {
      if (document.hidden) {
        suspendWhenHidden();
        return;
      }
      try {
        const finished = run.runFor(Math.max(0, (now - lastTime) / 1000));
        lastTime = now;
        if (finished || now - lastPublish >= publishIntervalMs) {
          setSnapshot(run.snapshot());
          lastPublish = now;
        }
        if (finished) {
          setRunning(false);
          return;
        }
        frameId.current = requestAnimationFrame(frame);
      } catch {
        setRunning(false);
        setError(
          "The model stopped because it reached an unsupported state. Restart this run or restore the scenario before continuing.",
        );
      }
    }

    document.addEventListener("visibilitychange", suspendWhenHidden);
    frameId.current = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(frameId.current);
      document.removeEventListener("visibilitychange", suspendWhenHidden);
    };
  }, [run, running]);

  return {
    snapshot,
    running,
    error,
    suspended,
    toggleRunning() {
      if (running) {
        cancelAnimationFrame(frameId.current);
        setSnapshot(run.snapshot());
      }
      setSuspended(false);
      setRunning(!running);
    },
    restart(configuration: WorkstationConfiguration) {
      const next = new WorkstationRun(configuration);
      cancelAnimationFrame(frameId.current);
      setRunning(false);
      setError("");
      setSuspended(false);
      setRun(next);
      setSnapshot(next.snapshot());
    },
    startReplay() {
      if (running) return false;
      const next = run.replayFromStart();
      if (!next) return false;
      setError("");
      setSuspended(false);
      setRun(next);
      setSnapshot(next.snapshot());
      setRunning(true);
      return true;
    },
    apply(configuration: WorkstationConfiguration, label: string) {
      run.change(configuration, label);
      setSnapshot(run.snapshot());
    },
  };
}

export function saveWorkstation(name: string, data: WorkstationConfiguration) {
  try {
    localStorage.setItem(
      saveKey,
      JSON.stringify({
        scenarioId: name,
        settings: data.settings,
        lung: data.lung,
      }),
    );
    return true;
  } catch {
    return false;
  }
}

export function readWorkstation() {
  try {
    const raw = localStorage.getItem(saveKey);
    if (!raw || raw.length > 4096) return null;
    const value: unknown = JSON.parse(raw);
    if (
      !value ||
      typeof value !== "object" ||
      !("scenarioId" in value) ||
      !("settings" in value) ||
      !("lung" in value) ||
      typeof value.scenarioId !== "string" ||
      !value.settings ||
      typeof value.settings !== "object" ||
      !value.lung ||
      typeof value.lung !== "object"
    )
      return null;
    const configuration = value as WorkstationConfiguration & {
      scenarioId: string;
    };
    if (
      validateVentilatorSettings(configuration.settings).length ||
      validateLungParameters(configuration.lung).length
    )
      return null;
    return configuration;
  } catch {
    return null;
  }
}
