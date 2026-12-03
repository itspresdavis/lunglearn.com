"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { VentilationSample } from "@/lib/simulator/mechanics";
import type { WorkstationSnapshot } from "./workstation-session";

const traces = [
  {
    key: "pressureCmH2O",
    label: "Airway pressure",
    unit: "cm H₂O",
    color: "#a9dcff",
    span: [0, 30],
  },
  {
    key: "flowLPerMinute",
    label: "Airway flow",
    unit: "L/min",
    color: "#9ee2c4",
    span: [-50, 50],
  },
  {
    key: "volumeMl",
    label: "Volume above reference",
    unit: "mL",
    color: "#f5cf8a",
    span: [0, 700],
  },
] as const;
type Trace = (typeof traces)[number];
type Coordinate = { x: number; y: number };
type Plot = {
  points: Coordinate[];
  triggers?: number[];
  xRange: readonly [number, number];
  yRange: readonly [number, number];
  color: string;
  plotHeight: number;
  cursorX?: number;
  xUnit: string;
};
const phases = {
  inspiration: "Inspiration",
  hold: "Inspiratory hold",
  expiration: "Expiration",
};

export function sampleNumber(value: number | null, decimals = 1) {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toFixed(decimals);
}

function paddedRange(
  values: Coordinate[],
  field: "x" | "y",
  seed: readonly [number, number],
): [number, number] {
  let lower = seed[0];
  let upper = seed[1];
  for (const item of values) {
    lower = Math.min(lower, item[field]);
    upper = Math.max(upper, item[field]);
  }
  const power = 10 ** Math.floor(Math.log10((upper - lower) / 4));
  return [Math.floor(lower / power) * power, Math.ceil(upper / power) * power];
}

function traceRange(points: Coordinate[], trace: Trace): [number, number] {
  const [lower, upper] = paddedRange(points, "y", trace.span);
  if (trace.key !== "flowLPerMinute") return [lower, upper];
  const extent = Math.max(-lower, upper);
  return [-extent, extent];
}

function CanvasPlot(plot: Plot) {
  const ref = useRef<HTMLCanvasElement>(null);
  const currentPlot = useRef(plot);
  const redraw = useCallback(() => {
    const element = ref.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const plot = currentPlot.current;
    const width = element.clientWidth;
    const height = element.clientHeight;
    if (!width || !height) return;
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    const bufferWidth = Math.ceil(width * pixelRatio);
    const bufferHeight = Math.ceil(height * pixelRatio);
    if (element.width !== bufferWidth || element.height !== bufferHeight) {
      element.width = bufferWidth;
      element.height = bufferHeight;
    }
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    const left = 37;
    const right = width - 14;
    const top = 12;
    const bottom = height - 24;
    const x = (value: number) =>
      left +
      ((value - plot.xRange[0]) / (plot.xRange[1] - plot.xRange[0])) *
        (right - left);
    const y = (value: number) =>
      bottom -
      ((value - plot.yRange[0]) / (plot.yRange[1] - plot.yRange[0])) *
        (bottom - top);
    const line = (
      color: string,
      fromX: number,
      fromY: number,
      toX: number,
      toY: number,
    ) => {
      context.strokeStyle = color;
      context.beginPath();
      context.moveTo(fromX, fromY);
      context.lineTo(toX, toY);
      context.stroke();
    };
    context.lineWidth = 1;
    context.font = "11px ui-monospace, SFMono-Regular, monospace";
    context.fillStyle = "#aac9c7";
    context.textAlign = "right";
    for (let index = 0; index <= 4; index += 1) {
      const value =
        plot.yRange[0] + (index * (plot.yRange[1] - plot.yRange[0])) / 4;
      const ordinate = y(value);
      line("#2a4549", left, ordinate, right, ordinate);
      if (index % 2 === 0)
        context.fillText(
          String(Number(value.toFixed(1))),
          left - 6,
          ordinate + 4,
        );
    }
    context.textAlign = "center";
    const divisions = width < 320 ? 3 : 6;
    for (let index = 0; index <= divisions; index += 1) {
      const value =
        plot.xRange[0] +
        (index * (plot.xRange[1] - plot.xRange[0])) / divisions;
      const abscissa = x(value);
      line("#2a4549", abscissa, top, abscissa, bottom);
      if (index === divisions) context.textAlign = "right";
      context.fillText(
        `${Number(value.toFixed(1))}${index === divisions ? ` ${plot.xUnit}` : ""}`,
        abscissa,
        bottom + 16,
      );
    }
    if (plot.yRange[0] < 0 && plot.yRange[1] > 0) {
      line("#77999c", left, y(0), right, y(0));
    }
    context.save();
    context.beginPath();
    context.rect(left, top, right - left, bottom - top);
    context.clip();
    context.setLineDash([3, 3]);
    for (const time of plot.triggers ?? []) {
      const position = x(time);
      line("#a4bcbf", position, top, position, bottom);
    }
    context.setLineDash([]);
    context.lineWidth = 2;
    context.strokeStyle = plot.color;
    context.fillStyle = plot.color;
    context.lineJoin = "round";
    context.beginPath();
    plot.points.forEach((point, index) => {
      if (index) context.lineTo(x(point.x), y(point.y));
      else context.moveTo(x(point.x), y(point.y));
    });
    context.stroke();
    const latest = plot.points.at(-1);
    if (latest && plot.points.length === 1) {
      context.beginPath();
      context.arc(x(latest.x), y(latest.y), 3, 0, Math.PI * 2);
      context.fill();
    }
    if (plot.cursorX !== undefined) {
      context.lineWidth = 1;
      line("#f5f8f6", x(plot.cursorX), top, x(plot.cursorX), bottom);
    }
    context.restore();
  }, []);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const resize = new ResizeObserver(redraw);
    resize.observe(canvas);
    return () => resize.disconnect();
  }, [redraw]);
  useEffect(() => {
    currentPlot.current = plot;
    redraw();
  }, [plot, redraw]);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="ws-chart"
      style={{ height: plot.plotHeight }}
    />
  );
}

