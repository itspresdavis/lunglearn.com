import type { EditorialRecord, Reference } from "@/lib/editorial";

export const hemodynamicsTeaching = {
  id: "atlas-hemodynamics",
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
  references: [
    {
      title:
        "Right heart catheterisation: best practice and pitfalls in pulmonary hypertension",
      source: "Rosenkranz and Preston, European Respiratory Review 24:642–652",
      url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9487613/",
      published: "2015-12",
      accessed: "2026-12-01",
      note: "Table1 specifies the conventional Wood units × 80 conversion. Cited only for units and measurement limitations; historical diagnostic thresholds are not used by this exercise.",
    },
    {
      title: "19.4 Cardiac Physiology",
      source: "OpenStax, Anatomy and Physiology 2e",
      url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology",
      published: "2022-04-20",
      accessed: "2026-12-01",
      note: "Cardiac output is heart rate × stroke volume, for each ventricle rather than the sum of both.",
    },
    {
      title: "20.2 Blood Flow, Blood Pressure, and Resistance",
      source: "OpenStax, Anatomy and Physiology 2e",
      url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance",
      published: "2022-04-20",
      accessed: "2026-12-01",
      note: "Pressure difference, flow and resistance; no textbook figure is reproduced.",
    },
    {
      title:
        "2022 ESC/ERS Guidelines for the diagnosis and treatment of pulmonary hypertension",
      source: "ESC/ERS, European Respiratory Journal 61:2200879",
      url: "https://doi.org/10.1183/13993003.00879-2022",
      published: "2022-08-26",
      accessed: "2026-12-01",
      note: "Table11, footnote b, and section5.1.12.1: PVR = (mPAP − PAWP)/CO. Used for the equation and measurement limitations, not diagnostic thresholds or treatment.",
    },
    {
      title: "2021 ACC/AHA Key Data Elements and Definitions for Heart Failure",
      source: "ACC/AHA clinical data standards",
      url: "https://doi.org/10.1016/j.jacc.2020.11.012",
      published: "2021",
      accessed: "2026-12-01",
      note: "Definitions of cardiac output and systemic/pulmonary vascular resistance. Original paraphrases and equations only.",
    },
  ] satisfies Reference[],
};
