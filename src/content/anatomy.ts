import manifest from "@/content/generated/anatomy-meshes.json";
import type { EditorialRecord, Reference } from "@/lib/editorial";

const source: Reference = {
  title: "BodyParts3D",
  source: "Database Center for Life Science",
  url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html",
  published: "2025-02-27",
  accessed: "2026-11-23",
  note: "Geometry is the BodyParts3D 4.0 IS-A release, 99% polygon reduction, used under CC BY 4.0.",
};

const mitsuhashi: Reference = {
  title: "BodyParts3D: 3D structure database for anatomical concepts",
  source: "Mitsuhashi N, et al. Nucleic Acids Research",
  url: "https://doi.org/10.1093/nar/gkn613",
  published: "2009",
};

const openstax: Reference = {
  title: "Anatomy and Physiology 2e, The Lungs",
  source: "OpenStax",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs",
  accessed: "2026-11-23",
};

const heartAnatomy: Reference = {
  title: "Anatomy and Physiology 2e, Heart Anatomy",
  source: "OpenStax",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy",
  accessed: "2026-11-30",
};

const cardiacCycle: Reference = {
  title: "Anatomy and Physiology 2e, Cardiac Cycle",
  source: "OpenStax",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle",
  accessed: "2026-11-30",
};

const cardiacPhysiology: Reference = {
  title: "Anatomy and Physiology 2e, Cardiac Physiology",
  source: "OpenStax",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology",
  accessed: "2026-11-30",
};

const bloodFlow: Reference = {
  title:
    "Anatomy and Physiology 2e, Blood Flow, Blood Pressure, and Resistance",
  source: "OpenStax",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance",
  accessed: "2026-11-30",
};

const circulatoryPathways: Reference = {
  title: "Anatomy and Physiology 2e, Circulatory Pathways",
  source: "OpenStax",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways",
  accessed: "2026-11-30",
};

const nhlbiBloodFlow: Reference = {
  title: "How the Heart Works: How Blood Flows through the Heart",
  source: "National Heart, Lung, and Blood Institute, NIH",
  url: "https://www.nhlbi.nih.gov/health/heart/blood-flow",
  published: "2025-06-25",
  accessed: "2026-11-30",
};

const pulmonaryBloodSupply: Reference = {
  ...openstax,
  accessed: "2026-11-30",
};

const identityEditorial: EditorialRecord = {
  status: "clinical_review_required",
  version: 1,
  contentClass: "anatomy_identity",
  author: "Lung Learn editorial desk",
  reviewer: null,
  reviewedOn: null,
  publishedOn: null,
  corrections: [],
};

const teachingEditorial: EditorialRecord = {
  status: "clinical_review_required",
  version: 1,
  contentClass: "clinical_education",
  author: "Lung Learn editorial desk",
  reviewer: null,
  reviewedOn: null,
  publishedOn: null,
  corrections: [],
};

export type AnatomyRecord = {
  id: string;
  name: string;
  synonyms: string[];
  latin: string | null;
  system: string;
  layers: string[];
  mesh: string | null;
  sex: "male" | "female" | "not-applicable";
  fma: string | null;
  uberon: string | null;
  location: string;
  relationships: string[];
  composition: string | null;
  function: string | null;
  arterial: string | null;
  venous: string | null;
  innervation: string | null;
  lymphatic: string | null;
  diseases: string[];
  clinical: string | null;
  respiratoryRelevance: string | null;
  related: string[];
  references: Reference[];
  editorial: EditorialRecord;
  geometryNote: string;
  triangles: number | null;
  clusterMillimeters: number | null;
};

type Mesh = (typeof manifest.meshes)[number];