function Waveform({
  trace,
  history,
  timeRange,
  cursor,
}: {
  trace: Trace;
  history: VentilationSample[];
  timeRange: readonly [number, number];
  cursor?: number;
}) {
  const points = history.map((sample) => ({
    x: sample.timeSeconds,
    y: sample[trace.key],
  }));
  const triggers = history
    .filter(
      (sample) => sample.trigger === "patient" || sample.trigger === "backup",
    )
    .map((sample) => sample.timeSeconds);
  return (
    <figure className="ws-trace">
      <figcaption style={{ color: trace.color }}>
        {trace.label} <span>({trace.unit})</span>
      </figcaption>
      <CanvasPlot
        points={points}
        triggers={triggers}
        xRange={timeRange}
        yRange={traceRange(points, trace)}
        color={trace.color}
        plotHeight={102}
        cursorX={cursor}
        xUnit="s"
      />
    </figure>
  );
}

function WaveformLoops({ snapshot }: { snapshot: WorkstationSnapshot }) {
  const breath = snapshot.breaths.at(-1);
  const firstSample = snapshot.history[0]?.timeSeconds;
  if (
    !breath ||
    firstSample === undefined ||
    breath.startSeconds < firstSample
  ) {
    return (
      <p className="ws-loop-empty">
        Start the model and let one full breath finish to see its
        pressure–volume and flow–volume loops.
      </p>
    );
  }
  const samples = snapshot.history.filter(
    ({ timeSeconds }) =>
      timeSeconds >= breath.startSeconds && timeSeconds < breath.endSeconds,
  );
  return (
    <div className="ws-loops">
      {traces.slice(0, 2).map((trace) => {
        const points = samples.map((sample) => ({
          x: sample.volumeMl,
          y: sample[trace.key],
        }));
        return (
          <figure key={trace.key} className="ws-trace">
            <figcaption style={{ color: trace.color }}>
              {trace.label} ({trace.unit}) vs volume above reference (mL)
            </figcaption>
            <CanvasPlot
              points={points}
              xRange={paddedRange(points, "x", traces[2].span)}
              yRange={traceRange(points, trace)}
              color={trace.color}
              plotHeight={190}
              xUnit="mL"
            />
          </figure>
        );
      })}
      <p className="ws-loop-caption">
        Last completed breath, {sampleNumber(breath.startSeconds)}–
        {sampleNumber(breath.endSeconds)} seconds. An open loop can occur if
        volume at the end of a breath differs from its starting volume.
      </p>
    </div>
  );
}

