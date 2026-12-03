import { isPubliclyReadable } from "@/lib/editorial";
import type { EditorialRecord, Reference } from "@/lib/editorial";

export type PatientGuide = {
  slug: string;
  title: string;
  category: "Lung conditions" | "Equipment & tests" | "Living well";
  summary: string;
  sections: { id: string; title: string; text: string; source?: Reference }[];
  questions: string[];
  references: Reference[];
  editorial: EditorialRecord;
  handout?: {
    updatedOn: string;
    teachBack: { prompt: string; check: string };
    spanishSource?: { url: string; label: string };
  };
};
export const patientDraft: EditorialRecord = {
  status: "clinical_review_required",
  version: 1,
  contentClass: "clinical_education",
  author: "Lung Learn editorial desk",
  reviewer: null,
  reviewedOn: null,
  publishedOn: null,
  corrections: [],
};

const asthmaSources = {
  overview: {
    title: "Asthma overview",
    source: "National Library of Medicine, MedlinePlus",
    url: "https://medlineplus.gov/asthma.html",
    accessed: "2026-12-03",
  },
  diagnosis: {
    title: "Asthma diagnosis",
    source: "NIH National Heart, Lung, and Blood Institute",
    url: "https://www.nhlbi.nih.gov/health/asthma/diagnosis",
    accessed: "2026-12-03",
  },
  actionPlan: {
    title: "Asthma treatment and action plan",
    source: "NIH National Heart, Lung, and Blood Institute",
    url: "https://www.nhlbi.nih.gov/health/asthma/treatment-action-plan",
    accessed: "2026-12-03",
  },
  attacks: {
    title: "Asthma attacks",
    source: "NIH National Heart, Lung, and Blood Institute",
    url: "https://www.nhlbi.nih.gov/health/asthma/attacks",
    accessed: "2026-12-03",
  },
} satisfies Record<string, Reference>;

const asthmaGuide: PatientGuide = {
  slug: "asthma",
  title: "Asthma",
  category: "Lung conditions",
  summary:
    "Asthma affects the tubes that carry air in and out of your lungs. When these tubes swell or tighten, breathing can get harder.",
  sections: [
    {
      id: "symptoms",
      title: "How asthma changes breathing",
      text: "The tubes that carry air are called airways. With asthma, the lining can swell and the muscles around the airways can tighten. That leaves less room for air to move. You may cough, feel short of breath, or feel tightness in your chest. Some people wheeze, which means they make a whistling sound as they breathe out. Symptoms can come and go.",
      source: asthmaSources.overview,
    },
    {
      id: "causes",
      title: "Notice when symptoms happen",
      text: "A trigger is something that can start or worsen symptoms. Smoke, a cold, pollen, or exercise can be triggers for some people. At a visit, tell your care team when you notice changes in your breathing. For example, you can say whether coughing wakes you at night or which activities bring on symptoms.",
      source: asthmaSources.overview,
    },
    {
      id: "tests",
      title: "What happens at a breathing test",
      text: "One common breathing test is called spirometry. A team member asks you to blow into a tube. The test measures how much air you blow out and how fast. The team may compare your results before and after you breathe in medicine that opens your airways.",
      source: asthmaSources.diagnosis,
    },
    {
      id: "treatment",
      title: "Find out what each inhaler does",
      text: "A reliever is a medicine that can ease asthma symptoms quickly. A controller helps prevent symptoms over time. Ask your care team how each of your inhalers fits into your plan and when to use it. Bring your inhalers so the team can watch how you use them.",
      source: asthmaSources.actionPlan,
    },
    {
      id: "prevention",
      title: "Read your asthma action plan",
      text: "An asthma action plan is a written guide you make with your care team. It explains which changes in breathing to watch for, how to follow your medicine instructions, and when to get help. At your next visit, ask the team to go through the plan with you and anyone who helps with your care.",
      source: asthmaSources.actionPlan,
    },
    {
      id: "safety",
      title: "When to get emergency help",
      text: "During an asthma attack, get emergency help right away if breathing is very hard or if your prescribed quick-relief medicine is not easing your symptoms. In the United States, call 911. Follow the emergency instructions in your written asthma action plan.",
      source: asthmaSources.attacks,
    },
  ],
  questions: [
    "Can you show me what each inhaler does and when to use it?",
    "Can you watch me use my inhaler and check whether I need a spacer to help breathe in the spray?",
    "What signs in my action plan mean I need emergency help?",
    "Where should I keep a copy of my plan so someone helping me can find it?",
  ],
  references: Object.values(asthmaSources),
  handout: {
    updatedOn: "2026-12-03",
    teachBack: {
      prompt:
        "In your own words, what is an asthma action plan? Name two things you would look for in it.",
      check:
        "Look for signs that your breathing is getting worse, instructions for your prescribed medicines, and when to get help. Ask your care team to explain any step you’re unsure about.",
    },
    spanishSource: {
      url: "https://medlineplus.gov/spanish/asthma.html",
      label: "Asma en MedlinePlus",
    },
  },
  editorial: {
    ...patientDraft,
    version: 4,
    corrections: [
      {
        on: "2026-12-03",
        note: "Reorganized the guide around breathing changes, the care visit, and the written asthma action plan. Updated sources and added a printable teach-back exercise.",
      },
      {
        on: "2026-12-03",
        note: "Clarified the two independent reasons to get emergency help during an asthma attack, labeled 911 for the United States, and clarified the care-team discussion about inhaler roles.",
      },
    ],
  },
};

