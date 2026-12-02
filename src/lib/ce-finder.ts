/** A manually checked directory of external catalogs, not a live course feed. */
export type CeAccess = "free" | "member" | "introductory" | "paid";
export type CeFilter = "all" | "free" | "paid" | "online";
export type CeCost = "free" | "paid";
export type CeCostFilter = "all" | CeCost;
export type CeFormat = "online" | "in-person";
export type CeFormatFilter = "all" | CeFormat;
export type CeListingType = "catalog" | "course";
export type CeListingFilter = "all" | CeListingType;

export type CeProvider = {
  id: string;
  kind: CeListingType;
  name: string;
  provider: string;
  providerType:
    | "professional association"
    | "nonprofit health organization"
    | "manufacturer"
    | "commercial education provider";
  description: string;
  topics: readonly string[];
  access: CeAccess;
  /** Verified offer categories; qualifying restrictions are stated in accessNote. */
  cost: readonly CeCost[];
  formats: readonly CeFormat[];
  accessNote: string;
  creditNote: string;
  /** Official provider page used to check the listing. */
  url: string;
  checkedOn: string;
};

export const ceProviders: readonly CeProvider[] = [
  {
    id: "hamilton",
    kind: "catalog",
    name: "Hamilton Medical e-Academy",
    provider: "Hamilton Medical",
    providerType: "manufacturer",
    description:
      "A catalog of self-paced ventilation education, including general concepts and Hamilton device training.",
    topics: ["mechanical ventilation", "waveforms", "devices"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote: "Free registration is required to access modules.",
    creditNote:
      "The provider says some modules offer AARC CRCE; check the individual module and its current approval before starting.",
    url: "https://www.hamilton-medical.com/en_DK/Academy/e-Academy.html",
    checkedOn: "2026-12-01",
  },
  {
    id: "methapharm",
    kind: "catalog",
    name: "Methapharm Respiratory CRCE courses",
    provider: "Methapharm Respiratory",
    providerType: "manufacturer",
    description:
      "A course catalog focused on respiratory diagnostics and bronchial challenge testing, including product-specific education.",
    topics: ["pulmonary function testing", "asthma", "diagnostics"],
    access: "free",
    cost: ["free"],
    formats: ["online", "in-person"],
    accessNote:
      "The provider lists courses at no cost; its members portal is required to receive credit.",
    creditNote:
      "The provider describes AARC-approved options; confirm the course's current approval and completion requirements in its portal.",
    url: "https://methapharmrespiratory.com/crce-courses/",
    checkedOn: "2026-12-01",
  },
  {
    id: "passy-muir",
    kind: "catalog",
    name: "Passy-Muir recorded education",
    provider: "Passy-Muir",
    providerType: "manufacturer",
    description:
      "A selection of recorded webinars about tracheostomy and speaking valves, with access to its self-study catalog.",
    topics: ["airway", "tracheostomy", "speaking valves"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "Recorded webinars are described as free; an education portal account is needed for self-study courses.",
    creditNote:
      "The provider identifies recorded AARC CRCE-registered offerings. Its publicly scheduled live webinars are not registered for RT CRCE; verify the specific recording and its approval dates.",
    url: "https://www.passy-muir.com/remote-live-inservices/",
    checkedOn: "2026-12-01",
  },
  {
    id: "aarc",
    kind: "catalog",
    name: "AARC University",
    provider: "American Association for Respiratory Care",
    providerType: "professional association",
    description:
      "Online respiratory care education across clinical practice, diagnostics, ethics, and other professional topics.",
    topics: ["critical care", "asthma", "ethics", "clinical practice"],
    access: "member",
    cost: ["free", "paid"],
    formats: ["online"],
    accessNote:
      "Some courses are included with AARC membership; other courses and nonmember access may have a charge. Check the course listing.",
    creditNote:
      "Check the individual course for current CRCE approval, hours, expiration and completion requirements.",
    url: "https://www.aarc.org/education-listing/",
    checkedOn: "2026-12-01",
  },
  {
    id: "continued",
    kind: "catalog",
    name: "Continued Respiratory Therapy: introductory course",
    provider: "Continued",
    providerType: "commercial education provider",
    description:
      "A commercial respiratory therapy course catalog with an introductory free course for new users.",
    topics: ["critical care", "pulmonary disease", "neonatal", "pediatric"],
    access: "introductory",
    cost: ["free", "paid"],
    formats: ["online"],
    accessNote:
      "The provider advertises one free course for new users; other access may require payment.",
    creditNote:
      "The provider offers AARC-approved CRCE courses. Confirm that the chosen course currently awards credit and review its terms.",
    url: "https://www.continued.com/respiratory-therapy/",
    checkedOn: "2026-12-01",
  },

  {
    id: "respiratory-associates",
    kind: "catalog",
    name: "Respiratory Associates courses",
    provider: "Respiratory Associates",
    providerType: "commercial education provider",
    description:
      "Self-directed and live online respiratory care education, including pulmonary function, blood gases, and ethics.",
    topics: [
      "pulmonary function testing",
      "blood gas",
      "ABG",
      "ethics",
      "ventilation",
    ],
    access: "paid",
    cost: ["free", "paid"],
    formats: ["online"],
    accessNote:
      "The provider lists a limited free course and paid individual courses or an annual subscription; check current eligibility and pricing.",
    creditNote:
      "The provider lists AARC-approved CRCE courses. Confirm the course approval, format and your state requirements.",
    url: "https://respiratoryassociates.com/pricing/",
    checkedOn: "2026-12-01",
  },
  {
    id: "draeger",
    kind: "catalog",
    name: "Dräger clinical education",
    provider: "Dräger",
    providerType: "manufacturer",
    description:
      "An online academy and virtual education covering respiratory care and Dräger devices.",
    topics: ["mechanical ventilation", "devices", "critical care"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "The provider describes free accredited online education; check registration and course terms.",
    creditNote:
      "Some courses offer CRCE. Confirm the individual course approval, hours and expiration before enrolling.",
    url: "https://www.draeger.com/en-us_us/hospital/clinical-education",
    checkedOn: "2026-12-01",
  },
  {
    id: "tactile-medical",
    kind: "catalog",
    name: "Tactile Medical Knowledge Center",
    provider: "Tactile Medical",
    providerType: "manufacturer",
    description:
      "Self-paced clinical education for respiratory therapists and other healthcare professionals.",
    topics: ["airway clearance", "respiratory care", "devices"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "The provider lists online education at no cost. Some covered recipients may be subject to Open Payments reporting; review its terms.",
    creditNote:
      "The provider identifies AARC accreditation for respiratory therapists. Verify the individual course and credit details.",
    url: "https://education.tactilemedical.com/",
    checkedOn: "2026-12-01",
  },
  {
    id: "pennsylvania-society",
    kind: "catalog",
    name: "Pennsylvania Society recorded lectures",
    provider: "Pennsylvania Society for Respiratory Care",
    providerType: "professional association",
    description:
      "Recorded respiratory care lectures across a range of clinical subjects.",
    topics: ["respiratory care", "airway", "critical care", "devices"],
    access: "paid",
    cost: ["paid"],
    formats: ["online"],
    accessNote:
      "The provider says learners pay per CRCE. Check current fees and registration details.",
    creditNote:
      "The provider lists AARC-approved non-traditional courses; verify the specific lecture's approval and expiration.",
    url: "https://www.psrc.net/psrcnon-traditionalcourses",
    checkedOn: "2026-12-01",
  },
  {
    id: "sentec",
    kind: "catalog",
    name: "Sentec Education Hub",
    provider: "Sentec",
    providerType: "manufacturer",
    description:
      "Live and on-demand webinars on respiratory and sleep topics, including monitoring and airway clearance.",
    topics: [
      "neonatal",
      "pediatric",
      "sleep",
      "airway clearance",
      "monitoring",
    ],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "The provider describes free CE webinars. Check the specific offering and registration requirements.",
    creditNote:
      "CE opportunities are available, but approval and eligibility for respiratory therapy vary by webinar. Verify before enrolling.",
    url: "https://www.sentec.com/sentec-education-hub/",
    checkedOn: "2026-12-01",
  },

  {
    id: "elite-learning",
    kind: "catalog",
    name: "Elite Learning respiratory therapy CE",
    provider: "Elite Learning (Colibri Healthcare)",
    providerType: "commercial education provider",
    description:
      "Online respiratory care courses, including ethics, pulmonary disease, and neonatal topics.",
    topics: ["ethics", "pulmonary disease", "neonatal", "pediatric", "asthma"],
    access: "paid",
    cost: ["paid"],
    formats: ["online"],
    accessNote:
      "Courses and membership require payment; check current prices and state-specific offerings.",
    creditNote:
      "The provider reports AARC approval for its respiratory care programs. Check each course's approval and expiration.",
    url: "https://www.elitelearning.com/respiratory-therapy/",
    checkedOn: "2026-12-01",
  },
  {
    id: "ala-asthma-basics",
    kind: "course",
    name: "Asthma Basics",
    provider: "American Lung Association",
    providerType: "nonprofit health organization",
    description:
      "A self-paced introduction to asthma, triggers, action plans and patient education.",
    topics: ["asthma", "patient education", "airway"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote: "The online module is free and requires registration.",
    creditNote:
      "The provider lists one AARC CRCE contact hour. Confirm current approval, course format and your board's requirements before enrolling.",
    url: "https://www.lung.org/lung-health-diseases/lung-disease-lookup/asthma/learn-about-asthma/asthma-basics",
    checkedOn: "2026-12-02",
  },
  {
    id: "ala-tobacco-basics",
    kind: "course",
    name: "Tobacco Basics",
    provider: "American Lung Association",
    providerType: "nonprofit health organization",
    description:
      "An introductory online course on tobacco products, nicotine dependence and cessation resources.",
    topics: ["tobacco", "smoking cessation", "patient education", "vaping"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote: "The provider lists the online course at no cost.",
    creditNote:
      "The provider lists this course for one AARC CRCE contact hour. Confirm current approval and your board's requirements before enrolling.",
    url: "https://www.lung.org/quit-smoking/smoking-facts/tobacco-basics",
    checkedOn: "2026-12-02",
  },
  {
    id: "bunnell-hfjv-history",
    kind: "course",
    name: "HFJV History and Theory: How Theory Supports Application",
    provider: "Bunnell",
    providerType: "manufacturer",
    description:
      "A recorded introduction to the history and theory of high-frequency jet ventilation.",
    topics: [
      "high-frequency jet ventilation",
      "HFJV",
      "neonatal",
      "ventilation",
    ],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "The provider lists the video and test at no cost; successful completion and a survey are required for a certificate.",
    creditNote:
      "The provider lists this course for one AARC CRCE. Confirm current approval, expiration and acceptance before starting.",
    url: "https://bunl.com/free-crce-credit/#history",
    checkedOn: "2026-12-02",
  },
  {
    id: "bunnell-hfjv-protective",
    kind: "course",
    name: "HFJV: Lung Protective and Rescue Strategies",
    provider: "Bunnell",
    providerType: "manufacturer",
    description:
      "A recorded presentation about high-frequency jet ventilation and lung protective strategies.",
    topics: [
      "high-frequency jet ventilation",
      "HFJV",
      "neonatal",
      "ventilation",
    ],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "The provider lists the video and test at no cost; successful completion and a survey are required for a certificate.",
    creditNote:
      "The provider lists this course for one AARC CRCE. Confirm current approval, expiration and acceptance before starting.",
    url: "https://bunl.com/free-crce-credit/#rescue",
    checkedOn: "2026-12-02",
  },
  {
    id: "bunnell-nicu-ethics",
    kind: "course",
    name: "The Ethics of Ambiguity: Life and Death in the NICU",
    provider: "Bunnell",
    providerType: "manufacturer",
    description:
      "A recorded presentation on ethical uncertainty in neonatal intensive care.",
    topics: ["ethics", "neonatal", "NICU", "professional practice"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "The provider lists the video and test at no cost; successful completion and a survey are required for a certificate.",
    creditNote:
      "The provider lists this course for one AARC CRCE. Verify current approval and whether the content meets any specific ethics requirement for your license.",
    url: "https://bunl.com/free-crce-credit/#ethics",
    checkedOn: "2026-12-02",
  },
  {
    id: "medline-airway-suctioning",
    kind: "course",
    name: "Airway Suctioning Clinical Practice Guidelines: A Review",
    provider: "Medline University",
    providerType: "manufacturer",
    description:
      "A review of airway suctioning guidance for respiratory professionals and nurses.",
    topics: ["airway", "suctioning", "critical care", "ventilation"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "Medline describes its continuing education courses as free; check account and course requirements before enrolling.",
    creditNote:
      "The course page lists one AARC contact hour. Confirm current approval, expiration and acceptance before starting.",
    url: "https://www.medlineuniversity.com/viewdocument/airway-suctioning-clinical-practice",
    checkedOn: "2026-12-02",
  },
  {
    id: "medline-cuff-pressure",
    kind: "course",
    name: "Managing Artificial Airway Cuff Pressure",
    provider: "Medline University",
    providerType: "manufacturer",
    description:
      "A course for respiratory professionals and nurses on artificial airway cuff pressure monitoring and management.",
    topics: ["airway", "cuff pressure", "tracheostomy", "ventilation"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "Medline describes its continuing education courses as free; check account and course requirements before enrolling.",
    creditNote:
      "The course page lists one AARC contact hour. Confirm current approval, expiration and acceptance before starting.",
    url: "https://www.medlineuniversity.com/viewdocument/managing-artificial-airway-cuff-pre",
    checkedOn: "2026-12-02",
  },
  {
    id: "medline-niv",
    kind: "course",
    name: "Non-invasive Ventilated Patient Management",
    provider: "Medline University",
    providerType: "manufacturer",
    description:
      "A course for respiratory professionals and nurses on noninvasive ventilation and related care considerations.",
    topics: ["noninvasive ventilation", "NIV", "ventilation", "critical care"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "Medline describes its continuing education courses as free; check account and course requirements before enrolling.",
    creditNote:
      "The course page lists one AARC contact hour. Confirm current approval, expiration and acceptance before starting.",
    url: "https://www.medlineuniversity.com/medline/viewdocument/non-invasive-ventilated-patient-man",
    checkedOn: "2026-12-02",
  },
  {
    id: "vapotherm-productivity",
    kind: "course",
    name: "Respiratory therapy productivity",
    provider: "Vapotherm Academy",
    providerType: "manufacturer",
    description:
      "A self-paced course on respiratory therapy productivity and staffing concepts.",
    topics: ["respiratory care", "staffing", "professional practice"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "The provider lists this course at no cost; enrollment is required.",
    creditNote:
      "The provider lists one AARC CRCE for this course. Confirm that approval is current and meets your requirements.",
    url: "https://academy.vapotherm.com/p/respiratory-therapy-productivity-eliminating-non-added-work",
    checkedOn: "2026-12-01",
  },
  {
    id: "aarc-neurorespiratory-home",
    kind: "course",
    name: "Transitioning the Neurorespiratory Patient to Home",
    provider: "American Association for Respiratory Care",
    providerType: "professional association",
    description:
      "A course on neurorespiratory conditions and the transition from hospital to home care.",
    topics: ["neuromuscular", "home care", "patient education"],
    access: "member",
    cost: ["free", "paid"],
    formats: ["online"],
    accessNote:
      "The provider lists this course as free for members; nonmembers pay a fee. Verify current terms before enrolling.",
    creditNote:
      "The provider lists this course for one AARC CRCE. Confirm current approval, expiration, and acceptance before enrolling.",
    url: "https://www.aarc.org/education/transitioning-the-neurorespiratory-patient-to-home/",
    checkedOn: "2026-12-01",
  },
  {
    id: "vapotherm-hyperact",
    kind: "course",
    name: "HYPERACT: Hypercapnia, A Randomized Controlled Trial",
    provider: "Vapotherm Academy",
    providerType: "manufacturer",
    description:
      "An on-demand presentation about a clinical trial of high-velocity therapy during COPD exacerbations.",
    topics: ["COPD", "hypercapnia", "high flow", "critical care"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "The provider lists this course at no cost; enrollment is required.",
    creditNote:
      "The provider lists this course for one AARC CRCE. Confirm current approval, expiration, and acceptance before enrolling.",
    url: "https://academy.vapotherm.com/p/hyperact-a-randomized-controlled-trial",
    checkedOn: "2026-12-01",
  },
  {
    id: "vapotherm-copd-nursing",
    kind: "course",
    name: "COPD Exacerbations: Nursing Care with Mask-Free NIV",
    provider: "Vapotherm Academy",
    providerType: "manufacturer",
    description:
      "A nursing-focused course on high-velocity nasal insufflation in COPD exacerbations.",
    topics: ["COPD", "high flow", "noninvasive ventilation", "nursing"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "The provider lists this course at no cost; enrollment is required.",
    creditNote:
      "The provider lists this course for one AARC CRCE. Confirm current approval, expiration, and acceptance before enrolling.",
    url: "https://academy.vapotherm.com/p/copd-nursing",
    checkedOn: "2026-12-01",
  },
  {
    id: "vapotherm-pressure-injury",
    kind: "course",
    name: "Under Pressure: Respiratory Medical Device-Related Pressure Injuries",
    provider: "Vapotherm Academy",
    providerType: "manufacturer",
    description:
      "An on-demand course about pressure injuries associated with respiratory medical devices.",
    topics: ["patient safety", "pressure injury", "devices", "critical care"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "The provider lists this course at no cost; enrollment is required.",
    creditNote:
      "The provider lists this course for one AARC CRCE. Confirm current approval, expiration, and acceptance before enrolling.",
    url: "https://academy.vapotherm.com/p/under-pressure",
    checkedOn: "2026-12-01",
  },
  {
    id: "vapotherm-awake-icu",
    kind: "course",
    name: "How an Awake and Walking ICU Saves Lives",
    provider: "Vapotherm Academy",
    providerType: "manufacturer",
    description:
      "An on-demand presentation about sedation, delirium, and mobility in the intensive care unit.",
    topics: ["critical care", "sedation", "mobility", "ICU"],
    access: "free",
    cost: ["free"],
    formats: ["online"],
    accessNote:
      "The provider lists this course at no cost; enrollment is required.",
    creditNote:
      "The provider lists this course for one AARC CRCE. Confirm current approval, expiration, and acceptance before enrolling.",
    url: "https://academy.vapotherm.com/p/how-an-awake-and-walking-icu-saves-lives",
    checkedOn: "2026-12-01",
  },
];

/** Match every search term against catalog metadata without making network requests. */
export function filterCeProviders(
  providers: readonly CeProvider[],
  query: string,
  filter: CeFilter,
  kind: CeListingFilter = "all",
  format: CeFormatFilter = "all",
): CeProvider[] {
  // General CE search words do not narrow this CE directory. They are not unit conversions.
  const aliases: Record<string, string> = {
    ventilator: "ventilat",
    ventilators: "ventilat",
  };
  const terms = query
    .trim()
    .toLowerCase()
    .split(/\s+/u)
    .filter(
      (term) => Boolean(term) && !["ce", "ceu", "ceus", "crce"].includes(term),
    )
    .map((term) => aliases[term] ?? term);
  return providers.filter((entry) => {
    if (kind !== "all" && entry.kind !== kind) return false;
    if (filter === "online" && !entry.formats.includes("online")) return false;
    if (format !== "all" && !entry.formats.includes(format)) return false;
    if (
      (filter === "free" || filter === "paid") &&
      !entry.cost.includes(filter)
    )
      return false;
    const searchable = [
      entry.name,
      entry.provider,
      entry.description,
      entry.creditNote,
      ...entry.topics,
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
}