const lobes: Record<string, string> = {
  "fma-68211":
    "Right upper lobe, apical segment. The conventional name is the apical segmental bronchus.",
  "fma-68213": "Right upper lobe, posterior segment.",
  "fma-68212": "Right upper lobe, anterior segment.",
  "fma-68216": "Right lower lobe, superior segment.",
  "fma-68218": "Right lower lobe, medial basal segment.",
  "fma-68220": "Right lower lobe, lateral basal segment.",
  "fma-68221": "Right lower lobe, posterior basal segment.",
  "fma-68321": "Right lower lobe, anterior basal segment.",
  "fma-68223":
    "Left upper lobe, apical portion. On the left, the apical and posterior bronchi are often discussed together as the apicoposterior segment; this dataset keeps a separate mesh.",
  "fma-68225": "Left upper lobe, posterior portion.",
  "fma-68222": "Left upper lobe, anterior segment.",
  "fma-68226": "Lingula of the left upper lobe, superior division.",
  "fma-68227": "Lingula of the left upper lobe, inferior division.",
  "fma-68228": "Left lower lobe, superior segment.",
  "fma-68230":
    "Left lower lobe, medial basal segment. This segment is small and variable.",
  "fma-68232": "Left lower lobe, lateral basal segment.",
  "fma-68233": "Left lower lobe, posterior basal segment.",
  "fma-68231": "Left lower lobe, anterior basal segment.",
};

function geometryNote(mesh: Mesh): string {
  const base =
    "Adult male reference mesh from BodyParts3D. It is one person's modeled anatomy, not every normal variant.";
  if (!mesh.clusterMillimeters) return base;
  return `${base} Lung Learn clustered vertices on a ${mesh.clusterMillimeters} mm grid because the source mesh was very dense (${mesh.sourceTriangles.toLocaleString("en-US")} triangles to ${mesh.triangles.toLocaleString("en-US")}). Borders are approximate at that scale.`;
}

function fromMesh(mesh: Mesh): AnatomyRecord {
  const segment = lobes[mesh.id];
  const teaching =
    Boolean(segment) ||
    [
      "fma-7394",
      "fma-7396",
      "fma-68418",
      "fma-13295",
      "fma-55130",
      "fma-9615",
      "fma-55099",
    ].includes(mesh.id);
  return {
    id: mesh.id,
    name: mesh.name,
    synonyms: [],
    latin: null,
    system: mesh.system,
    layers: mesh.layers,
    mesh: mesh.mesh,
    sex: "male",
    fma: mesh.fma,
    uberon: mesh.id === "fma-7394" ? "UBERON:0003126" : null,
    location:
      segment ??
      `This record is the BodyParts3D structure named “${mesh.sourceName}.”`,
    relationships: segment
      ? ["Part of the tracheobronchial tree in the adult male reference."]
      : [],
    composition: null,
    function: null,
    arterial: null,
    venous: null,
    innervation: null,
    lymphatic: null,
    diseases: [],
    clinical: null,
    respiratoryRelevance: segment
      ? "Segmental bronchi matter when a therapist or physician talks about lobar collapse, foreign-body location, or postural drainage. The segment name is not a diagnosis."
      : null,
    related: [],
    references: teaching
      ? [source, mitsuhashi, openstax]
      : [source, mitsuhashi],
    editorial: teaching ? teachingEditorial : identityEditorial,
    geometryNote: geometryNote(mesh),
    triangles: mesh.triangles,
    clusterMillimeters: mesh.clusterMillimeters,
  };
}

const meshRecords = manifest.meshes.map(fromMesh);

