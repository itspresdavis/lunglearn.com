import {
  equationOfMotion,
  getSimulatorScenario,
  ventilationTaxonomy,
} from "@/content/simulator/scenarios";
import type { Reference } from "@/lib/editorial";
import {
  createVentilationEngine,
  mechanicsStepSeconds,
  type VentilationSample,
} from "@/lib/simulator/mechanics";

type TracePoint = Pick<
  VentilationSample,
  "timeSeconds" | "pressureCmH2O" | "flowLPerMinute"
>;
export type WaveformTrace = {
  label: string;
  points: TracePoint[];
  peakPressure: number | null;
  pausePressure: number | null;
  endingFlow: number;
};
type WaveformChoice = {
  label: string;
  explanation: string;
};
type ChallengeDefinition = {
  id: string;
  scenarioIds: string[];
  prompt: string;
  observation: string;
  choices: WaveformChoice[];
  answer: number;
  takeaway: string;
  reference: Reference;
};

const definitions: ChallengeDefinition[] = [
  {
    id: "resistive-pressure",
    scenarioIds: ["baseline", "high-resistance"],
    prompt: "What best explains the higher peak pressure in trace B?",
    observation:
      "Both breaths deliver the same volume at the same inspiratory flow. Compare peak pressure with the pressure during the zero-flow pause.",
    choices: [
      {
        label: "Greater resistance to flow",
        explanation:
          "Yes. The pressure difference during flow is larger, while pressure during the pause changes little. This is the added pressure needed to move gas through greater resistance.",
      },
      {
        label: "Lower respiratory system compliance",
        explanation:
          "At the same volume, a less compliant system needs a greater elastic pressure even when flow has stopped. That would raise the pause pressure more clearly.",
      },
      {
        label: "The ventilator delivered more volume",
        explanation:
          "The delivered volume and inspiratory flow were held the same. Look at the difference between peak pressure and the pressure after flow stops.",
      },
    ],
    answer: 0,
    reference: equationOfMotion,
    takeaway:
      "The resistance term is proportional to flow in this model. Peak minus pause pressure can help isolate that term when flow is constant, volume is held and the patient is passive. A waveform alone does not identify what increased resistance.",
  },
  {
    id: "elastic-pressure",
    scenarioIds: ["baseline", "low-compliance"],
    prompt: "What best explains why pause pressure is also higher in trace B?",
    observation:
      "The volume, flow and set PEEP are the same for both passive breaths. Look where each pressure trace levels off before expiration.",
    choices: [
      {
        label: "Greater resistance during the pause",
        explanation:
          "Flow is zero during the pause. In the model a zero flow produces a zero resistive pressure difference, even if airway resistance is high.",
      },
      {
        label: "The ventilator raised its set PEEP",
        explanation:
          "Set PEEP stays the same. The rise in pressure is evident at the same held volume before the breath returns to its expiratory baseline.",
      },
      {
        label: "Lower respiratory system compliance",
        explanation:
          "Yes. Lower compliance means the same volume needs a greater elastic pressure. That pressure persists at zero flow, so both peak and pause pressure rise.",
      },
    ],
    answer: 2,
    reference: equationOfMotion,
    takeaway:
      "This comparison holds flow and volume fixed to isolate compliance. In practice, compare like measurements and consider delivered volume, actual end-expiratory pressure and patient effort before interpreting an observed pressure difference.",
  },
  {
    id: "residual-volume",
    scenarioIds: ["incomplete-expiration"],
    prompt: "What does the flow at the right edge of the trace show?",
    observation:
      "The trace stops just before the next inspiration. Compare end-expiratory flow with the dashed zero-flow line.",
    choices: [
      {
        label: "The lung has reached its passive equilibrium",
        explanation:
          "At equilibrium under a constant expiratory pressure, there is no remaining pressure gradient to drive flow. Here, gas is still moving out when the next breath is due.",
      },
      {
        label: "The next breath begins before expiratory flow returns to zero",
        explanation:
          "Yes. The negative flow shows that gas is still leaving the passive compartment. Shorter expiration and slower emptying let some volume carry into the next breath.",
      },
      {
        label: "The waveform identifies the cause of airway obstruction",
        explanation:
          "A flow trace can suggest incomplete expiration. It does not identify a cause by itself. This preset combines a shorter time to exhale with higher expiratory resistance.",
      },
    ],
    answer: 1,
    reference: equationOfMotion,
    takeaway:
      "The passive lung is still emptying at the next scheduled breath. This pattern can suggest air trapping, but the waveform does not quantify intrinsic PEEP by itself or establish a diagnosis.",
  },
  {
    id: "controlled-variable",
    scenarioIds: ["baseline", "pressure-targeted"],
    prompt: "Which trace did the pressure controller produce?",
    observation:
      "The lung mechanics are identical. Compare the shape of the positive-flow segment and the airway pressure during that segment.",
    choices: [
      {
        label: "Trace A, with constant inspiratory flow",
        explanation:
          "In trace A airway pressure rises while flow stays steady. This is the response of the model lung to the selected constant-flow volume breath.",
      },
      {
        label: "Trace B, with held pressure and falling inspiratory flow",
        explanation:
          "Yes. After pressure rises to its set level, flow falls as the compartment fills and its elastic pressure approaches the applied pressure.",
      },
      {
        label: "Both traces, because airway pressure changes in both",
        explanation:
          "The monitor measures pressure in both breaths. The question is which variable the controller holds during the active inspiratory phase. Trace A holds flow and trace B holds pressure.",
      },
    ],
    answer: 1,
    reference: ventilationTaxonomy,
    takeaway:
      "A flat pressure segment during positive, falling flow fits this pressure-controlled example. A flat pressure segment at zero flow can be a hold, like the pause in trace A. Real devices can use other flow shapes and targeting schemes.",
  },
];

