import type { EditorialRecord, Reference } from "@/lib/editorial";

export const circulationSources = {
  heart: {
    title: "How Blood Flows through the Heart",
    source: "National Heart, Lung, and Blood Institute, NIH",
    url: "https://www.nhlbi.nih.gov/health/heart/blood-flow",
    published: "Updated 2025-06-25",
    accessed: "2026-12-01",
    note: "Source verification for chamber sequence, valves and the aorta. No external illustration or animation is reproduced.",
  },
  pathways: {
    title: "Anatomy and Physiology 2e, 20.5 Circulatory Pathways",
    source: "OpenStax",
    url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways",
    published: "2022-04-20 edition",
    accessed: "2026-12-01",
    note: "Source verification for the pulmonary trunk, its branches and pulmonary venous return. No textbook figure or text is reproduced.",
  },
  vessels: {
    title:
      "Anatomy and Physiology 2e, 20.1 Structure and Function of Blood Vessels",
    source: "OpenStax",
    url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-1-structure-and-function-of-blood-vessels",
    published: "2022-04-20 edition",
    accessed: "2026-12-01",
    note: "Source verification for vessel naming, capillary exchange and the systemic circuit. The flow schematic and explanatory wording are original to LungLearn.",
  },
  exchange: {
    title: "How the Lungs Work, The Respiratory System",
    source: "National Heart, Lung, and Blood Institute, NIH",
    url: "https://www.nhlbi.nih.gov/health/lungs/respiratory-system",
    published: "Updated 2022-03-24",
    accessed: "2026-12-01",
    note: "Source verification for pulmonary capillary gas exchange. No external image or animation is reproduced.",
  },
} satisfies Record<string, Reference>;
export type CirculationSourceId = keyof typeof circulationSources;

export const circulationContent = {
  id: "cardiopulmonary-circulation",
  title: "Follow blood through the heart and lungs",
  description:
    "Trace the pulmonary and systemic circuits, compare oxygen levels and find the available heart chambers and pulmonary vessels in the atlas.",
  editorial: {
    status: "clinical_review_required",
    version: 1,
    contentClass: "clinical_education",
    author: "LungLearn editorial desk",
    reviewer: null,
    reviewedOn: null,
    publishedOn: null,
    corrections: [],
  } satisfies EditorialRecord,
  references: Object.values(circulationSources),
  scope:
    "This is a simplified route through typical adult circulation, not a map of every vessel or a simulation of blood pressure, flow rate or an individual patient's physiology.",
  vesselRule:
    "Arteries carry blood away from the heart; veins return it. These names describe direction, not oxygen level. In typical adult circulation, pulmonary arteries carry lower-oxygen blood and pulmonary veins carry higher-oxygen blood.",
  geometryNote:
    "The atlas includes four chamber cavities, the pulmonary trunk, two pulmonary arteries and four pulmonary veins. Chamber cavities show internal spaces, not complete heart walls. Valves, lung capillaries, the aorta and the venae cavae are schematic only here; they have no mesh in this model.",
  schematicProvenance:
    "Original LungLearn flow schematic. It does not reproduce a textbook illustration. The diagram groups chambers for clarity and does not show anatomical position, vessel shape or scale.",
};

export const CIRCULATION_STAGE_IDS = [
  "right-ventricle",
  "pulmonary-arteries",
  "lung-capillaries",
  "pulmonary-veins",
  "left-atrium",
  "left-ventricle",
  "systemic-circuit",
  "right-atrium",
] as const;
export type CirculationStageId = (typeof CIRCULATION_STAGE_IDS)[number];
export type CirculationOxygen = "lower" | "higher" | "exchange" | "delivery";
export type CirculationMesh = { id: string; name: string };
export type CirculationStage = {
  id: CirculationStageId;
  title: string;
  shortTitle: string;
  circuit: "Pulmonary circuit" | "Systemic circuit";
  oxygen: CirculationOxygen;
  oxygenDescription: string;
  explanation: string;
  onward: string;
  modelNote: string;
  meshes: readonly CirculationMesh[];
  sources: readonly CirculationSourceId[];
};

export const circulationOxygenLabels: Record<CirculationOxygen, string> = {
  lower: "Lower oxygen",
  higher: "Higher oxygen",
  exchange: "Gas exchange in the lungs",
  delivery: "Oxygen delivery to tissues",
};