const textRecords: AnatomyRecord[] = [
  {
    id: "text-lung",
    name: "Lungs",
    synonyms: ["Right lung", "Left lung"],
    latin: "Pulmo",
    system: "respiratory",
    layers: ["respiratory", "organs"],
    mesh: null,
    sex: "not-applicable",
    fma: null,
    uberon: null,
    location:
      "The lungs fill most of the thoracic cavity, one on each side of the mediastinum, resting on the diaphragm.",
    relationships: [
      "The right lung usually has three lobes. The left lung usually has two lobes and a cardiac notch.",
      "The hilum carries the bronchus, pulmonary vessels, bronchial vessels, lymphatics, and nerves.",
    ],
    composition:
      "Spongy, elastic organs made of airways, vessels, lymphatics, and connective tissue. The gas-exchange surface is the alveolar region.",
    function:
      "They ventilate alveoli and provide the surface where oxygen and carbon dioxide move between air and blood.",
    arterial:
      "Pulmonary arteries carry mixed-venous blood to the alveolar capillaries. Bronchial arteries supply the airway walls.",
    venous:
      "Pulmonary veins return oxygenated blood to the left atrium. Bronchial venous blood returns by bronchial and pulmonary routes.",
    innervation:
      "Pulmonary plexus, with vagal parasympathetic fibers and sympathetic fibers from the thoracic sympathetic trunk.",
    lymphatic:
      "Superficial and deep lymphatic plexuses drain toward hilar nodes.",
    diseases: ["asthma", "copd", "pneumonia", "pulmonary-edema", "ards"],
    clinical:
      "Lobar anatomy explains why collapse and infection often respect fissures. It does not tell you which lobe is involved in a particular person without an image or an exam.",
    respiratoryRelevance:
      "Therapists use lobe and segment language when they assess breath sounds, chest images, and airway clearance.",
    related: [
      "fma-7394",
      "fma-7396",
      "fma-68418",
      "text-pleura",
      "text-alveolus",
    ],
    references: [openstax, source],
    editorial: teachingEditorial,
    geometryNote:
      "BodyParts3D's adult male release used here includes the trachea and bronchial tree but not a lung-parenchyma mesh. Lung Learn does not invent one.",
    triangles: null,
    clusterMillimeters: null,
  },
  {
    id: "text-alveolus",
    name: "Pulmonary alveoli",
    synonyms: ["Alveolus", "Alveolar sac region"],
    latin: null,
    system: "respiratory",
    layers: ["respiratory"],
    mesh: null,
    sex: "not-applicable",
    fma: null,
    uberon: null,
    location:
      "Microscopic air spaces at the end of the respiratory bronchioles, clustered into alveolar sacs.",
    relationships: [
      "An alveolus shares walls with its neighbors. The shared wall is the interalveolar septum, which contains capillaries.",
    ],
    composition:
      "A thin epithelium, a fused basement-membrane region, and capillary endothelium. Type II cells produce surfactant.",
    function:
      "This is the usual site of oxygen and carbon dioxide exchange. It is not a structure you can see on the gross thoracic model.",
    arterial: "Pulmonary capillary blood.",
    venous: "Blood leaves by pulmonary venules.",
    innervation: null,
    lymphatic: null,
    diseases: ["emphysema", "ards", "pulmonary-edema", "pneumonia"],
    clinical:
      "Flooding, collapse, or destruction of alveoli lowers the surface available for gas exchange. The blood gas shows the result. It does not, by itself, name the disease.",
    respiratoryRelevance:
      "Surfactant, shunt, and diffusion are taught from this structure. A ventilator setting is not a treatment of the drawing.",
    related: ["text-lung", "text-pleura"],
    references: [openstax],
    editorial: teachingEditorial,
    geometryNote:
      "No microscopic reconstruction is bundled. The figure on this page is a schematic diagram, drawn as simple geometry so the relationships can be discussed. It is not a micrograph and it is not to scale with the thoracic model.",
    triangles: null,
    clusterMillimeters: null,
  },
  {
    id: "text-pleura",
    name: "Pleura",
    synonyms: ["Visceral pleura", "Parietal pleura"],
    latin: null,
    system: "respiratory",
    layers: ["respiratory"],
    mesh: null,
    sex: "not-applicable",
    fma: null,
    uberon: null,
    location:
      "The visceral pleura covers the lung. The parietal pleura lines the thoracic wall, diaphragm, and mediastinum. The pleural cavity between them is a potential space with a small amount of fluid.",
    relationships: [
      "The pleural pressure is normally slightly negative relative to the atmosphere, which keeps the lung expanded.",
    ],
    composition: "Serous membranes.",
    function:
      "They let the lung slide against the chest wall and transmit chest-wall motion to the lung.",
    arterial: null,
    venous: null,
    innervation:
      "The parietal pleura is sensitive. The visceral pleura has little pain sensation. Irritation of the parietal pleura can cause sharp pain with breathing.",
    lymphatic: null,
    diseases: ["pleural-effusion", "pneumothorax"],
    clinical:
      "Air or fluid in the pleural space uncouples the chest wall from the lung. The size and the pressure determine how urgent that is. A diagram cannot measure either.",
    respiratoryRelevance:
      "Therapists recognize the signs of pneumothorax and effusion and the effect of positive pressure on a pleural air leak. Recognition is not the same as a decision to place a chest tube.",
    related: ["text-lung", "fma-13295"],
    references: [openstax],
    editorial: teachingEditorial,
    geometryNote:
      "The bundled BodyParts3D subset does not include a pleural mesh. None was added.",
    triangles: null,
    clusterMillimeters: null,
  },
  {
    id: "text-carina",
    name: "Carina",
    synonyms: ["Tracheal carina"],
    latin: "Carina tracheae",
    system: "respiratory",
    layers: ["respiratory"],
    mesh: null,
    sex: "not-applicable",
    fma: null,
    uberon: null,
    location:
      "The ridge at the distal trachea where it divides into the right and left main bronchi. It is a landmark inside the airway, not a separate organ.",
    relationships: [
      "The right main bronchus leaves the trachea at a shallower angle than the left, which is why aspirated material more often enters the right side. That tendency is not a certainty in every person.",
    ],
    composition: "Cartilage and mucosa of the airway bifurcation.",
    function:
      "It marks the split of the trachea. Sensitive mucosa here produces a strong cough.",
    arterial: null,
    venous: null,
    innervation: null,
    lymphatic: null,
    diseases: [],
    clinical:
      "Endotracheal tube depth is judged partly by where the tip sits relative to the carina on a radiograph or by bronchoscopy. A tube that enters a main bronchus ventilates one lung.",
    respiratoryRelevance:
      "Airway management teaching uses the carina as the landmark for tube position. This page does not give a centimeter depth that is safe for every person.",
    related: ["fma-7394", "fma-7396", "fma-68418"],
    references: [openstax, source],
    editorial: teachingEditorial,
    geometryNote:
      "BodyParts3D models the trachea and both main bronchi. It does not isolate the carina as its own mesh. Use those three structures together.",
    triangles: null,
    clusterMillimeters: null,
  },
];

