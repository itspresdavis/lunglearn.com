/** A manually checked directory of external catalogs, not a live course feed. */
export type CeAccess = "free" | "member" | "introductory";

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
    accessNote:
      "Recorded webinars are described as free; an education portal account is needed for self-study courses.",
    creditNote:
      "The provider identifies recorded AARC CRCE-registered offerings. Its publicly scheduled live webinars are not registered for RT CRCE; verify the specific recording and its approval dates.",
    url: "https://www.passy-muir.com/remote-live-inservices/",
    checkedOn: "2026-12-01",
  },
  {
    id: "aarc",
    name: "AARC University: free for members",
    provider: "American Association for Respiratory Care",
    providerType: "professional association",
    description:
      "A catalog of AARC education listed as free for members, covering respiratory care and professional topics.",
    topics: ["critical care", "asthma", "ethics", "clinical practice"],
    access: "member",
    accessNote:
      "This selection is free for AARC members; membership and nonmember course prices may apply.",
    creditNote:
      "Check the individual course for current CRCE approval, hours, expiration and completion requirements.",
    url: "https://www.aarc.org/education-listing/?cat=free-for-members",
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
    accessNote:
      "The provider advertises one free course for new users; other access may require payment.",
    creditNote:
      "The provider offers AARC-approved CRCE courses. Confirm that the chosen course currently awards credit and review its terms.",
    url: "https://www.continued.com/respiratory-therapy/free-ceu-course",
    checkedOn: "2026-12-01",
  },
];

/** Match every search term against catalog metadata without making network requests. */
export function filterCeProviders(
  providers: readonly CeProvider[],
  query: string,
  access: CeAccess | "all",
): CeProvider[] {
  // Search terms only; CEU and CRCE are not interchangeable unit conversions.
  const aliases: Record<string, string> = {
    ventilator: "ventilat",
    ventilators: "ventilat",
    ceu: "crce",
    ceus: "crce",
  };
  const terms = query
    .trim()
    .toLowerCase()
    .split(/\s+/u)
    .filter(Boolean)
    .map((term) => aliases[term] ?? term);
  return providers.filter((entry) => {
    if (access !== "all" && entry.access !== access) return false;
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
