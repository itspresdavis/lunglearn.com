import type { EditorialRecord, Reference } from "@/lib/editorial";

export const abgEditorial: EditorialRecord = {
  status: "clinical_review_required",
  version: 1,
  contentClass: "clinical_education",
  author: "LungLearn editorial desk",
  reviewer: null,
  reviewedOn: null,
  publishedOn: null,
  corrections: [],
};
export const abgDisordersReference: Reference = {
  title: "Acid-Base Disorders",
  source: "Merck Manual Professional Edition",
  url: "https://www.merckmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/acid-base-disorders",
  published: "Updated October 2026",
  accessed: "2026-12-04",
  note: "Terminology, mixed processes and interpretation limitations.",
};
export const abgCompensationReference: Reference = {
  title: "Primary Changes and Compensations in Simple Acid-Base Disorders",
  source: "Merck Manual Professional Edition",
  url: "https://www.merckmanuals.com/professional/multimedia/table/primary-changes-and-compensations-in-simple-acid-base-disorders",
  accessed: "2026-12-04",
  note: "Approximate compensation relationships. The 0.03 pH consistency tolerance is a LungLearn teaching policy, not a threshold from this source.",
};
export const abgBicarbonateReference: Reference = {
  title: "Fundamentals of Arterial Blood Gas Interpretation",
  source: "Kidney360, 2022; 3:1458–1466",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9416819/",
  published: "2022",
  accessed: "2026-12-04",
  note: "Equation (2) and Validation of Arterial Blood Gas Data cover calculated bicarbonate, sample consistency, and differences from chemistry total CO₂.",
};
export const abgReferences: Reference[] = [
  {
    title: "Acid-Base Regulation",
    source: "Merck Manual Professional Edition",
    url: "https://www.merckmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/acid-base-regulation",
    published: "Updated October 2026",
    accessed: "2026-12-04",
    note: "Buffer physiology and Henderson–Hasselbalch relationship. Source review is not approval of LungLearn's teaching material.",
  },
  abgDisordersReference,
  abgCompensationReference,
  abgBicarbonateReference,
  {
    title:
      "Respiratory compensation to a primary metabolic alkalosis in humans",
    source: "Clinical Nephrology, 2012; 78:365–369",
    url: "https://pubmed.ncbi.nlm.nih.gov/22854166/",
    published: "2012",
    accessed: "2026-12-01",
    note: "A study of 52 adults found a different average response from some smaller studies. Compensation estimates are approximations, not diagnostic boundaries.",
  },
];
