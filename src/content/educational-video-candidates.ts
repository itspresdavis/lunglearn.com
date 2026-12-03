// Editorial use only. The public catalog does not import candidate records.
export const VIDEO_CANDIDATE_STATES = [
  "discovered",
  "metadata-verified",
  "fully-viewed",
  "qualified-review-required",
  "approved",
  "withdrawn",
] as const;

type VideoCandidateState = (typeof VIDEO_CANDIDATE_STATES)[number];

type VideoCandidate = {
  youtubeId: string;
  title: string;
  creator: string;
  publisherPage: string | null;
  channelId: string | null;
  topic: string;
  audience: "Patient and caregiver" | "Student" | "Professional";
  uploadDate: string;
  discoveredOn: string;
  language: string | null;
  durationSeconds: number | null;
  captions: "unverified" | "verified" | "unavailable";
  embedAvailability: "unverified" | "verified" | "unavailable";
  state: VideoCandidateState;
  proposedPlacement?: { lessonId: string; afterBlockId: string };
  notes: string;
};

const nhlbi = "National Heart, Lung, and Blood Institute (NHLBI)";
const nhlbiVideos =
  "https://www.nhlbi.nih.gov/health-topics/education-and-awareness/lung-health/videos";
const lungAssociation = "American Lung Association";
const inhalerLibrary =
  "https://www.lung.org/lung-health-diseases/lung-disease-lookup/asthma/treatment/devices";
const oxygenLibrary =
  "https://www.lung.org/lung-health-diseases/lung-procedures-and-tests/oxygen-therapy/";
const inhalerNote =
  "Confirm the exact device and compare the current official instructions for use. A demonstration for one device cannot substitute for another device or personal training.";
const oxygenNote =
  "Check model-specific instructions and current safety guidance. The publisher discloses support from Three Lakes Partners.";

function discovered(
  youtubeId: string,
  title: string,
  creator: string,
  topic: string,
  uploadDate: string,
  notes: string,
  options: Partial<
    Pick<
      VideoCandidate,
      | "publisherPage"
      | "channelId"
      | "language"
      | "audience"
      | "proposedPlacement"
    >
  > = {},
): VideoCandidate {
  return {
    youtubeId,
    title,
    creator,
    topic,
    uploadDate,
    notes,
    audience: "Patient and caregiver",
    publisherPage: null,
    channelId: null,
    language: null,
    durationSeconds: null,
    captions: "unverified",
    embedAvailability: "unverified",
    state: "discovered",
    discoveredOn: "2026-12-03",
    ...options,
  };
}