type CirculationTeaching = Pick<
  AnatomyRecord,
  "location" | "relationships" | "function" | "respiratoryRelevance" | "related"
> &
  Partial<AnatomyRecord>;

/** Teaching was source-checked, not clinically approved. Geometry stays unchanged. */
function circulationTeaching(
  details: CirculationTeaching,
  references: Reference[],
): Partial<AnatomyRecord> {
  return {
    ...details,
    references: [source, mitsuhashi, ...references],
    editorial: {
      ...teachingEditorial,
      version: 2,
      corrections: [
        {
          on: "2026-11-30",
          note: "Added source-verified circulation teaching and clarified the modeled structure's scope. Qualified clinical review is still required.",
        },
      ],
    },
  };
}

const chamberCavity =
  "This mesh represents the chamber's internal space, not its muscular wall. Heart valves, septa, papillary muscles and chordae tendineae are not separate meshes in this model.";

const pulmonaryVesselScope =
  "The mesh shows a named proximal vessel. Small intrapulmonary branches and the alveolar capillary network are not modeled.";

const cardiovascularOverlays: Record<string, Partial<AnatomyRecord>> = {
  "fma-11359": circulationTeaching(
    {
      synonyms: ["Right atrium", "RA", "Right atrial cavity"],
      location:
        "The internal space of the heart's right receiving chamber, above the right ventricle.",
      composition: chamberCavity,
      function:
        "Receives systemic venous blood and passes it through the tricuspid valve into the right ventricle.",
      relationships: [
        "The superior vena cava, inferior vena cava and coronary sinus empty into the right atrium. Those vessels and the tricuspid valve are not included as separate meshes.",
      ],
      respiratoryRelevance:
        "This is the start of the heart-to-lung route for blood returning from the body. Receiving blood is different from oxygenating it; gas exchange occurs in the lungs.",
      related: ["fma-9291", "fma-9465", "fma-8612", "text-alveolus"],
    },
    [nhlbiBloodFlow, heartAnatomy],
  ),
  "fma-9291": circulationTeaching(
    {
      synonyms: ["Right ventricle", "RV", "Right ventricular cavity"],
      location:
        "The internal space of the right pumping chamber, below the right atrium.",
      composition: chamberCavity,
      function:
        "Receives blood through the tricuspid valve and ejects it through the pulmonary valve into the pulmonary trunk.",
      relationships: [
        "Ventricular pressure must exceed pressure in the pulmonary trunk before the pulmonary valve opens for ejection.",
        "Resistance in the pulmonary circulation contributes to the load against which the right ventricle ejects blood.",
      ],
      respiratoryRelevance:
        "The right ventricle drives pulmonary blood flow. The cavity's displayed size does not measure contractility, pressure or stroke volume.",
      related: ["fma-11359", "fma-8612", "fma-9466", "text-lung"],
    },
    [cardiacCycle, cardiacPhysiology, bloodFlow],
  ),
  "fma-9465": circulationTeaching(
    {
      synonyms: ["Left atrium", "LA", "Left atrial cavity"],
      location:
        "The internal space of the left receiving chamber, above the left ventricle.",
      composition: chamberCavity,
      function:
        "Receives blood from the pulmonary veins and passes it through the mitral valve into the left ventricle.",
      relationships: [
        "Four pulmonary veins normally return blood from the lungs to this chamber. Their openings vary between people.",
      ],
      respiratoryRelevance:
        "Follow pulmonary venous blood here after gas exchange, then into the left ventricle. The mesh cannot show oxygen saturation or filling pressure.",
      related: ["fma-49914", "fma-49911", "fma-49916", "fma-49913", "fma-9466"],
    },
    [nhlbiBloodFlow, circulatoryPathways],
  ),
  "fma-9466": circulationTeaching(
    {
      synonyms: ["Left ventricle", "LV", "Left ventricular cavity"],
      location:
        "The internal space of the left pumping chamber, below the left atrium.",
      composition: chamberCavity,
      function:
        "Ejects blood through the aortic valve into the aorta for systemic circulation. Neither the aorta nor the valve is a separate mesh here.",
      relationships: [
        "Cardiac output is the volume pumped by one ventricle per minute: heart rate multiplied by stroke volume. Do not add the two ventricles' outputs together.",
      ],
      respiratoryRelevance:
        "Blood oxygenation and blood flow both matter for oxygen delivery. This static cavity does not measure cardiac output or ejection fraction.",
      related: [
        "fma-9465",
        "fma-9291",
        "fma-3855",
        "fma-3802",
        "text-alveolus",
      ],
    },
    [cardiacPhysiology, nhlbiBloodFlow],
  ),
  "fma-8612": circulationTeaching(
    {
      location:
        "The large vessel leaving the right ventricle before it divides into the right and left pulmonary arteries.",
      composition: pulmonaryVesselScope,
      function:
        "Carries blood from the right ventricle toward both lungs before gas exchange.",
      relationships: [
        "The pulmonary valve lies between the right ventricle and pulmonary trunk; the valve is not modeled.",
        "The trunk divides into two pulmonary arteries, rather than emptying directly into the left atrium.",
      ],
      respiratoryRelevance:
        "An artery is named for carrying blood away from the heart, not for its oxygen content. Blood here normally has less oxygen than pulmonary venous blood.",
      related: ["fma-9291", "fma-50872", "fma-50873", "text-alveolus"],
    },
    [circulatoryPathways, pulmonaryBloodSupply],
  ),
  "fma-50872": circulationTeaching(
    {
      synonyms: ["RPA"],
      location:
        "The right-sided branch of the pulmonary trunk, traveling toward the right lung.",
      composition: pulmonaryVesselScope,
      function:
        "Supplies the right pulmonary circulation before blood reaches the gas-exchange capillaries.",
      relationships: [
        "Pulmonary arteries branch alongside the bronchi within the lungs. Air travels inside bronchi; blood travels inside vessels.",
      ],
      respiratoryRelevance:
        "Ventilation brings air to alveoli; perfusion brings blood to them. Seeing an artery next to an airway does not establish that either is functioning normally.",
      related: [
        "fma-8612",
        "fma-68418",
        "fma-49914",
        "fma-49911",
        "text-alveolus",
      ],
    },
    [pulmonaryBloodSupply, circulatoryPathways],
  ),
  "fma-50873": circulationTeaching(
    {
      synonyms: ["LPA"],
      location:
        "The left-sided branch of the pulmonary trunk, traveling toward the left lung.",
      composition: pulmonaryVesselScope,
      function:
        "Supplies the left pulmonary circulation before blood reaches the gas-exchange capillaries.",
      relationships: [
        "The left pulmonary artery and left main bronchus lead toward the same lung but carry different materials: blood and air.",
      ],
      respiratoryRelevance:
        "The route continues through smaller vessels to alveolar capillaries, then returns through pulmonary veins. Those microscopic connections are not visible in this model.",
      related: [
        "fma-8612",
        "fma-7396",
        "fma-49916",
        "fma-49913",
        "text-alveolus",
      ],
    },
    [pulmonaryBloodSupply, circulatoryPathways],
  ),
  "fma-49914": circulationTeaching(
    {
      synonyms: ["RSPV"],
      location:
        "One of the two named right pulmonary veins in this reference, returning toward the left atrium.",
      composition: pulmonaryVesselScope,
      function:
        "Returns blood from the right lung after pulmonary capillary gas exchange.",
      relationships: [
        "The right inferior pulmonary vein is the other modeled right-sided pulmonary vein.",
      ],
      respiratoryRelevance:
        "Pulmonary veins carry blood toward the heart. Their blood normally contains more oxygen than blood in the pulmonary arteries.",
      related: ["fma-9465", "fma-49911", "fma-50872", "text-alveolus"],
    },
    [circulatoryPathways, pulmonaryBloodSupply],
  ),
  "fma-49911": circulationTeaching(
    {
      synonyms: ["RIPV"],
      location:
        "The inferior of the two named right pulmonary veins in this reference.",
      composition: pulmonaryVesselScope,
      function:
        "Returns pulmonary venous blood from the right lung to the left atrium.",
      relationships: [
        "Together with the right superior pulmonary vein, it forms the modeled right-sided return to the left atrium.",
      ],
      respiratoryRelevance:
        "Blood reaches this vein after passing through gas-exchange capillaries. Its position is an anatomical landmark, not a measurement of regional oxygenation.",
      related: ["fma-9465", "fma-49914", "fma-50872", "text-lung"],
    },
    [circulatoryPathways, pulmonaryBloodSupply],
  ),
  "fma-49916": circulationTeaching(
    {
      synonyms: ["LSPV"],
      location:
        "One of the two named left pulmonary veins in this reference, returning toward the left atrium.",
      composition: pulmonaryVesselScope,
      function:
        "Returns blood from the left lung after pulmonary capillary gas exchange.",
      relationships: [
        "The left inferior pulmonary vein is the other modeled left-sided pulmonary vein.",
      ],
      respiratoryRelevance:
        "Compare this returning vessel with the left pulmonary artery. The direction relative to the heart distinguishes vein from artery.",
      related: ["fma-9465", "fma-49913", "fma-50873", "text-alveolus"],
    },
    [circulatoryPathways, pulmonaryBloodSupply],
  ),
  "fma-49913": circulationTeaching(
    {
      synonyms: ["LIPV"],
      location:
        "The inferior of the two named left pulmonary veins in this reference.",
      composition: pulmonaryVesselScope,
      function:
        "Returns pulmonary venous blood from the left lung to the left atrium.",
      relationships: [
        "Together with the left superior pulmonary vein, it forms the modeled left-sided return to the left atrium.",
      ],
      respiratoryRelevance:
        "Pulmonary venous return connects lung gas exchange with left-heart filling. This reference shows the vessel's shape, not a pressure waveform or flow measurement.",
      related: ["fma-9465", "fma-49916", "fma-50873", "text-lung"],
    },
    [circulatoryPathways, pulmonaryBloodSupply],
  ),
  "fma-3855": circulationTeaching(
    {
      name: "Left coronary artery (main trunk)",
      synonyms: [
        "Left main coronary artery",
        "LMCA",
        "Trunk of left coronary artery",
      ],
      location:
        "The initial left coronary segment arising from the aorta, before its major branches.",
      function:
        "Supplies the coronary circulation of the heart muscle, rather than carrying blood to the lungs.",
      relationships: [
        "Its major branches include the anterior interventricular artery (LAD) and circumflex artery. The circumflex and aorta are not modeled here.",
      ],
      respiratoryRelevance:
        "The myocardium needs its own oxygen supply. Oxygenated blood inside a chamber is not a substitute for coronary blood flow to the muscle.",
      related: ["fma-74912", "fma-3802", "fma-9466"],
    },
    [heartAnatomy, nhlbiBloodFlow],
  ),
  "fma-74912": circulationTeaching(
    {
      name: "Left anterior descending artery (modeled segment)",
      synonyms: [
        "LAD",
        "Anterior interventricular artery",
        "Trunk of anterior interventricular branch of left coronary artery",
      ],
      location:
        "A branch of the left coronary artery following the anterior interventricular groove, between the ventricles.",
      function:
        "Delivers coronary blood to parts of the ventricular myocardium and interventricular septum.",
      relationships: [
        "The source includes the named trunk segment, not a complete map of its smaller branches or supply territories.",
      ],
      respiratoryRelevance:
        "This is a coronary vessel, distinct from the pulmonary arteries. The static mesh does not identify coronary narrowing or myocardial ischemia.",
      related: ["fma-3855", "fma-9466", "fma-9291"],
    },
    [heartAnatomy, nhlbiBloodFlow],
  ),
  "fma-3802": circulationTeaching(
    {
      name: "Right coronary artery (main trunk)",
      synonyms: ["RCA", "Trunk of right coronary artery"],
      location:
        "The initial right coronary segment arising from the aorta and following the coronary groove.",
      function:
        "Supplies coronary branches to the right atrium and portions of the ventricles.",
      relationships: [
        "Coronary supply patterns vary. This single reference segment is not a complete coronary tree.",
      ],
      respiratoryRelevance:
        "Coronary perfusion supplies the muscle that pumps pulmonary and systemic blood. Vessel size in this reference cannot establish how much blood a patient's heart receives.",
      related: ["fma-3855", "fma-11359", "fma-9291"],
    },
    [heartAnatomy, nhlbiBloodFlow],
  ),
};

