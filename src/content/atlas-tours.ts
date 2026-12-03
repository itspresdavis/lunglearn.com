import {
  isPubliclyReadable,
  type EditorialRecord,
  type Reference,
} from "@/lib/editorial";

export const atlasTourIds = [
  "airway",
  "breathing",
  "landmarks",
  "pulmonary-circulation",
  "heart-chambers",
] as const;
export type AtlasTourId = (typeof atlasTourIds)[number];

export type AtlasTourStop = {
  mesh: string;
  label: string;
  explanation?: string;
  /** Parallel choices share one study step; they are never a serial flow path. */
  choices?: readonly { mesh: string; label: string }[];
  gapAfter?: string;
};
export type AtlasTourDefinition = {
  title: string;
  objective: string;
  stops: readonly AtlasTourStop[];
  recall: { question: string; answer: string };
  scope?: string;
  takeaway?: string;
  references?: readonly Reference[];
  editorial?: EditorialRecord;
};

export const circulationTourEditorial: EditorialRecord = {
  status: "clinical_review_required",
  version: 1,
  contentClass: "clinical_education",
  author: "LungLearn editorial desk",
  reviewer: null,
  reviewedOn: null,
  publishedOn: null,
  corrections: [],
};
export const circulationTourReferences: Reference[] = [
  {
    title: "How Blood Flows through the Heart",
    source: "NHLBI, NIH",
    url: "https://www.nhlbi.nih.gov/health/heart/blood-flow",
    published: "2025-06-25",
    accessed: "2026-11-30",
    note: "Heart-valve relationships and direction of blood flow. Source verification does not constitute clinical approval of this tour.",
  },
  {
    title: "What the Heart Looks Like",
    source: "NHLBI, NIH",
    url: "https://www.nhlbi.nih.gov/health/heart/anatomy",
    published: "2022-03-24",
    accessed: "2026-11-30",
    note: "Four chambers and the distinction between a chamber and its surrounding tissue.",
  },
  {
    title: "Anatomy and Physiology 2e, 19.1 Heart Anatomy",
    source: "OpenStax",
    url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy",
    accessed: "2026-11-30",
    note: "Pulmonary arterial branches, four pulmonary veins and the pulmonary capillary gas-exchange step. No source illustrations are reproduced.",
  },
];

export const heartChamberMeshes = [
  "FMA11359",
  "FMA9291",
  "FMA9465",
  "FMA9466",
] as const;

