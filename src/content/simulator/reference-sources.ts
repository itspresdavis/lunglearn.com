import type { EditorialRecord, Reference } from "@/lib/editorial";

const checked = "2026-12-03";

export const taxonomySource: Reference = {
  title: "A Taxonomy for Mechanical Ventilation: 10 Fundamental Maxims",
  source: "Chatburn, El-Khatib and Mireles-Cabodevila · Respiratory Care",
  url: "https://pubmed.ncbi.nlm.nih.gov/25118309/",
  published: "2014",
  accessed: checked,
  note: "Distinguishes the control variable, breath sequence and targeting scheme, including patient or ventilator triggering and cycling.",
};

export const targetingSource: Reference = {
  title:
    "Closed-loop control of mechanical ventilation: Description and classification of targeting schemes",
  source: "Chatburn and Mireles-Cabodevila · Respiratory Care",
  url: "https://pubmed.ncbi.nlm.nih.gov/21235841/",
  published: "2011",
  accessed: checked,
  note: "Describes adaptive, servo and other targeting schemes.",
};

export const hamiltonSource: Reference = {
  title: "HAMILTON-C6 Operator’s Manual, software 1.2.x, USA edition",
  source: "Hamilton Medical · 10196176/00",
  url: "https://www.hamilton-medical.com/dam/jcr%3A47879026-97f7-4d68-b1ad-1e4c1c5252fc/HAMILTON-C6_ops-manual_v1.2.x_en-usa_10196176.00.pdf",
  published: "2025-05-31",
  accessed: checked,
  note: "Chapter 7 describes the modes, timing and control names. Sections 5.5.4 and 16.5–16.8 cover apnea backup, controls, monitoring and alarms.",
};

export const hamiltonTrainingSource: Reference = {
  title: "HAMILTON-C6 training and VenTrainer",
  source: "Hamilton Medical",
  url: "https://www.hamilton-medical.com/en_US/Academy/HAMILTON-C6-training.html",
  accessed: checked,
  note: "Manufacturer training and separately distributed device simulator.",
};

export const servoGuide: Reference = {
  title: "Servo-u 4.1 Startup guide, international edition",
  source: "Getinge · MX-5948 Rev07",
  url: "https://www.getinge.com/dam/hospital/documents/english/servo-u-4.1-trainm-startup-guide-en-nonus-mx-5948_rev07_digital-67924-en.pdf",
  published: "2020",
  accessed: checked,
  note: "Sections 1.3–1.4 cover patient categories and available therapies. Sections 2, 4 and 9.3 cover alarms, trends and the PRVC principle.",
};

export const servoProductSource: Reference = {
  title: "Servo-u Mechanical Ventilator",
  source: "Getinge",
  url: "https://www.getinge.com/us/products/servo-u-mechanical-ventilator/",
  accessed: checked,
  note: "The manufacturer’s PRVC, Automode and NAVA descriptions explain the purpose of those features. Availability depends on the device and region.",
};

export const navaSource: Reference = {
  title: "Neural control of mechanical ventilation in respiratory failure",
  source: "Sinderby and colleagues · Nature Medicine",
  url: "https://www.nature.com/articles/nm1299_1433",
  published: "1999",
  accessed: checked,
  note: "The original study describes diaphragmatic electrical activity as a control signal. Figure 3 illustrates how assistance follows neural effort within a breath.",
};

export const pbManual: Reference = {
  title: "Puritan Bennett 980 Series Ventilator Operator’s Manual",
  source: "Medtronic · 10077893 Rev J",
  url: "https://www.medtronic.com/content/dam/covidien/library/us/en/product/acute-care-ventilation/PB980_Operators_Manual_EN_10077893G00.pdf",
  published: "2018-07",
  accessed: checked,
  note: "Printed revision appears on the last page. See sections 2.3, 4.5, 4.7, 6.5–6.6, 10.7–10.10 and tables 11-9–11-11.",
};

export const pbProductSource: Reference = {
  title: "Puritan Bennett 980 Series Ventilator",
  source: "Medtronic",
  url: "https://www.medtronic.com/en-us/healthcare-professionals/products/respiratory/mechanical-ventilation/ventilators/puritan-bennett-980-series-ventilator.html",
  accessed: checked,
  note: "Medtronic reports that manufacturing ended in March 2024.",
};

export const evitaSupplement: Reference = {
  title:
    "Evita V800 / V600 Supplement to the Instructions for Use, software 2.n",
  source: "Dräger · 9513302, edition 1",
  url: "https://www.draeger.com/Content/Documents/TDoc/9513302_1_me.pdf#page=3",
  accessed: checked,
  note: "Pages 3–4 document the option and configuration dependencies for IFU 9511608, edition 1 (2021-12) and later.",
};

export const evitaDataSheet: Reference = {
  title: "Evita V800 Technical Data",
  source: "Dräger · DMC-111230, 2606-1",
  url: "https://www.draeger.com/Content/Documents/Products/evita-v800-ds-dmc-111230-en-2606-1.pdf",
  accessed: checked,
  note: "Pages 2–5 list mode names, categories, controls, device operating ranges, displayed measurements and selected alarm limits.",
};

export const autoflowSource: Reference = {
  title: "AutoFlow in volume-controlled ventilation",
  source: "Dräger · AutoFlow technical booklet",
  url: "https://www.draeger.com/Content/Documents/Products/auto-flow-bk-9066357-en-us.pdf#page=6",
  accessed: checked,
  note: "Section 1 describes AutoFlow as an enhancement to volume control. The Evita supplement specifies availability for that model.",
};

export function simulatorReferenceEditorial(): EditorialRecord {
  return {
    status: "clinical_review_required",
    version: 1,
    contentClass: "clinical_education",
    author: "Lung Learn editorial desk",
    reviewer: { name: "P. Davis", credentials: "RRT" },
    reviewedOn: null,
    publishedOn: null,
    corrections: [],
  };
}