const overlays: Record<string, Partial<AnatomyRecord>> = {
  ...cardiovascularOverlays,
  "fma-7394": {
    synonyms: ["Windpipe"],
    latin: "Trachea",
    location:
      "A midline airway in the neck and superior mediastinum, from the cricoid cartilage to the bronchial split.",
    relationships: [
      "It lies anterior to the esophagus.",
      "About 16 to 20 C-shaped cartilages keep it open. The posterior wall is membranous.",
    ],
    composition:
      "Cartilage, smooth muscle, and a mucosa with cilia and mucus-producing cells.",
    function: "It conducts air. It does not exchange gas.",
    respiratoryRelevance:
      "This is the landing zone for an endotracheal tube and the structure a tracheostomy enters below the larynx. Length varies. A standard insertion depth is not in this record.",
    related: ["fma-9615", "fma-7396", "fma-68418", "text-carina", "fma-7131"],
    clinical:
      "Obstruction, malposition of a tube, and injury from pressure are the problems therapists watch for. The mesh shows shape, not a safe cuff pressure.",
  },
  "fma-7396": {
    synonyms: ["Left mainstem bronchus"],
    location:
      "From the tracheal bifurcation to the left lobar bronchi. It is longer and more horizontal than the right main bronchus.",
    respiratoryRelevance:
      "A tube or a foreign body that enters this bronchus ventilates only the left lung. The angle makes that less common than right-sided entry, not impossible.",
    related: ["fma-7394", "fma-68418", "text-carina"],
  },
  "fma-68418": {
    name: "Right main bronchus",
    synonyms: ["Right mainstem bronchus", "Right main bronchus proper"],
    location:
      "From the tracheal bifurcation into the right lung. It is wider, shorter, and more vertical than the left.",
    respiratoryRelevance:
      "Aspirated material and a deep endotracheal tube preferentially follow this path. Preferentially is not always.",
    related: ["fma-7394", "fma-7396", "text-carina"],
  },
  "fma-13295": {
    synonyms: ["Thoracoabdominal diaphragm"],
    location:
      "The dome-shaped muscle separating the thorax from the abdomen. The right dome sits a little higher than the left because of the liver.",
    composition: "Skeletal muscle and a central tendon.",
    function:
      "It is the main muscle of quiet inspiration. As it contracts, the dome descends, thoracic volume rises, and alveolar pressure falls below atmospheric pressure.",
    innervation:
      "The phrenic nerves, from cervical roots C3, C4, and C5. BodyParts3D's bundled subset does not include a phrenic-nerve mesh.",
    respiratoryRelevance:
      "Fatigue, weakness, or a high spinal injury changes the breathing pattern. Accessory muscles and paradoxical abdominal motion are the bedside clues. The animation of this mesh, when used, is a simplified excursion, not a measured tidal volume.",
    related: ["text-lung", "text-pleura", "fma-9756"],
    clinical:
      "A paralyzed hemidiaphragm elevates on the affected side. Fluoroscopy or ultrasound makes that call. This model cannot.",
  },
  "fma-55130": {
    name: "Epiglottis",
    location:
      "A cartilage at the entrance of the larynx, attached near the thyroid cartilage and projecting up behind the tongue.",
    function:
      "It helps protect the laryngeal inlet during swallowing. It is not a lid that hermetically seals the airway in every swallow.",
    respiratoryRelevance:
      "Swelling here, classically from infection or a burn, can obstruct the airway quickly. Examination of a swollen epiglottis is a specialist procedure, not a casual look with a tongue blade.",
    related: ["fma-55099", "fma-9615"],
  },
  "fma-9615": {
    location:
      "A complete ring of cartilage below the thyroid cartilage. It is the only complete cartilaginous ring in the airway and the inferior border of the larynx.",
    respiratoryRelevance:
      "A tracheostomy is placed below this cartilage. Injury or swelling at the cricoid narrows the airway because the ring cannot expand.",
    related: ["fma-7394", "fma-55099", "fma-55130"],
  },
  "fma-55099": {
    location:
      "The largest laryngeal cartilage, forming the anterior laryngeal prominence.",
    function:
      "It shields the vocal folds and gives the vocal ligaments and intrinsic muscles something to attach to.",
    related: ["fma-55130", "fma-9615", "fma-55245", "fma-55246"],
  },
};

export const anatomyManifest = manifest;

export const anatomyRecords: AnatomyRecord[] = [
  ...meshRecords.map((record) => ({
    ...record,
    ...overlays[record.id],
    references: overlays[record.id]?.references ?? record.references,
  })),
  ...textRecords,
];

export function getAnatomy(id: string): AnatomyRecord | undefined {
  return anatomyRecords.find((record) => record.id === id);
}

export function anatomyByLayer(layer: string): AnatomyRecord[] {
  return anatomyRecords.filter((record) => record.layers.includes(layer));
}