export const atlasTours: Record<AtlasTourId, AtlasTourDefinition> = {
  airway: {
    title: "Trachea and main bronchi",
    objective: "Identify the trachea and the two main bronchi.",
    recall: {
      question: "Which two airways branch from the trachea?",
      answer: "The right and left main bronchi.",
    },
    stops: [
      { mesh: "FMA7394", label: "Trachea" },
      { mesh: "FMA68418", label: "Right main bronchus" },
      { mesh: "FMA7396", label: "Left main bronchus" },
    ],
  },
  breathing: {
    title: "Diaphragm and airways",
    objective:
      "Locate the diaphragm and compare its position with the main airways.",
    recall: {
      question: "Which muscle separates the chest from the abdomen?",
      answer: "The diaphragm separates the thorax from the abdomen.",
    },
    stops: [
      { mesh: "FMA13295", label: "Diaphragm" },
      { mesh: "FMA7394", label: "Trachea" },
      { mesh: "FMA68418", label: "Right main bronchus" },
      { mesh: "FMA7396", label: "Left main bronchus" },
    ],
  },
  landmarks: {
    title: "Upper-airway landmarks",
    objective:
      "Identify the modeled epiglottis, laryngeal cartilages and trachea.",
    recall: {
      question: "Which laryngeal cartilage forms a complete ring?",
      answer:
        "The cricoid cartilage forms the ring below the thyroid cartilage.",
    },
    stops: [
      { mesh: "FMA55130", label: "Epiglottis" },
      { mesh: "FMA55099", label: "Thyroid cartilage" },
      { mesh: "FMA9615", label: "Cricoid cartilage" },
      { mesh: "FMA7394", label: "Trachea" },
    ],
  },
  "pulmonary-circulation": {
    title: "Pulmonary circulation",
    objective:
      "Follow the route from the right ventricle to the left atrium and compare the parallel pulmonary vessels.",
    recall: {
      question:
        "Which chamber sends blood to the lungs, and which receives it back?",
      answer:
        "The right ventricle sends blood into the pulmonary circulation. The left atrium receives blood from the pulmonary veins.",
    },
    scope:
      "This model contains chamber cavities and selected large vessels. Valves, smaller vessels, capillaries and lung surfaces are absent. The steps explain the missing connections; they do not animate blood or measure flow.",
    stops: [
      {
        mesh: "FMA9291",
        label: "Right ventricle",
        explanation:
          "The right ventricle ejects blood into the pulmonary trunk. The highlighted shape is its cavity, not the muscle that pumps.",
        gapAfter:
          "Blood crosses the pulmonary valve between this chamber and the trunk. That valve is not modeled.",
      },
      {
        mesh: "FMA8612",
        label: "Pulmonary trunk",
        explanation:
          "The pulmonary trunk divides into right and left pulmonary arteries. These branches carry blood toward the two lungs.",
      },
      {
        mesh: "FMA50872",
        label: "Pulmonary arteries",
        explanation:
          "Compare the two branches. They run in parallel, not one after the other. Arteries are named for carrying blood away from the heart, not for oxygen content.",
        choices: [
          { mesh: "FMA50872", label: "Right pulmonary artery" },
          { mesh: "FMA50873", label: "Left pulmonary artery" },
        ],
        gapAfter:
          "Smaller vessels lead to the pulmonary capillaries, where oxygen enters blood and carbon dioxide leaves it. Those vessels and the gas-exchange surface are not modeled. The next step resumes at the large veins.",
      },
      {
        mesh: "FMA49914",
        label: "Pulmonary veins",
        explanation:
          "Four modeled veins return blood from the lungs toward the left atrium. Each is a separate return route, not a continuation of the neighboring vein.",
        choices: [
          { mesh: "FMA49914", label: "Right superior pulmonary vein" },
          { mesh: "FMA49911", label: "Right inferior pulmonary vein" },
          { mesh: "FMA49916", label: "Left superior pulmonary vein" },
          { mesh: "FMA49913", label: "Left inferior pulmonary vein" },
        ],
      },
      {
        mesh: "FMA9465",
        label: "Left atrium",
        explanation:
          "Pulmonary venous blood enters the left atrium. It next passes through the mitral valve to the left ventricle; the valve is not modeled.",
      },
    ],
    takeaway:
      "Right ventricle → pulmonary trunk → parallel pulmonary arteries → unmodeled capillary bed → parallel pulmonary veins → left atrium.",
    references: circulationTourReferences,
    editorial: circulationTourEditorial,
  },
  "heart-chambers": {
    title: "Four heart chambers",
    objective:
      "Identify the four chamber cavities and distinguish the receiving chambers from the pumping chambers.",
    recall: {
      question: "Which chambers receive blood, and which pump it out?",
      answer:
        "The right and left atria receive blood. The ventricles pump it into the pulmonary and systemic circuits.",
    },
    scope:
      "The four solids represent chamber cavities, not heart walls. This is a chamber study, not four directly connected steps. Venae cavae, aorta, valves and myocardium are not modeled.",
    stops: [
      {
        mesh: "FMA11359",
        label: "Right atrium",
        explanation:
          "Systemic venous blood enters the right atrium, then moves through the tricuspid valve to the right ventricle. The incoming veins and valve are absent here.",
      },
      {
        mesh: "FMA9291",
        label: "Right ventricle",
        explanation: "The right ventricle pumps into the pulmonary circuit.",
        gapAfter:
          "There is no normal direct route from this ventricle to the left atrium. Blood travels through the pulmonary circulation between these two study steps.",
      },
      {
        mesh: "FMA9465",
        label: "Left atrium",
        explanation:
          "The left atrium receives pulmonary venous blood and passes it through the mitral valve to the left ventricle. The valve is not modeled.",
      },
      {
        mesh: "FMA9466",
        label: "Left ventricle",
        explanation:
          "The left ventricle ejects blood through the aortic valve into the aorta and systemic circulation. Neither the valve nor aorta is included here.",
      },
    ],
    takeaway:
      "Atria receive blood; ventricles eject it. A cavity mesh does not show muscle thickness, contraction or chamber pressure.",
    references: circulationTourReferences,
    editorial: circulationTourEditorial,
  },
};

export function isCirculationTour(tour: AtlasTourId) {
  return tour === "pulmonary-circulation" || tour === "heart-chambers";
}

export function isPubliclyReadableTour(tour: AtlasTourId) {
  const editorial = atlasTours[tour].editorial;
  return !editorial || isPubliclyReadable(editorial.status);
}

/** Register these independently reviewable teaching units in the editorial queue. */
export const circulationTourActivities = atlasTourIds
  .filter(isCirculationTour)
  .map((id) => ({
    title: atlasTours[id].title,
    href: `/atlas?mode=guided&tour=${id}`,
    references: [...circulationTourReferences],
    editorial: atlasTours[id].editorial ?? circulationTourEditorial,
  }));

export function atlasTourPosition(tour: AtlasTourId, selected?: string) {
  return atlasTours[tour].stops.findIndex(
    (stop) =>
      stop.mesh === selected ||
      stop.choices?.some((choice) => choice.mesh === selected),
  );
}
