/** A manually checked directory of external catalogs, not a live course feed. */
export type CeAccess = "free" | "member" | "introductory" | "paid";
export type CeFilter = "all" | "free" | "paid" | "online";
export type CeCost = "free" | "paid";
export type CeFormat = "online" | "in-person";

export type CeProvider = {
  id: string;
  name: string;
  provider: string;
  providerType:
    | "professional association"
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
    id: "vapotherm-productivity",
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
];

/** Match every search term against catalog metadata without making network requests. */
export function filterCeProviders(
  providers: readonly CeProvider[],
  query: string,
  filter: CeFilter,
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
    if (filter === "online" && !entry.formats.includes("online")) return false;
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
