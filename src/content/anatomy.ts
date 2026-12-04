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

const airwayAnatomy: Reference = {
  title:
    "Anatomy and Physiology 2e, Organs and Structures of the Respiratory System",
  source: "OpenStax",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system",
  accessed: "2026-12-03",
  note: "Laryngeal landmarks, conducting airways, and the transition to the alveolar region.",
};

const breathingMechanics: Reference = {
  title: "Anatomy and Physiology 2e, The Process of Breathing",
  source: "OpenStax",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing",
  accessed: "2026-12-03",
  note: "Diaphragm movement and the pressure differences that drive quiet breathing.",
};

const tracheobronchialAnatomy: Reference = {
  title: "Anatomy, Thorax, Tracheobronchial Tree",
  source: "StatPearls, NCBI Bookshelf",
  url: "https://www.ncbi.nlm.nih.gov/books/NBK556044/",
  accessed: "2026-12-03",
  note: "Anatomical relations of the trachea, carina, and main bronchi.",
};

const airwayPlacement: Reference = {
  title: "Tracheal intubation",
  source: "Merck Manual Professional Edition",
  url: "https://www.merckmanuals.com/professional/critical-care-medicine/respiratory-arrest/tracheal-intubation",
  accessed: "2026-12-03",
  note: "Adult endotracheal tube position and inadvertent mainstem intubation.",
};

const foreignBodyAspiration: Reference = {
  title: "Foreign body aspiration in adult airways: therapeutic approach",
  source: "Hewlett et al., Journal of Thoracic Disease",
  url: "https://doi.org/10.21037/jtd.2017.06.137",
  published: "2017",
  accessed: "2026-12-03",
  note: "Bronchial distribution of aspirated objects and their effect on airway patency in adults.",
};

const airBloodBarrier: Reference = {
  title: "Blood-air barrier",
  source: "National Library of Medicine, MeSH",
  url: "https://www.ncbi.nlm.nih.gov/mesh/D015824",
  accessed: "2026-12-03",
  note: "The tissue layers separating alveolar air from capillary blood.",
};

const diaphragmMotion: Reference = {
  title: "Elevated Hemidiaphragm",
  source: "StatPearls, NCBI Bookshelf",
  url: "https://www.ncbi.nlm.nih.gov/books/NBK559255/",
  accessed: "2026-12-03",
  note: "Phrenic innervation and evaluation of diaphragmatic movement.",
};