export function WorkstationWaveforms({
  snapshot,
  running,
}: {
  snapshot: WorkstationSnapshot;
  running: boolean;
}) {
  const [view, setView] = useState<"waveforms" | "loops">("waveforms");
  const [seconds, setSeconds] = useState(12);
  const [sampleIndex, setSampleIndex] = useState<number | null>(null);
  const end = Math.max(seconds, snapshot.sample.timeSeconds);
  const start = Math.max(0, end - seconds);
  const timeRange = [start, end] as const;
  const history = useMemo(
    () => snapshot.history.filter(({ timeSeconds }) => timeSeconds >= start),
    [snapshot.history, start],
  );
  const inspectIndex = Math.min(
    sampleIndex ?? history.length - 1,
    history.length - 1,
  );
  const selected = running
    ? snapshot.sample
    : (history[inspectIndex] ?? snapshot.sample);
  const { measurements } = snapshot;
  const readouts = [
    {
      name: "Peak pressure",
      value: measurements.peakPressureCmH2O,
      unit: "cm H₂O",
    },
    {
      name: "Exhaled tidal volume",
      value: measurements.exhaledTidalVolumeMl,
      unit: "mL",
    },
    { name: "Total rate", value: measurements.ratePerMinute, unit: "/min" },
  ];
  return (
    <section className="ws-monitor" aria-label="Waveform monitor">
      <div className="ws-monitor-bar">
        <div className="ws-view-switch" role="group" aria-label="Monitor view">
          <button
            type="button"
            aria-pressed={view === "waveforms"}
            onClick={() => setView("waveforms")}
          >
            Waveforms
          </button>
          <button
            type="button"
            aria-pressed={view === "loops"}
            onClick={() => setView("loops")}
          >
            Loops
          </button>
        </div>
        {view === "waveforms" && (
          <div className="ws-window">
            <label htmlFor="workstation-time-window">Time window</label>
            <select
              id="workstation-time-window"
              value={seconds}
              onChange={(event) => {
                setSeconds(Number(event.target.value));
                setSampleIndex(null);
              }}
            >
              <option value={6}>6 sec</option>
              <option value={12}>12 sec</option>
              <option value={24}>24 sec</option>
            </select>
          </div>
        )}
      </div>
      {view === "waveforms" ? (
        <>
          {traces.map((trace) => (
            <Waveform
              key={trace.key}
              trace={trace}
              history={history}
              timeRange={timeRange}
              cursor={
                !running && sampleIndex !== null
                  ? selected.timeSeconds
                  : undefined
              }
            />
          ))}
          <p className="ws-trace-note">
            Dashed lines mark patient-triggered or timed backup breaths. Flow
            below zero leaves the lung.
          </p>
        </>
      ) : (
        <WaveformLoops snapshot={snapshot} />
      )}
      <dl className="ws-monitor-values">
        {readouts.map(({ name, value, unit }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              {sampleNumber(value, unit === "mL" ? 0 : 1)} <span>{unit}</span>
            </dd>
          </div>
        ))}
      </dl>
      <details className="ws-inspector">
        <summary>Inspect samples as text</summary>
        <p>
          {running
            ? "Pause to move through the samples in the current window."
            : "Use the slider or arrow keys to inspect individual samples."}
        </p>
        {!running && history.length > 1 && (
          <label>
            Sample in view
            <input
              type="range"
              min={0}
              max={history.length - 1}
              value={inspectIndex}
              aria-valuetext={`${sampleNumber(selected.timeSeconds, 2)} seconds`}
              onChange={(event) => setSampleIndex(Number(event.target.value))}
            />
          </label>
        )}
        <dl className="ws-samples">
          <div>
            <dt>Time and phase</dt>
            <dd>
              {sampleNumber(selected.timeSeconds, 2)} s ·{" "}
              {phases[selected.phase]}
            </dd>
          </div>
          {traces.map((trace) => (
            <div key={trace.key}>
              <dt>{trace.label}</dt>
              <dd>
                {sampleNumber(selected[trace.key])} {trace.unit}
              </dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}
