import type { EditorialRecord, Reference } from "@/lib/editorial";

export const ventilatorWorkstation = {
  title: "Ventilator workstation",
  href: "/simulator/ventilator",
  description:
    "Run a fictional adult lung model and see how changes in settings, resistance, compliance and breathing effort shape pressure, flow and volume.",
  editorial: {
    status: "clinical_review_required",
    version: 2,
    contentClass: "clinical_education",
    author: "LungLearn editorial desk",
    reviewer: null,
    reviewedOn: null,
    publishedOn: null,
    corrections: [
      {
        on: "2026-12-03",
        note: "Aligned rate and volume readings to completed breaths and clarified the pressure limit alarm and scenario selection.",
      },
    ],
  } satisfies EditorialRecord,
  references: [
    {
      title: "Expiratory model-based method to monitor ARDS disease state",
      source: "van Drunen EJ et al. BioMedical Engineering OnLine",
      url: "https://europepmc.org/articles/PMC3694524",
      published: "2013-06-26",
      accessed: "2026-12-03",
      note: "Methods and equations 1–5 establish the linear starting point for resistance, elastic recoil and passive emptying. This experiment did not evaluate the Lung Learn model.",
    },
    {
      title: "A taxonomy for mechanical ventilation: 10 fundamental maxims",
      source:
        "Chatburn RL, El-Khatib M, Mireles-Cabodevila E. Respiratory Care",
      url: "https://pubmed.ncbi.nlm.nih.gov/25118309/",
      published: "2014-11",
      accessed: "2026-12-03",
      note: "Mode descriptions use the distinctions between control variables, breath sequences and targeting schemes. The generic controller is an educational implementation.",
    },
  ] satisfies Reference[],
};