const pleuralDisorders: Reference = {
  title: "Overview of pleural and mediastinal disorders",
  source: "Merck Manual",
  url: "https://www.merckmanuals.com/home/lung-and-airway-disorders/pleural-and-mediastinal-disorders/overview-of-pleural-and-mediastinal-disorders",
  accessed: "2026-12-03",
  note: "Pneumothorax, pleural effusion, and their effects on lung expansion.",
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

function correctedAnatomy(note: string): EditorialRecord {
  return {
    ...teachingEditorial,
    version: 2,
    corrections: [{ on: "2026-12-03", note }],
  };
}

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
    "BodyParts3D adult male reference, built from MRI data and anatomical modeling.";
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
      ? [airwayAnatomy, source, mitsuhashi]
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
      "The alveolar surfaces let oxygen enter the blood and carbon dioxide leave it. Ventilation renews the air in the alveoli.",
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
      "Fissures separate the lobes. Knowing their location helps therapists describe where they hear breath sounds or see changes on chest imaging.",
    respiratoryRelevance:
      "Therapists use lobe and segment language when they assess breath sounds, chest images, and airway clearance.",
    related: [
      "fma-7394",
      "fma-7396",
      "fma-68418",
      "text-pleura",
      "text-alveolus",
    ],
    references: [openstax, airwayAnatomy, source],
    editorial: correctedAnatomy(
      "Distinguished alveolar ventilation from gas exchange and narrowed the clinical context to lobe localization.",
    ),
    geometryNote:
      "The bundled BodyParts3D model shows the trachea and selected bronchial branches. Lung tissue and lobe surfaces are outside its coverage.",
    triangles: null,
    clusterMillimeters: null,
  },
  {
    id: "text-alveolus",
    name: "Pulmonary alveoli",
    synonyms: ["Alveoli", "Alveolus"],
    latin: null,
    system: "respiratory",
    layers: ["respiratory"],
    mesh: null,
    sex: "not-applicable",
    fma: null,
    uberon: null,
    location:
      "Microscopic air spaces in the gas-exchanging parts of the lungs. Alveoli open off respiratory bronchioles and alveolar ducts and form clusters called alveolar sacs.",
    relationships: [
      "An alveolus shares walls with its neighbors. The shared wall is the interalveolar septum, which contains capillaries.",
    ],
    composition:
      "The air–blood barrier includes thin type I alveolar cells and the capillary endothelium, along with their supporting basement membranes. Type II alveolar cells make surfactant, which lowers surface tension.",
    function:
      "Oxygen diffuses from alveolar air into capillary blood, and carbon dioxide diffuses in the opposite direction.",
    arterial:
      "Small branches of the pulmonary arteries feed the alveolar capillaries.",
    venous:
      "Pulmonary venules drain the alveolar capillaries toward the pulmonary veins.",
    innervation: null,
    lymphatic: null,
    diseases: ["emphysema", "ards", "pulmonary-edema", "pneumonia"],
    clinical: null,
    respiratoryRelevance: null,
    related: ["text-lung", "text-pleura"],
    references: [airwayAnatomy, airBloodBarrier, pulmonaryBloodSupply],
    editorial: correctedAnatomy(
      "Specified where alveoli open, identified the air–blood barrier, and clarified pulmonary capillary inflow and outflow.",
    ),
    geometryNote:
      "The figure is a schematic of alveolar air and its adjacent capillary. Its proportions are illustrative. Alveoli are outside the coverage of the thoracic 3D model.",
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
      "During quiet spontaneous breathing, pressure in the pleural space is lower than pressure inside the alveoli. This difference helps keep the lung expanded.",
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
      "Air in the pleural space is called a pneumothorax. Excess fluid there is called a pleural effusion. Either can limit expansion of the affected lung.",
    respiratoryRelevance: null,
    related: ["text-lung", "fma-13295"],
    references: [openstax, breathingMechanics, pleuralDisorders],
    editorial: correctedAnatomy(
      "Clarified the pressure difference across the lung and distinguished pleural air from excess fluid.",
    ),
    geometryNote:
      "This is a text record. Pleural surfaces are outside the bundled model’s coverage.",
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
      "The ridge inside the lower trachea at the split into the right and left main bronchi.",
    relationships: [
      "The right main bronchus generally takes a more vertical path than the left. In adults, aspirated objects lodge more often in the right bronchial tree but can enter either side.",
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
      "On a chest radiograph, the carina is a landmark for assessing endotracheal tube position. A tube that advances into one main bronchus can leave the opposite lung underventilated.",
    respiratoryRelevance: null,
    related: ["fma-7394", "fma-7396", "fma-68418"],
    references: [
      airwayAnatomy,
      tracheobronchialAnatomy,
      airwayPlacement,
      foreignBodyAspiration,
      source,
    ],
    editorial: correctedAnatomy(
      "Specified the right bronchus orientation and clarified mainstem tube malposition.",
    ),
    geometryNote:
      "Select the trachea and main bronchi in 3D to locate the bifurcation. This text record describes the internal carinal ridge.",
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
    function: "It carries air between the larynx and main bronchi.",
    respiratoryRelevance: null,
    related: ["fma-9615", "fma-7396", "fma-68418", "text-carina", "fma-7131"],
    clinical:
      "An endotracheal tube sits in the trachea above the carina. The carina helps locate its tip on a chest radiograph.",
    references: [
      airwayAnatomy,
      tracheobronchialAnatomy,
      airwayPlacement,
      source,
      mitsuhashi,
    ],
    editorial: correctedAnatomy(
      "Clarified the trachea’s function and its relationship to the endotracheal tube tip and carina.",
    ),
  },
  "fma-7396": {
    synonyms: ["Left mainstem bronchus", "Left primary bronchus"],
    location:
      "From the tracheal bifurcation to the left lobar bronchi. It is longer and more horizontal than the right main bronchus.",
    function: "It carries air from the trachea into the left lung.",
    clinical:
      "An endotracheal tube advanced into the left main bronchus can leave the right lung underventilated. An aspirated object can instead obstruct airflow to the left lung.",
    related: ["fma-7394", "fma-68418", "text-carina"],
    references: [
      tracheobronchialAnatomy,
      airwayPlacement,
      foreignBodyAspiration,
      source,
      mitsuhashi,
    ],
    editorial: correctedAnatomy(
      "Distinguished endobronchial intubation from obstruction by an aspirated object.",
    ),
  },
  "fma-68418": {
    name: "Right main bronchus",
    synonyms: [
      "Right mainstem bronchus",
      "Right primary bronchus",
      "Right main bronchus proper",
    ],
    location:
      "From the tracheal bifurcation into the right lung. It is wider, shorter, and more vertical than the left.",
    function: "It carries air from the trachea into the right lung.",
    clinical:
      "In adults, a tube advanced past the carina more often enters the right main bronchus. Aspirated objects also lodge more often in the right bronchial tree, although either side can be involved.",
    related: ["fma-7394", "fma-7396", "text-carina"],
    geometryNote:
      "BodyParts3D labels this surface “right main bronchus proper.” Selected downstream branches are separate structures in the adult male reference.",
    references: [
      tracheobronchialAnatomy,
      airwayPlacement,
      foreignBodyAspiration,
      source,
      mitsuhashi,
    ],
    editorial: correctedAnatomy(
      "Separated the right-sided tendencies for tube malposition and adult aspiration and named the source model’s selected surface.",
    ),
  },
  "fma-13295": {
    synonyms: ["Thoracoabdominal diaphragm"],
    location:
      "This dome-shaped muscle separates the chest from the abdomen. The right half usually sits a little higher, with the liver beneath it.",
    composition: "Skeletal muscle and a central tendon.",
    function:
      "It is the main muscle of quiet inspiration. When it contracts, it descends, the chest expands, and alveolar pressure falls below atmospheric pressure so air flows in.",
    innervation: "The phrenic nerves arise from cervical roots C3 to C5.",
    respiratoryRelevance: null,
    related: ["text-lung", "text-pleura", "fma-9756"],
    clinical:
      "An elevated hemidiaphragm has several possible causes. Ultrasound or fluoroscopy can assess how that side moves during breathing.",
    references: [breathingMechanics, diaphragmMotion, source, mitsuhashi],
    editorial: correctedAnatomy(
      "Clarified normal right and left position and distinguished elevation from a diagnosis of diaphragm paralysis.",
    ),
    geometryNote:
      "The adult male reference shows the muscle and central tendon as one shape. Vertices were grouped on a 5 mm grid, so fine contours are approximate. Any demonstration of its motion represents direction of movement. Phrenic nerves are outside the bundled model’s coverage.",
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
