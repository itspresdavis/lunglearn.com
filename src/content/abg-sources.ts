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
export const abgReferences: Reference[] = [
  {
    title: "Acid-Base Regulation",
    source: "Merck Manual Professional Edition",
    url: "https://www.merckmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/acid-base-regulation",
    published: "Updated October 2026",
    accessed: "2026-12-02",
    note: "Buffer physiology and Henderson–Hasselbalch relationship. Source review is not approval of LungLearn's teaching material.",
  },
  {
    title: "Acid-Base Disorders",
    source: "Merck Manual Professional Edition",
    url: "https://www.merckmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/acid-base-disorders",
    published: "Updated October 2026",
    accessed: "2026-12-02",
    note: "Terminology, mixed processes and interpretation limitations.",
  },
  {
    title: "Primary Changes and Compensations in Simple Acid-Base Disorders",
    source: "Merck Manual Professional Edition",
    url: "https://www.merckmanuals.com/professional/multimedia/table/primary-changes-and-compensations-in-simple-acid-base-disorders",
    accessed: "2026-12-02",
    note: "Approximate compensation relationships. The 0.03 pH consistency tolerance is a LungLearn teaching policy, not a threshold from this source.",
  },
  {
    title: "Fundamentals of Arterial Blood Gas Interpretation",
    source: "Kidney360, 2022; 3:1458–1466",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9416819/",
    published: "2022",
    accessed: "2026-12-03",
    note: "Equation 2 and the arterial blood gas validation section support the bicarbonate calculation and the distinction from measured chemistry total CO2.",
  },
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
