import {
  pulmonaryVascularResistance,
  systemicVascularResistance,
} from "@/lib/calculators";

/** Independent, steady mean values for teaching; no patient-response model. */
export type HemodynamicsInput = {
  heartRate: number;
  strokeVolume: number;
  meanPap: number;
  wedge: number;
  map: number;
  rightAtrial: number;
};
export const HEMODYNAMICS_FIELDS = [
  {
    key: "heartRate",
    label: "Heart rate",
    unit: "beats/min",
    min: 40,
    max: 160,
    step: 1,
  },
  {
    key: "strokeVolume",
    label: "Stroke volume",
    unit: "mL/beat",
    min: 20,
    max: 120,
    step: 0.5,
  },
  {
    key: "meanPap",
    label: "Mean pulmonary artery pressure",
    unit: "mm Hg",
    min: 5,
    max: 60,
    step: 1,
  },
  {
    key: "wedge",
    label: "Pulmonary arterial wedge pressure",
    unit: "mm Hg",
    min: 0,
    max: 40,
    step: 1,
  },
  {
    key: "map",
    label: "Mean systemic arterial pressure",
    unit: "mm Hg",
    min: 40,
    max: 140,
    step: 1,
  },
  {
    key: "rightAtrial",
    label: "Mean right atrial pressure",
    unit: "mm Hg",
    min: 0,
    max: 25,
    step: 1,
  },
] as const;
export const HEMODYNAMICS_EXAMPLES = [
  {
    id: "baseline",
    title: "Starting example",
    values: {
      heartRate: 80,
      strokeVolume: 62.5,
      meanPap: 20,
      wedge: 10,
      map: 90,
      rightAtrial: 5,
    },
    explanation:
      "At 5 L/min, a pulmonary pressure difference of 10 mm Hg gives a calculated PVR of 2 Wood units.",
  },
  {
    id: "gradient",
    title: "Larger pulmonary gradient",
    values: {
      heartRate: 80,
      strokeVolume: 62.5,
      meanPap: 30,
      wedge: 10,
      map: 90,
      rightAtrial: 5,
    },
    explanation:
      "Only mean pulmonary artery pressure changes. With flow and wedge pressure held fixed, the pulmonary gradient doubles to 20 mm Hg and calculated PVR doubles to 4 Wood units.",
  },
  {
    id: "downstream",
    title: "Higher downstream pressure",
    values: {
      heartRate: 80,
      strokeVolume: 62.5,
      meanPap: 30,
      wedge: 20,
      map: 90,
      rightAtrial: 5,
    },
    explanation:
      "Both pulmonary pressures are 10 mm Hg above the starting example. Their difference remains 10 mm Hg, so PVR remains 2 Wood units at the same flow. Mean pulmonary artery pressure alone cannot describe resistance.",
  },
] as const satisfies readonly {
  id: string;
  title: string;
  values: HemodynamicsInput;
  explanation: string;
}[];

export type HemodynamicsResult = ReturnType<typeof calculateHemodynamics>;
export function calculateHemodynamics(input: HemodynamicsInput) {
  for (const field of HEMODYNAMICS_FIELDS) {
    const value = input[field.key];
    if (!Number.isFinite(value) || value < field.min || value > field.max)
      return {
        ok: false as const,
        field: field.key,
        error: `Enter ${field.label.toLowerCase()} from ${field.min} to ${field.max} ${field.unit}. These are software teaching bounds, not normal ranges.`,
      };
  }
  const cardiacOutput = (input.heartRate * input.strokeVolume) / 1000;
  const pulmonary = pulmonaryVascularResistance(
    input.meanPap,
    input.wedge,
    cardiacOutput,
  );
  if (!pulmonary.ok)
    return {
      ok: false as const,
      field: "meanPap" as const,
      error: pulmonary.error,
    };
  const systemic = systemicVascularResistance(
    input.map,
    input.rightAtrial,
    cardiacOutput,
  );
  if (!systemic.ok)
    return { ok: false as const, field: "map" as const, error: systemic.error };
  return {
    ok: true as const,
    cardiacOutput,
    pulmonaryGradient: input.meanPap - input.wedge,
    systemicGradient: input.map - input.rightAtrial,
    pvrWood: (input.meanPap - input.wedge) / cardiacOutput,
    svrWood: (input.map - input.rightAtrial) / cardiacOutput,
    pvrDynes: ((input.meanPap - input.wedge) / cardiacOutput) * 80,
    svrDynes: ((input.map - input.rightAtrial) / cardiacOutput) * 80,
  };
}
