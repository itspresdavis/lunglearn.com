import { bloodGasSimulation } from "@/content/simulator/blood-gas";
import { equipmentReference } from "@/content/simulator/equipment";
import { modeReference } from "@/content/simulator/modes";
import {
  scenarioLibrary,
  waveformChallenges,
} from "@/content/simulator/scenarios";
import { ventilatorWorkstation } from "@/content/simulator/workstation";
import { isPubliclyReadableItem, type Publishable } from "@/lib/editorial";

type SimulatorModule = Publishable & {
  title: string;
  description: string;
  href: string;
};

export const simulatorModules: {
  id: string;
  group: "lab" | "practice";
  item: SimulatorModule;
  keywords: string[];
}[] = [
  {
    id: "simulator-ventilator",
    group: "lab",
    item: ventilatorWorkstation,
    keywords: [
      "ventilation",
      "ventilator",
      "virtual lung",
      "mechanics",
      "PEEP",
    ],
  },
  {
    id: "simulator-blood-gas",
    group: "lab",
    item: bloodGasSimulation,
    keywords: [
      "ABG",
      "blood gas",
      "acid-base",
      "alveolar ventilation",
      "PaCO2",
    ],
  },
  {
    id: "simulator-scenarios",
    group: "practice",
    item: scenarioLibrary,
    keywords: ["case", "patient", "resistance", "compliance", "air trapping"],
  },
  {
    id: "simulator-challenges",
    group: "practice",
    item: waveformChallenges,
    keywords: ["waveform", "pressure", "volume", "flow", "practice"],
  },
  {
    id: "simulator-modes",
    group: "practice",
    item: modeReference,
    keywords: [
      "ventilator",
      "mode",
      "assist control",
      "CPAP",
      "pressure support",
    ],
  },
  {
    id: "simulator-equipment",
    group: "practice",
    item: equipmentReference,
    keywords: ["ventilator", "equipment", "manual", "manufacturer", "mode"],
  },
];

export function publicSimulatorModules() {
  return simulatorModules
    .filter(({ item }) => isPubliclyReadableItem(item))
    .map(({ group, item }) => ({
      group,
      title: item.title,
      href: item.href,
      description: item.description,
    }));
}
