/**
 * Official NBRC RT Examination DCO effective January 2027.
 * These are exam-specification counts, not LungLearn-authored or approved items.
 * NBRC retains rights to its outline and exam content. We use only factual
 * summary counts and independently authored links, not proprietary questions.
 * https://www.nbrc.org/wp-content/uploads/2025/06/RT-Examination-Detailed-Content-Outline-January-2027.pdf
 */
export const RT_2027_SOURCE =
  "https://www.nbrc.org/wp-content/uploads/2025/06/RT-Examination-Detailed-Content-Outline-January-2027.pdf";

export const RT_2027 = {
  effective: "January 2027",
  durationMinutes: 240,
  totalQuestions: 185,
  scoredQuestions: 160,
  pretestQuestions: 25,
  breadthQuestions: 100,
  clinicalJudgmentQuestions: 60,
  breadthDomains: [
    { id: "I", title: "Patient data", count: 25 },
    {
      id: "II",
      title: "Management of devices and patient safety procedures",
      count: 25,
    },
    {
      id: "III",
      title: "Initiation and modification of interventions",
      count: 50,
    },
  ],
  clinicalJudgmentTasks: [
    { title: "Information gathering", count: 20 },
    { title: "Decision making", count: 40 },
  ],
  clinicalJudgmentPatients: [
    { title: "Adult", count: 50 },
    { title: "Neonatal and pediatric", count: 10 },
  ],
  clinicalJudgmentSettings: [
    { title: "Hospital", count: 46 },
    { title: "Outside a hospital", count: 14 },
  ],
  pediatricScoredMinimum: 15,
  pediatricScoredMaximum: 18,
} as const;