export const circulationStages: readonly CirculationStage[] = [
  {
    id: "right-ventricle",
    title: "Right ventricle",
    shortTitle: "Right ventricle",
    circuit: "Pulmonary circuit",
    oxygen: "lower",
    oxygenDescription:
      "Blood returning from body tissues still contains oxygen.",
    explanation:
      "The right ventricle ejects blood through the pulmonary valve into the pulmonary trunk. This starts the pulmonary circuit.",
    onward: "Pulmonary valve → pulmonary trunk and arteries",
    modelNote:
      "The available mesh is the right ventricular cavity. The pulmonary valve is not modeled.",
    meshes: [{ id: "fma-9291", name: "Right ventricular cavity" }],
    sources: ["heart", "pathways"],
  },
  {
    id: "pulmonary-arteries",
    title: "Pulmonary trunk and arteries",
    shortTitle: "Pulmonary arteries",
    circuit: "Pulmonary circuit",
    oxygen: "lower",
    oxygenDescription: "Blood has not yet passed through lung capillaries.",
    explanation:
      "The pulmonary trunk divides into right and left pulmonary arteries. Smaller branches carry blood toward the lung capillary network. These are arteries because they lead away from the heart.",
    onward: "Smaller pulmonary arteries and arterioles → lung capillaries",
    modelNote:
      "The trunk and both main pulmonary arteries are selectable. Their complete downstream branches are not represented.",
    meshes: [
      { id: "fma-8612", name: "Pulmonary trunk" },
      { id: "fma-50872", name: "Right pulmonary artery" },
      { id: "fma-50873", name: "Left pulmonary artery" },
    ],
    sources: ["pathways", "vessels"],
  },
  {
    id: "lung-capillaries",
    title: "Lung capillaries",
    shortTitle: "Lung capillaries",
    circuit: "Pulmonary circuit",
    oxygen: "exchange",
    oxygenDescription: "Oxygen enters blood; carbon dioxide leaves it.",
    explanation:
      "Blood passes through tiny vessels beside the alveoli. Here, gas exchange adds oxygen and removes carbon dioxide before blood returns to the left heart.",
    onward: "Pulmonary venules → pulmonary veins",
    modelNote:
      "Schematic only. Neither the microscopic capillary network nor alveolar geometry is available in this thoracic model.",
    meshes: [],
    sources: ["pathways", "exchange"],
  },
  {
    id: "pulmonary-veins",
    title: "Pulmonary veins",
    shortTitle: "Pulmonary veins",
    circuit: "Pulmonary circuit",
    oxygen: "higher",
    oxygenDescription: "Blood has received oxygen in the lungs.",
    explanation:
      "The main pulmonary veins return blood to the left atrium. The usual arrangement is four veins, two from each lung. They are veins because flow is toward the heart.",
    onward: "Left atrium",
    modelNote:
      "All four named main pulmonary veins are present. This is one reference anatomy, not every normal variant.",
    meshes: [
      { id: "fma-49914", name: "Right superior pulmonary vein" },
      { id: "fma-49911", name: "Right inferior pulmonary vein" },
      { id: "fma-49916", name: "Left superior pulmonary vein" },
      { id: "fma-49913", name: "Left inferior pulmonary vein" },
    ],
    sources: ["pathways", "vessels"],
  },
  {
    id: "left-atrium",
    title: "Left atrium",
    shortTitle: "Left atrium",
    circuit: "Pulmonary circuit",
    oxygen: "higher",
    oxygenDescription:
      "Oxygen level does not rise just by entering this chamber.",
    explanation:
      "The left atrium receives pulmonary venous blood. Blood then crosses the mitral valve into the left ventricle during ventricular filling.",
    onward: "Mitral valve → left ventricle",
    modelNote:
      "The left atrial cavity is selectable. The mitral valve is not modeled.",
    meshes: [{ id: "fma-9465", name: "Left atrial cavity" }],
    sources: ["heart"],
  },
  {
    id: "left-ventricle",
    title: "Left ventricle",
    shortTitle: "Left ventricle",
    circuit: "Systemic circuit",
    oxygen: "higher",
    oxygenDescription: "Blood carries oxygen received from the lungs.",
    explanation:
      "The left ventricle ejects blood through the aortic valve into the aorta. Its output supplies the systemic circuit.",
    onward: "Aortic valve → aorta and systemic arteries",
    modelNote:
      "The left ventricular cavity is selectable. The aortic valve and aorta are schematic only.",
    meshes: [{ id: "fma-9466", name: "Left ventricular cavity" }],
    sources: ["heart", "pathways"],
  },
  {
    id: "systemic-circuit",
    title: "Systemic vessels and body tissues",
    shortTitle: "Body tissues",
    circuit: "Systemic circuit",
    oxygen: "delivery",
    oxygenDescription:
      "Tissues extract oxygen; returning blood has less oxygen.",
    explanation:
      "Arteries and arterioles distribute blood to tissue capillaries. Venules and veins collect the returning blood. The superior and inferior venae cavae carry major systemic venous return into the right atrium.",
    onward: "Systemic veins and venae cavae → right atrium",
    modelNote:
      "Schematic only. The aorta, systemic capillary beds and venae cavae have no meshes here. This overview omits smaller routes and branches.",
    meshes: [],
    sources: ["vessels", "heart"],
  },
  {
    id: "right-atrium",
    title: "Right atrium",
    shortTitle: "Right atrium",
    circuit: "Systemic circuit",
    oxygen: "lower",
    oxygenDescription: "Venous return has less oxygen, not zero oxygen.",
    explanation:
      "The right atrium receives returning venous blood. Blood crosses the tricuspid valve into the right ventricle during ventricular filling, completing this overview of the loop.",
    onward: "Tricuspid valve → right ventricle; the route repeats",
    modelNote:
      "The right atrial cavity is selectable. The tricuspid valve is not modeled.",
    meshes: [{ id: "fma-11359", name: "Right atrial cavity" }],
    sources: ["heart"],
  },
];

/** URL/initial-state callers cannot select an unknown teaching stage. */
export function circulationStage(id: unknown): CirculationStage {
  return (
    circulationStages.find((stage) => stage.id === id) ?? circulationStages[0]
  );
}

/** Clamp study navigation; reaching the end never implies a completed assessment. */
export function adjacentCirculationStage(
  id: CirculationStageId,
  direction: -1 | 1,
): CirculationStageId {
  const index = circulationStages.findIndex((stage) => stage.id === id);
  const next = Math.min(
    circulationStages.length - 1,
    Math.max(0, index + direction),
  );
  return circulationStages[next].id;
}