function condition(
  slug: string,
  title: string,
  summary: string,
  source: string,
  content: string[],
  questions: string[],
): PatientGuide {
  const headings = [
    "Symptoms",
    "Causes & risk factors",
    "Tests",
    "Treatment concepts & medicines",
    "Prevention & everyday care",
    "Safety",
  ];
  return {
    slug,
    title,
    category: "Lung conditions",
    summary,
    sections: headings.map((heading, index) => ({
      id: ["symptoms", "causes", "tests", "treatment", "prevention", "safety"][
        index
      ],
      title: heading,
      text: content[index],
    })),
    questions,
    references: [
      {
        title: `${title}: patient information`,
        source: "National Library of Medicine, MedlinePlus",
        url: source,
        accessed: "2026-11-29",
      },
    ],
    editorial: { ...patientDraft, corrections: [] },
  };
}
export const patientGuides: PatientGuide[] = [
  asthmaGuide,
  condition(
    "copd",
    "COPD",
    "Chronic obstructive pulmonary disease makes it harder to move air out of the lungs. Emphysema and chronic bronchitis can overlap.",
    "https://medlineplus.gov/copd.html",
    [
      "Breathlessness, persistent cough, mucus, and wheeze are common. A flare is a worsening beyond the usual pattern.",
      "Long-term exposure to tobacco smoke, workplace dust, or other irritants can damage the lungs. Inherited factors also matter.",
      "Spirometry helps confirm airflow obstruction. Other tests help assess symptoms and rule out different causes.",
      "Care may include inhaled bronchodilators, selected anti-inflammatory medicines, pulmonary rehabilitation, and oxygen when indicated by testing.",
      "Smoking cessation support, appropriate vaccinations, activity guidance, and a flare plan are useful parts of care.",
      "Seek urgent help for severe or rapidly worsening breathlessness, confusion, or a change in alertness. Oxygen settings should follow the prescription.",
    ],
    [
      "What is my plan for a flare?",
      "Would pulmonary rehabilitation help?",
      "How can I get help quitting tobacco?",
    ],
  ),
  condition(
    "pulmonary-fibrosis",
    "Pulmonary fibrosis",
    "Scarring can make lung tissue stiff and interfere with oxygen moving into the blood.",
    "https://medlineplus.gov/pulmonaryfibrosis.html",
    [
      "Breathlessness with activity, a persistent dry cough, and fatigue may develop.",
      "Some cases relate to exposures, medicines, or autoimmune disease. When the cause is unknown, specialists may diagnose idiopathic pulmonary fibrosis.",
      "Assessment can include lung-function tests, chest imaging, exposure history, and sometimes a tissue sample.",
      "The cause and pattern guide treatment. Medicines, oxygen, rehabilitation, or transplant assessment may be considered; established scarring is not simply reversed.",
      "Discuss smoke and workplace exposure avoidance and support for daily activity with your team.",
      "Report a sudden worsening of breathing promptly. Do not assume every new symptom is the usual fibrosis.",
    ],
    [
      "What type of fibrosis do I have?",
      "How will we monitor change?",
      "Which treatments fit this type?",
    ],
  ),
  condition(
    "pneumonia",
    "Pneumonia",
    "Pneumonia is a lung infection. Inflamed air sacs can contain fluid and make breathing more difficult.",
    "https://medlineplus.gov/pneumonia.html",
    [
      "Cough, fever, chills, chest discomfort, and breathlessness may occur. Older adults can have confusion or less obvious fever.",
      "Bacteria, viruses, and some fungi can cause pneumonia. Risk depends on age, immunity, other illnesses, and exposures.",
      "Assessment may include an examination, oxygen measurement, chest imaging, and tests for the organism when appropriate.",
      "Treatment depends on the cause and severity. Antibiotics treat bacterial infection, not all pneumonia. Some people need hospital care or breathing support.",
      "Hand hygiene, avoiding tobacco smoke, and recommended vaccinations can reduce some risks.",
      "Severe breathlessness or confusion needs urgent assessment. Follow the care team's follow-up plan if symptoms persist or worsen.",
    ],
    [
      "What cause is suspected?",
      "When should I expect improvement?",
      "When should I seek help or have follow-up?",
    ],
  ),
  condition(
    "sleep-apnea",
    "Sleep apnea",
    "Sleep apnea causes repeated interruptions of breathing during sleep. Obstructive sleep apnea involves narrowing or closure of the upper airway.",
    "https://medlineplus.gov/sleepapnea.html",
    [
      "Loud snoring, witnessed pauses, gasping, unrefreshing sleep, or daytime sleepiness may occur. Snoring alone does not establish the diagnosis.",
      "Airway anatomy, family history, and body weight can influence risk. Children may have enlarged tonsils or adenoids.",
      "A sleep assessment and sleep study help identify the type and severity.",
      "Options may include positive airway pressure, an oral appliance, selected surgery, and individual lifestyle support.",
      "Device comfort and consistent follow-up matter. Ask for help with mask fit or side effects instead of changing pressure settings yourself.",
      "Sleepiness can make driving and operating machinery unsafe. Discuss daytime symptoms with your clinician.",
    ],
    [
      "What type of apnea was found?",
      "Who helps with mask problems?",
      "How will treatment effectiveness be checked?",
    ],
  ),
  condition(
    "cystic-fibrosis",
    "Cystic fibrosis",
    "Cystic fibrosis is an inherited condition that affects mucus and several organs, including the lungs and digestive system.",
    "https://medlineplus.gov/cysticfibrosis.html",
    [
      "Symptoms can include persistent mucus, repeated respiratory infections, and digestive or growth problems. Severity varies.",
      "CF is inherited. It is not acquired by catching an infection from someone else.",
      "Sweat testing, genetic testing, and other assessments help confirm the diagnosis and guide care.",
      "Specialist care may include airway-clearance techniques, medicines, nutritional support, and exercise. Treatments depend on individual findings.",
      "A CF care team helps coordinate infection precautions, respiratory treatments, and nutrition over time.",
      "New breathing difficulty or a marked change in respiratory symptoms needs timely advice from the CF team.",
    ],
    [
      "What does my genetic result mean for treatment?",
      "Can we review my airway-clearance technique?",
      "Who should I contact when symptoms change?",
    ],
  ),
  condition(
    "pulmonary-hypertension",
    "Pulmonary hypertension",
    "Pulmonary hypertension means pressure is raised in the blood vessels of the lungs. Different underlying causes need different treatment.",
    "https://medlineplus.gov/pulmonaryhypertension.html",
    [
      "Breathlessness, fatigue, dizziness, chest discomfort, or swelling may occur.",
      "Causes can involve lung disease, heart disease, blood clots, or changes in pulmonary arteries. Sometimes no cause is identified.",
      "Heart and lung testing helps identify the cause. Specialists may use heart imaging and catheter measurements.",
      "Treatment targets the underlying type and may include selected medicines or other specialist procedures. A medicine for one type is not necessarily appropriate for another.",
      "Ask about activity, travel, and follow-up needs. Keep a clear list of prescribed medicines.",
      "Fainting, severe chest pain, or sudden severe breathlessness needs urgent medical attention.",
    ],
    [
      "Which group of pulmonary hypertension do I have?",
      "What is each medicine intended to do?",
      "What activity is safe for me?",
    ],
  ),
  condition(
    "pulmonary-embolism",
    "Pulmonary embolism",
    "A pulmonary embolism is a blockage in a lung artery, usually from a blood clot that traveled from elsewhere in the body.",
    "https://medlineplus.gov/pulmonaryembolism.html",
    [
      "Sudden breathlessness, chest pain, a fast heartbeat, or coughing blood may occur. Symptoms alone cannot rule it in or out.",
      "Clots often begin in deep leg veins. Surgery, immobility, cancer, pregnancy, and other factors can increase clot risk.",
      "Clinicians choose blood tests and imaging according to the situation and the likelihood of a clot.",
      "Treatment commonly involves anticoagulants. Severe cases may need clot-directed treatment or procedures in hospital.",
      "Follow a clinician's clot-prevention plan around surgery or immobility. Ask about medicine duration and follow-up.",
      "Possible pulmonary embolism needs urgent medical assessment. Anticoagulants also increase bleeding risk; ask which bleeding symptoms require emergency care.",
    ],
    [
      "How long will treatment last?",
      "What bleeding signs should I watch for?",
      "Do I need follow-up for ongoing breathlessness?",
    ],
  ),
  condition(
    "lung-cancer",
    "Lung cancer",
    "Lung cancer begins when abnormal cells grow in lung tissue. The type and extent of disease guide treatment.",
    "https://medlineplus.gov/lungcancer.html",
    [
      "A persistent or changing cough, blood in sputum, chest discomfort, breathlessness, or unexplained weight loss can occur. Early disease may cause no symptoms.",
      "Tobacco smoke is a major risk. Radon, workplace exposures, and other factors also contribute; people who never smoked can develop lung cancer.",
      "Imaging and a tissue sample may be needed. Staging and tumor testing help the team select treatment.",
      "Options may include surgery, radiation, chemotherapy, targeted medicines, or immunotherapy. Supportive care helps with symptoms throughout treatment.",
      "Avoid tobacco exposure and discuss whether screening is appropriate for your risk profile. Screening is different from evaluating symptoms.",
      "New severe breathing difficulty or significant coughing of blood warrants urgent assessment.",
    ],
    [
      "What type and stage was found?",
      "Will tumor testing affect treatment choices?",
      "Who can help with symptoms and support?",
    ],
  ),
];

