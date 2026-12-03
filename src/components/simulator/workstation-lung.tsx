"use client";

import { useEffect, useRef, useState } from "react";
import type { VentilationSample } from "@/lib/simulator/mechanics";
import { sampleNumber } from "./workstation-waveforms";

const breathPhases = {
  inspiration: "Inspiration",
  hold: "Inspiratory hold",
  expiration: "Expiration",
};

function LungSchematic({
  volumeMl,
  animate,
}: {
  volumeMl: number;
  animate: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = ref.current?.getContext("2d");
    if (!context) return;
    const draw = context;
    draw.setTransform(1, 0, 0, 1, 0, 0);
    draw.clearRect(0, 0, 248, 184);
    draw.scale(2, 2);
    draw.lineJoin = "round";
    draw.lineCap = "round";
    const growth = animate
      ? 0.87 + 0.23 * (1 - Math.exp(-Math.max(0, volumeMl) / 850))
      : 1;
    for (const direction of [-1, 1]) {
      draw.save();
      draw.translate(62, 4);
      draw.scale(direction, 1);
      draw.translate(0, 39);
      draw.scale(growth, growth);
      draw.translate(0, -39);
      const lobe = new Path2D(
        "M7 28C8 10 13 6 20 8C36 13 55 44 55 67C55 82 49 86 39 80C29 74 21 70 12 70C6 69 5 59 6 50Z",
      );
      draw.fillStyle = "#e9b8b7";
      draw.strokeStyle = "#854c57";
      draw.lineWidth = 1.3;
      draw.fill(lobe);
      draw.stroke(lobe);
      draw.strokeStyle = "#9b6170";
      draw.lineWidth = 1.05;
      draw.stroke(
        new Path2D(
          "M6 32C18 35 25 45 32 55M14 37L23 27M22 43L37 41M26 47L17 58M31 54L43 55M32 55L36 65",
        ),
      );
      draw.restore();
    }
    draw.strokeStyle = "#854c57";
    draw.lineWidth = 5;
    draw.stroke(new Path2D("M62 5V26M51 38L62 26 73 38"));
    draw.strokeStyle = "#e9b8b7";
    draw.lineWidth = 2.7;
    draw.stroke(new Path2D("M62 5V26M51 38L62 26 73 38"));
  }, [volumeMl, animate]);
  return <canvas ref={ref} width={248} height={184} aria-hidden="true" />;
}

export function WorkstationLung({ sample }: { sample: VentilationSample }) {
  const [motionOff, setMotionOff] = useState(false);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  useEffect(() => {
    const setting = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setSystemReducedMotion(setting.matches);
    update();
    setting.addEventListener("change", update);
    return () => setting.removeEventListener("change", update);
  }, []);
  const animate = !systemReducedMotion && !motionOff;
  return (
    <section className="ws-panel ws-lung" aria-label="Virtual lung schematic">
      <div className="ws-lung-body">
        <LungSchematic
          volumeMl={animate ? sample.volumeMl : 0}
          animate={animate}
        />
        <dl>
          <div>
            <dt>Volume above reference</dt>
            <dd>
              {sampleNumber(sample.volumeMl, 0)} <span>mL</span>
            </dd>
          </div>
          <div>
            <dt>Breath phase</dt>
            <dd>
              {sample.timeSeconds > 0 ? breathPhases[sample.phase] : "Ready"}
            </dd>
          </div>
        </dl>
      </div>
      <div className="ws-lung-footer">
        <p>Schematic view of one compartment</p>
        {systemReducedMotion ? (
          <small>System motion setting respected</small>
        ) : (
          <label>
            <input
              type="checkbox"
              checked={!motionOff}
              onChange={(event) => setMotionOff(!event.currentTarget.checked)}
            />{" "}
            Animate lung
          </label>
        )}
      </div>
    </section>
  );
}
