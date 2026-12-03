import type { Lesson } from "@/content/curriculum";
import { abgEditorial, abgReferences } from "@/content/abg-sources";

export const abgLesson: Lesson = {
  slug: "arterial-blood-gas-framework",
  course: "gases-and-ventilation",
  title: "A framework for arterial blood gases",
  level: "intermediate",
  minutes: 35,
  access: "free",
  objectives: [
    "Distinguish a pH finding from the process that produces it.",
    "Explain the bicarbonate–CO2 relationship and check sample consistency.",
    "Compare an observed response with a compensation estimate.",
    "Recognize mixed-pattern clues and missing context.",
  ],
  prerequisites: ["mechanics-of-breathing"],
  blocks: [
    {
      type: "p",
      text: "Consider pH 7.10, PaCO₂ 40 mm Hg and bicarbonate 12 mEq/L. The CO₂ is inside its usual interval. Does that make the respiratory response appropriate? Not necessarily. By the end of this lesson, you will be able to explain why the expected response matters more than checking each value in isolation.",
    },
    {
      type: "note",
      text: "[Open the ABG reasoning laboratory](/practice/abg) to practice with four fictional samples. Start with guided feedback, then repeat in independent mode. Your answers remain on the current page only.",
    },
    { type: "h", text: "1. Understand what pH describes" },
    {
      type: "p",
      text: "pH expresses hydrogen ion activity on a logarithmic scale. As that activity rises, pH falls. Acidemia describes a blood pH below the teaching interval. Acidosis describes a process tending to lower pH. The distinction matters when several processes coexist.",
    },
    {
      type: "equation",
      title: "A ratio connects the three values",
      text: "pH ≈ 6.1 + log₁₀[HCO₃⁻ ÷ (0.03 × PaCO₂)]",
      caption:
        "Approximate Henderson–Hasselbalch relationship at 37°C. Bicarbonate in mEq/L; PaCO₂ in mm Hg; 0.03 converts CO₂ pressure to dissolved concentration. This is not a treatment formula.",
    },
    {
      type: "worked",
      title: "Follow the ratio",
      steps: [
        "With bicarbonate 24 and PaCO₂ 40, dissolved CO₂ is 0.03 × 40 = 1.2.",
        "24 ÷ 1.2 = 20. Then 6.1 + log₁₀(20) ≈ 7.40.",
        "Hold bicarbonate fixed and increase CO₂: the ratio falls, so pH falls. Hold CO₂ fixed and increase bicarbonate: the ratio and pH rise.",
      ],
    },
    {
      type: "process",
      title: "Three connected responses",
      items: [
        {
          title: "Buffer",
          text: "Chemical buffers bind or release hydrogen ions, limiting immediate changes in pH.",
        },
        {
          title: "Ventilate",
          text: "Alveolar ventilation changes CO₂ elimination. Its effect depends on CO₂ production as well as ventilation.",
        },
        {
          title: "Regulate",
          text: "The kidneys handle hydrogen ions and bicarbonate. Renal adaptation develops over a longer time course.",
        },
      ],
    },
    { type: "h", text: "2. Describe direction before assigning a cause" },
    {
      type: "ul",
      items: [
        "pH below 7.35: acidemia. Above 7.45: alkalemia. These are adult arterial teaching boundaries, not universal laboratory intervals.",
        "Higher PaCO₂ favors respiratory acidosis; lower PaCO₂ favors respiratory alkalosis.",
        "Lower bicarbonate favors metabolic acidosis; higher bicarbonate favors metabolic alkalosis.",
        "Ask which change agrees with the pH direction. The other value may reflect a response, another process, or both.",
      ],
    },
    { type: "h", text: "3. Check the relationship, not just the label" },
    {
      type: "p",
      text: "Use all three values from the same arterial blood gas for the exercises on this page. The blood-gas analyzer usually calculates bicarbonate from measured pH and PaCO₂. A chemistry panel measures total CO₂, which includes bicarbonate and other forms of CO₂. The values can differ even when the samples are collected at the same time. Check the sample type, timing, units and reporting method. Rounding can explain small differences.",
    },
    {
      type: "note",
      text: "The calculator pauses classification if entered pH differs by more than 0.03 from the approximate equation. This is an explicit educational consistency policy awaiting clinical review, not a laboratory rejection threshold. A mixed disorder can still be mathematically consistent.",
    },
    { type: "h", text: "4. Estimate the response" },
    {
      type: "equation",
      title: "For metabolic acidosis: Winter’s formula",
      text: "Expected PaCO₂ ≈ 1.5 × HCO₃⁻ + 8 ± 2 mm Hg",
      caption:
        "Compare measured PaCO₂ with this approximate band. The estimate is conditional on a metabolic acidosis pattern.",
    },
    {
      type: "worked",
      title: "Return to the opening sample",
      steps: [
        "Bicarbonate is 12: 1.5 × 12 + 8 = 26 mm Hg, with a band of 24–28.",
        "Measured PaCO₂ is 40, above that band even though it lies in the usual 35–45 interval.",
        "Consider an additional respiratory acidosis. The sample does not establish its cause or a treatment.",
        "If PaCO₂ were 26 with bicarbonate still 12, pH would be approximately 7.29. That comparison fits the expected response.",
      ],
    },
    {
      type: "p",
      text: "For respiratory disturbances, compare acute and chronic bicarbonate estimates separately; do not choose a timeline from one sample. The linked calculator shows both. Metabolic alkalosis also has an expected respiratory response, but published approximations vary and should not be extrapolated without physiological limits.",
    },
    { type: "h", text: "5. Preserve uncertainty and connect oxygenation" },
    {
      type: "p",
      text: "A pH near 7.40 does not prove that every component is normal. Check PaCO₂ and bicarbonate, compare expected responses and consider mixed processes. Cause, duration and anion-gap classification require more information. Oxygenation is another question: explore [oxygen content and delivery](/academy/gases-and-ventilation/oxygen-content-and-delivery) to connect saturation, hemoglobin and blood flow.",
    },
  ],
  terms: [
    {
      term: "Acidemia",
      definition: "Blood pH below the relevant reference interval.",
    },
    {
      term: "Acidosis",
      definition:
        "A process tending to lower pH; the final pH also reflects other processes and responses.",
    },
    {
      term: "Compensation",
      definition:
        "A physiological response tending to limit a primary acid-base disturbance. A numerical fit does not prove its cause or duration.",
    },
    {
      term: "Mixed disturbance",
      definition: "More than one primary acid-base process occurring together.",
    },
  ],
  clinical: [
    "Use the laboratory's intervals and reporting conventions.",
    "These exercises use adult arterial samples and simplified assumptions. They do not select treatments, ventilator settings or medication doses.",
  ],
  example: null,
  misconceptions: [
    {
      myth: "A normal-range CO₂ always means normal respiratory compensation.",
      correction:
        "Compare it with the expected response for the metabolic disturbance, as in the worked example.",
    },
    {
      myth: "A normal-range pH proves a normal blood gas.",
      correction:
        "The bicarbonate-to-CO₂ ratio can be preserved while both components are abnormal.",
    },
    {
      myth: "A mixed disorder must violate the Henderson–Hasselbalch relationship.",
      correction:
        "Mixed processes alter the values; they do not invalidate the relationship for a coherent sample.",
    },
  ],
  checks: [
    {
      version: 2,
      objective: "Compare observed and expected responses",
      question:
        "With bicarbonate 12 mEq/L, which PaCO₂ fits Winter’s teaching band?",
      choices: ["26 mm Hg", "40 mm Hg", "12 mm Hg"],
      answer: 0,
      choiceRationales: [
        "26 lies between 24 and 28.",
        "40 lies in the usual reference interval but above this sample's expected band.",
        "12 is the bicarbonate value, not the expected CO₂ pressure.",
      ],
      explanation:
        "1.5 × 12 + 8 ±2 = 24–28 mm Hg. Compare the actual pressure with that band.",
      related: {
        href: "/practice/abg",
        label: "Practice the reasoning in the ABG laboratory",
      },
    },
    {
      version: 1,
      question:
        "What does a bicarbonate value fitting an acute compensation estimate establish?",
      choices: [
        "The exact time the disorder started",
        "A numerical fit that still needs clinical context",
        "That no second disorder can exist",
      ],
      answer: 1,
      choiceRationales: [
        "One sample does not establish the timeline.",
        "The result is compatible with an estimate, not proof of duration.",
        "Approximate compensation relationships cannot exclude every other disorder.",
      ],
      explanation:
        "Separate what was calculated from what remains unknown. History and prior results matter.",
    },
  ],
  takeaways: [
    "Describe pH, then compare the directions of CO₂ and bicarbonate.",
    "Check sample coherence before forcing a label.",
    "Use expected responses to investigate mixed processes.",
    "State missing information explicitly.",
  ],
  related: [
    "oxygen-content-and-delivery",
    "introduction-to-invasive-ventilation",
  ],
  anatomy: ["text-alveolus"],
  tools: [
    {
      href: "/calculators/acid-base",
      label: "Acid-base consistency and compensation",
    },
    { href: "/calculators/winters-formula", label: "Winter's formula" },
  ],
  references: abgReferences,
  editorial: {
    ...abgEditorial,
    version: 3,
    corrections: [
      {
        on: "2026-11-30",
        note: "Added physiology, worked reasoning, source-specific references and linked laboratory; clinical approval remains pending.",
      },
      {
        on: "2026-12-03",
        note: "Clarified the pH definition and the distinction between same-sample arterial bicarbonate and chemistry total CO₂. Human review remains required.",
      },
    ],
  },
};