function settledBreath(
  scenarioId: string,
  label: string,
): WaveformTrace | null {
  const scenario = getSimulatorScenario(scenarioId);
  if (!scenario) return null;

  const engine = createVentilationEngine(scenario.settings, scenario.lung);
  const cycle = 60 / scenario.settings.ratePerMinute;
  const limit = Math.ceil((11 * cycle) / mechanicsStepSeconds);
  let start = 0;
  let previous = engine.latest();
  const samples: TracePoint[] = [];

  for (let step = 0; step < limit; step++) {
    const sample = engine.step();
    const beginsInspiration =
      sample.phase === "inspiration" && previous.phase === "expiration";

    if (beginsInspiration && sample.timeSeconds >= 8 * cycle) {
      if (start > 0) {
        const { peakPressureCmH2O, plateauPressureCmH2O } =
          engine.measurements();
        return {
          label,
          points: samples.concat(tracePoint(previous, start)),
          peakPressure: peakPressureCmH2O,
          pausePressure: plateauPressureCmH2O,
          endingFlow: previous.flowLPerMinute,
        };
      }
      start = sample.timeSeconds;
    }
    if (
      start > 0 &&
      (beginsInspiration || sample.phase !== previous.phase || step % 4 === 0)
    ) {
      samples.push(tracePoint(sample, start));
    }
    previous = sample;
  }
  return null;
}

function tracePoint(sample: VentilationSample, start: number): TracePoint {
  return {
    timeSeconds: sample.timeSeconds - start,
    pressureCmH2O: sample.pressureCmH2O,
    flowLPerMinute: sample.flowLPerMinute,
  };
}

export type WaveformChallenge = ChallengeDefinition & {
  traces: WaveformTrace[];
};

export function buildWaveformChallenges(): WaveformChallenge[] {
  return definitions.flatMap((definition) => {
    const traces = definition.scenarioIds.map((id, index) =>
      settledBreath(id, index === 0 ? "Trace A" : "Trace B"),
    );
    return traces.every((trace): trace is WaveformTrace => trace !== null)
      ? [{ ...definition, traces }]
      : [];
  });
}