function practical(
  slug: string,
  title: string,
  category: PatientGuide["category"],
  summary: string,
  sections: PatientGuide["sections"],
  references: Reference[],
  questions: string[],
  editorial: Partial<EditorialRecord> = {},
): PatientGuide {
  return {
    slug,
    title,
    category,
    summary,
    sections,
    references,
    questions,
    editorial: { ...patientDraft, corrections: [], ...editorial },
  };
}
patientGuides.push(
  practical(
    "inhalers-and-spacers",
    "Inhalers & spacers",
    "Equipment & tests",
    "Technique depends on the inhaler. A metered-dose inhaler with a compatible spacer works differently from a dry-powder device.",
    [
      {
        id: "prepare",
        title: "Prepare with your own device instructions",
        text: "Check the medicine name, dose counter, mouthpiece, and instructions for priming. Ask your pharmacist to demonstrate your exact device. Shaking and priming requirements are not identical for every inhaler.",
      },
      {
        id: "spacer",
        title: "Metered-dose inhaler with spacer",
        text: "A compatible spacer holds the spray briefly while it is inhaled. Breathe out away from the device, seal your lips around the mouthpiece, and coordinate one actuation with a slow inhalation as instructed. Ask the clinician to watch you repeat the technique.",
      },
      {
        id: "powder",
        title: "Dry-powder inhalers",
        text: "Load the device according to its instructions. Breathe out away from it so moisture does not enter, then use the inhalation technique taught for that device. Do not attach a spacer or swallow inhalation capsules.",
      },
      {
        id: "care",
        title: "After use",
        text: "Follow the product's mouth-rinsing and cleaning instructions. Keep track of remaining doses. Bring the inhaler and spacer to a review so the team can check technique.",
      },
    ],
    [
      {
        title: "Using an inhaler with a spacer",
        source: "MedlinePlus Medical Encyclopedia",
        url: "https://medlineplus.gov/ency/patientinstructions/000042.htm",
        accessed: "2026-11-29",
      },
      {
        title: "How to use a dry powder inhaler",
        source: "NIH, NHLBI",
        url: "https://www.nhlbi.nih.gov/resources/how-use-dry-powder-inhaler-fact-sheet",
        accessed: "2026-11-29",
      },
    ],
    [
      "Is this inhaler a reliever or a maintenance medicine?",
      "Does this device need a spacer?",
      "Can you check my technique using my own device?",
    ],
  ),
  practical(
    "home-oxygen",
    "Home oxygen safety",
    "Equipment & tests",
    "Oxygen is a prescribed treatment for selected people with low oxygen levels. It also creates an important fire-safety risk.",
    [
      {
        id: "equipment",
        title: "Know the equipment",
        text: "Your supplier should teach you how to use the prescribed system, check the supply, and get help for a fault. Ask about a backup plan for power outages and travel.",
      },
      {
        id: "fire",
        title: "Prevent fires",
        text: "Keep oxygen away from smoking, flames, heat, sparks, and oil or grease. Oxygen makes burning easier and faster. Follow the supplier's placement and cylinder-storage instructions.",
      },
      {
        id: "prescription",
        title: "Use the prescription",
        text: "Do not increase oxygen flow or start oxygen because of an internet reading or a pulse-oximeter number alone. Ask the care team about your prescribed settings and what to do if symptoms change.",
      },
    ],
    [
      {
        title: "Oxygen safety",
        source: "MedlinePlus Medical Encyclopedia",
        url: "https://medlineplus.gov/ency/patientinstructions/000049.htm",
        accessed: "2026-11-29",
      },
      {
        title: "Oxygen therapy",
        source: "National Library of Medicine, MedlinePlus",
        url: "https://medlineplus.gov/oxygentherapy.html",
        accessed: "2026-11-29",
      },
    ],
    [
      "What are my prescribed settings?",
      "What is my backup supply plan?",
      "Who can I call for an equipment fault?",
    ],
  ),
  practical(
    "breathing-tests",
    "Understanding breathing tests",
    "Equipment & tests",
    "Lung-function tests measure different aspects of breathing. A single number is not a diagnosis.",
    [
      {
        id: "spirometry",
        title: "Spirometry",
        text: "You breathe through a mouthpiece while a device measures air movement. The team coaches repeated efforts so results are usable. Testing may be repeated after an inhaled medicine.",
      },
      {
        id: "other",
        title: "Other measurements",
        text: "Lung-volume testing measures how much air the lungs hold. Diffusion testing examines how gas moves from the lungs into blood. Exercise tests assess responses to activity.",
      },
      {
        id: "prepare",
        title: "Preparing for the visit",
        text: "Ask the testing service about preparation and which medicines to use beforehand. Do not stop a prescribed medicine unless the team tells you to. Tell staff if you feel unwell during testing.",
      },
    ],
    [
      {
        title: "Lung function tests",
        source: "National Library of Medicine, MedlinePlus",
        url: "https://medlineplus.gov/lab-tests/lung-function-tests/",
        accessed: "2026-11-29",
      },
    ],
    [
      "Which test am I having and why?",
      "Should I take my usual medicines first?",
      "Who will explain the results?",
    ],
  ),
  practical(
    "pulmonary-rehabilitation",
    "Pulmonary rehabilitation",
    "Living well",
    "Pulmonary rehabilitation combines supported exercise and education for people with ongoing breathing problems. It complements medical treatment.",
    [
      {
        id: "program",
        title: "What a program can include",
        text: "A team may provide supervised exercise, breathing education, nutrition support, and help with the emotional effects of lung disease. The program is adapted to your needs.",
      },
      {
        id: "access",
        title: "Getting started",
        text: "Ask your clinician whether a program fits your condition, how referral works, and what transport or home-based options are available.",
      },
      {
        id: "safety",
        title: "A plan matched to you",
        text: "Follow your program's activity and symptom guidance. This page is not an exercise prescription and does not set oxygen targets.",
      },
    ],
    [
      {
        title: "Pulmonary rehabilitation",
        source: "National Library of Medicine, MedlinePlus",
        url: "https://medlineplus.gov/pulmonaryrehabilitation.html",
        accessed: "2026-11-29",
      },
    ],
    [
      "Am I eligible for pulmonary rehabilitation?",
      "How will the program be adapted to me?",
      "What should I do if symptoms worsen during activity?",
    ],
  ),
);
export function getPatientGuide(slug: string) {
  return patientGuides.find((guide) => guide.slug === slug);
}

export function publicPatientGuides() {
  return patientGuides.filter((guide) =>
    isPubliclyReadable(guide.editorial.status),
  );
}