export const educationalVideoCandidates: readonly VideoCandidate[] = [
  discovered(
    "dXHkCDohf70",
    "How Breathing Works",
    nhlbi,
    "Mechanics of breathing",
    "2023-08-11",
    "Check quiet-breath pressure and airflow sequence against the original lesson. The source page embeds this ID.",
    {
      audience: "Student",
      publisherPage: nhlbiVideos,
      proposedPlacement: {
        lessonId: "cardiopulmonary/mechanics-of-breathing",
        afterBlockId: "quiet-breath-pressure-gradient",
      },
    },
  ),
  discovered(
    "IwsljkMSVok",
    "Look Out For Your Lungs: 5 Steps to Keep Your Lungs Healthy",
    nhlbi,
    "Lung health",
    "2023-05-11",
    "Check audience, preventive claims and accessibility. The source page embeds this ID.",
    { publisherPage: nhlbiVideos },
  ),
  discovered(
    "R7ohY9fV9kg",
    "Learn About Asthma",
    nhlbi,
    "Asthma",
    "2022-04-19",
    "Compare statements about symptom patterns and treatment with current guidance. The source page embeds this ID.",
    { publisherPage: nhlbiVideos },
  ),
  discovered(
    "8XGL6N2PJLc",
    "How Asthma Affects Breathing",
    nhlbi,
    "Airway narrowing in asthma",
    "2023-04-27",
    "Check visual conventions and avoid inferring severity from a schematic. The source page embeds this ID.",
    { publisherPage: nhlbiVideos },
  ),
  discovered(
    "F49BsNiRxfg",
    "What is COPD?",
    nhlbi,
    "COPD",
    "2020-09-22",
    "Check current COPD diagnostic and treatment language. The source page embeds this ID.",
    { publisherPage: nhlbiVideos },
  ),
  discovered(
    "YT9JogDjKYQ",
    "How COPD Affects Breathing",
    nhlbi,
    "COPD mechanics",
    "2023-08-11",
    "Check the portrayal of obstruction and air trapping. The source page embeds this ID.",
    { publisherPage: nhlbiVideos },
  ),
  discovered(
    "IVmyl0eHI3U",
    "Learn About Spirometry (Lung Function Test)",
    nhlbi,
    "Lung testing",
    "2020-04-21",
    "Check whether the diagnostic explanation and advice align with current spirometry standards.",
  ),
  discovered(
    "EXJ279tpcQ4",
    "How to perform a spirometry test",
    lungAssociation,
    "Lung testing",
    "2022-10-14",
    "Check the maneuvers against current testing standards and confirm the patient-facing scope.",
  ),
  discovered(
    "TuzCfpeieFA",
    "Mastering Your Inhaler: Step-by-Step to Using a Spacer with a Metered-Dose Inhaler",
    lungAssociation,
    "Inhaler and spacer",
    "2025-07-22",
    inhalerNote,
    { publisherPage: inhalerLibrary },
  ),
  discovered(
    "sQUUJHzO-XQ",
    "How to Use a Metered-Dose Inhaler with a Valved Holding Chamber (Spacer)",
    lungAssociation,
    "Inhaler and spacer",
    "2022-10-04",
    inhalerNote,
    { publisherPage: inhalerLibrary },
  ),
  discovered(
    "nk3zIQRBGMY",
    "How to Use an Ellipta Dry Powder Inhaler",
    lungAssociation,
    "Dry powder inhaler",
    "2022-10-04",
    inhalerNote,
    { publisherPage: `${inhalerLibrary}/ellipta` },
  ),
  discovered(
    "FnUgQTfP7P4",
    "How to use a Diskus Dry Powder Inhaler",
    lungAssociation,
    "Dry powder inhaler",
    "2022-10-04",
    inhalerNote,
    { publisherPage: `${inhalerLibrary}/diskus-inhaler` },
  ),
  discovered(
    "Uz069SXWKzE",
    "How to Use a Flexhaler Dry Powder Inhaler",
    lungAssociation,
    "Dry powder inhaler",
    "2022-10-04",
    inhalerNote,
    { publisherPage: inhalerLibrary },
  ),
  discovered(
    "e11nFHRs60w",
    "How to Use a Pressair Device",
    lungAssociation,
    "Dry powder inhaler",
    "2022-10-04",
    inhalerNote,
    { publisherPage: inhalerLibrary },
  ),
  discovered(
    "tuVSp52KFfU",
    "How to Use a Respimat Softmist Inhaler",
    lungAssociation,
    "Soft mist inhaler",
    "2022-10-04",
    inhalerNote,
    { publisherPage: `${inhalerLibrary}/respimat` },
  ),
  discovered(
    "pEKFKZiLNaA",
    "How to Properly Use a Nebulizer",
    lungAssociation,
    "Nebulizer operation",
    "2019-03-07",
    "Check equipment type, cleaning instructions and the distinction between education and treatment advice.",
    { publisherPage: inhalerLibrary },
  ),
  discovered(
    "dEXihOY4cbI",
    "How to Use & Clean Your Nebulizer | American Lung Association",
    lungAssociation,
    "Nebulizer cleaning",
    "2019-04-04",
    "Prioritize confirmation of current cleaning and infection-prevention guidance before any use.",
    { publisherPage: inhalerLibrary },
  ),
  discovered(
    "mjcsf3JR92M",
    "Getting Started with a Home Oxygen Concentrator",
    lungAssociation,
    "Home oxygen equipment",
    "2018-08-22",
    oxygenNote,
    { publisherPage: `${oxygenLibrary}home-oxygen-concentrator` },
  ),
  discovered(
    "GbUHrBbe_FI",
    "Getting Started with a Portable Oxygen Concentrator",
    lungAssociation,
    "Portable oxygen equipment",
    "2018-08-22",
    oxygenNote,
    {
      publisherPage: `${oxygenLibrary}getting-started-portable-oxygen-concentrator`,
    },
  ),
  discovered(
    "3gA5ppTDQ48",
    "Getting Started with Liquid Oxygen",
    lungAssociation,
    "Liquid oxygen equipment",
    "2018-08-22",
    oxygenNote,
    { publisherPage: `${oxygenLibrary}getting-started-with-liquid-oxygen` },
  ),
  discovered(
    "tk7cHDJPIzc",
    "Getting Started with Oxygen in Metal Tanks",
    lungAssociation,
    "Compressed oxygen equipment",
    "2018-08-22",
    oxygenNote,
    { publisherPage: `${oxygenLibrary}oxygen-in-metal-tanks` },
  ),
  discovered(
    "gHdHsfj304M",
    "Partial pressure and exchange of gases",
    "Khan Academy India - English",
    "Alveolar gas exchange",
    "2023-04-07",
    "Check pressure assumptions and match scope to the gas-exchange lesson. English channel identity visible in source metadata.",
    {
      audience: "Student",
      language: "English",
      channelId: "UCg4BkaHyyE_4-RvEMJ2PTtA",
    },
  ),
  discovered(
    "bjcu0FvlwRE",
    "Pulmonary volume",
    "Khan Academy India - English",
    "Lung volumes",
    "2023-06-30",
    "Check volumes, capacities and distinctions between physiologic concepts and measurements.",
    {
      audience: "Student",
      language: "English",
      channelId: "UCg4BkaHyyE_4-RvEMJ2PTtA",
    },
  ),
  discovered(
    "L4yToISd3CU",
    "Pulmonary circulation and gas exchange",
    "Khan Academy Brasil",
    "Pulmonary circulation and gas exchange",
    "2021-02-05",
    "Confirm audio language and translated captions before assessing applicability to an English lesson.",
    { audience: "Student" },
  ),
  discovered(
    "sdwXQVqWuR8",
    "Pulmonary circulation and systemic circulation",
    "KhanAcademyFrancophone",
    "Pulmonary circulation",
    "2015-07-30",
    "Confirm audio language, translations and content currency before assessment.",
    { audience: "Student" },
  ),
  discovered(
    "NdFstn28hWM",
    "How to use a metered-dose inhaler with a spacer",
    "Centers for Disease Control and Prevention",
    "Inhaler and spacer",
    "2013-05-06",
    "Older video. Compare with newer publisher examples and device instructions before consideration.",
  ),
  discovered(
    "D0haz5rtjnw",
    "Medical Acid Base Balance, Disorders & ABGs Explained Clearly (Remastered)",
    "MedCram",
    "ABG interpretation",
    "2017-12-28",
    "Confirm clinical credentials and any commercial links. Check compensation rules and edge cases with a qualified reviewer.",
    { audience: "Student" },
  ),
  discovered(
    "A6oIdxtudp8",
    "Mechanical Ventilator Waveforms Interpretation and Troubleshooting a case based approach Part I",
    "California Thoracic Society",
    "Ventilator waveforms",
    "2025-07-07",
    "Review adult ventilation context, model assumptions and management claims. Confirm speaker credentials and commercial disclosures.",
    { audience: "Professional" },
  ),
];
