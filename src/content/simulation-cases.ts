import type { SimScenario } from "@/lib/simulation";
import type { EditorialRecord, Reference } from "@/lib/editorial";

const editorial: EditorialRecord = {
  status: "clinical_review_required",
  version: 1,
  contentClass: "clinical_education",
  author: "Lung Learn editorial desk",
  reviewer: null,
  reviewedOn: null,
  publishedOn: null,
  corrections: [],
};

const openstax: Reference = {
  title: "Anatomy and Physiology 2e",
  source: "OpenStax",
  url: "https://openstax.org/details/books/anatomy-and-physiology-2e",
  accessed: "2026-11-23",
};

export type SimulationCase = SimScenario & {
  description: string;
  references: Reference[];
  editorial: EditorialRecord;
};

export const simulations: SimulationCase[] = [
  {
    id: "abg-ward-round",
    title: "Name the blood-gas pattern",
    access: "free",
    minutes: 8,
    description:
      "A fictional postoperative patient and one arterial sample. The task is classification, not treatment.",
    setting:
      "A surgical ward, two hours after an upper-abdominal operation. The person is awake, in pain, and breathing quickly.",
    stem: "The sample reads pH 7.48, PaCO2 32 mm Hg, PaO2 78 mm Hg, bicarbonate 24 mEq/L, on 2 L/min by nasal cannula. You do not have a prior gas. Pain and a high rate are the history you were given.",
    assumptions: [
      "The sample is arterial and was not delayed.",
      "The teaching intervals are pH 7.35–7.45, PaCO2 35–45, bicarbonate 22–26.",
      "No other laboratory values are available, on purpose.",
    ],
    simplifications: [
      "Real samples have temperature, a source, and a person you can look at. This one has a paragraph.",
      "The case ends when you classify the pattern. It does not let you order a drug.",
    ],
    initial: {
      pH: "7.48",
      PaCO2: "32 mm Hg",
      HCO3: "24 mEq/L",
      PaO2: "78 mm Hg",
      Rate: "26 /min",
    },
    steps: [
      {
        prompt: "Which teaching label fits this single sample?",
        actions: [
          {
            id: "resp-alk",
            label:
              "Respiratory alkalosis, with a bicarbonate that has not moved much",
            appropriate: true,
            explanation:
              "The pH is high and the PaCO2 is low. They agree. The bicarbonate is still inside the teaching interval, so a large metabolic compensation is not visible. Pain and a high rate are a plausible reason. Plausible is not proven.",
            vitals: { Interpretation: "Respiratory alkalosis" },
          },
          {
            id: "met-acid",
            label: "Metabolic acidosis, because the person is postoperative",
            appropriate: false,
            explanation:
              "The elevated pH and low PaCO2 point toward respiratory alkalosis. A bicarbonate of 24 mEq/L does not show a primary metabolic acidosis in this teaching sample; additional information may be needed to evaluate mixed disorders.",
            vitals: {
              Note: "Consider the sample alongside the clinical assessment and verify unexpected results.",
            },
          },
          {
            id: "fully",
            label: "Fully compensated metabolic alkalosis",
            appropriate: false,
            explanation:
              "Primary metabolic alkalosis involves an increase in bicarbonate, which is not shown here. The elevated pH and low PaCO2 instead point toward respiratory alkalosis. A pH inside the reference interval alone would not prove complete compensation or exclude a mixed disorder.",
          },
        ],
      },
      {
        prompt: "What is the honest next educational step?",
        actions: [
          {
            id: "look",
            label:
              "Look at the person and the oxygen device before adding a diagnosis",
            appropriate: true,
            explanation:
              "A PaO2 of 78 on 2 L/min may or may not meet the team's goal. The classification of the pH does not answer that, and it does not replace seeing how much work the person is doing.",
          },
          {
            id: "bicarb",
            label:
              "Recommend intravenous bicarbonate because the carbon dioxide is low",
            appropriate: false,
            explanation:
              "Bicarbonate is not a treatment for a low PaCO2. This case is not asking for a drug, and that drug would not fit the pattern.",
          },
        ],
      },
    ],
    references: [
      openstax,
      {
        title: "Disorders of Acid-Base Balance",
        source: "OpenStax, Anatomy and Physiology 2e",
        url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/26-5-disorders-of-acid-base-balance",
        accessed: "2026-12-02",
      },
    ],
    editorial: {
      ...editorial,
      version: 2,
      corrections: [
        {
          on: "2026-12-02",
          note: "Clarified why the sample supports respiratory alkalosis without implying that a normal pH rules out a mixed disorder. Qualified review remains pending.",
        },
      ],
    },
  },
  {
    id: "high-pressure-alarm",
    title: "A high-pressure alarm",
    access: "free",
    minutes: 10,
    description:
      "Compare peak and plateau pressures, gather observations and reconsider possible sources of resistance in a fictional case.",
    setting:
      "An adult intensive care unit. The person is intubated and sedated, volume-targeted at 420 mL, rate 16, PEEP 8.",
    stem: "The peak-pressure alarm is sounding. Peak pressure is 46 cm H2O, compared with 28 ten minutes earlier. An inspiratory pause shows a plateau pressure of 22 cm H2O, unchanged from the earlier measurement. The patient, airway and circuit have not yet been reassessed.",
    objectives: [
      "Distinguish a change in resistive pressure from a change in the zero-flow pressure.",
      "Use new observations to compare possible explanations rather than infer a cause from one pressure.",
    ],
    guidedContext:
      "For this comparison, inspiratory flow, tidal volume and PEEP are unchanged. Consider which pressure component remains during flow and disappears when flow stops. Several causes can produce a larger peak-to-plateau difference; the pressure comparison alone does not identify one.",
    assumptions: [
      "The plateau was measured correctly, with no flow.",
      "The initial pressure measurements were obtained without active inspiratory muscle effort, using constant inspiratory flow.",
      "Inspiratory flow, tidal volume and PEEP are unchanged for the pressure comparison.",
      "No additional assessment findings are available until the case reveals them.",
    ],
    simplifications: [
      "The observations change only through the predefined case steps. They do not predict an actual patient's response.",
      "The case does not represent all causes of high airway pressure or provide a treatment protocol.",
    ],
    initial: {
      PIP: "46 cm H2O",
      Pplat: "22 cm H2O",
      SpO2: "93%",
      "Heart rate": "112",
    },
    steps: [
      {
        prompt:
          "The peak is high and the plateau is not. What do you check first?",
        hint: "Compare the pressure during constant inspiratory flow with the pressure during the zero-flow pause. Then ask what observation could help distinguish the possible causes.",
        actions: [
          {
            id: "circuit",
            label:
              "Assess the patient, tube and circuit for a change in airflow resistance",
            appropriate: true,
            explanation:
              "With the same constant inspiratory flow, the larger peak-to-plateau difference suggests increased resistive pressure. That can involve the airway, tube or circuit; it does not identify the cause by itself. Inspection reveals a circuit section caught beneath the bed rail. In the next fictional event, the team frees it: peak pressure falls to 34 cm H2O, then rises again when the jaw clenches.",
            vitals: {
              Finding: "Circuit caught under the rail, then freed by the team",
              PIP: "34 cm H2O, then rises with jaw clenching",
            },
          },
          {
            id: "volume",
            label: "Drop the tidal volume to 250 mL to silence the alarm",
            appropriate: false,
            explanation:
              "A lower volume changes the delivered breath without identifying why resistance increased. In this case the obstruction remains. The unchanged plateau does not explain the sudden increase in peak pressure.",
          },
        ],
      },
      {
        prompt:
          "You free the circuit. Peak pressure falls to 34 and then climbs again as the jaw clenches. What fits?",
        actions: [
          {
            id: "bite",
            label:
              "Recognize possible tube compression by biting and request assessment by the treating team",
            appropriate: true,
            explanation:
              "The pressure change now coincides with jaw clenching, a new observation that supports tube compression. The previous pressure comparison alone could not establish this. Airway protection and sedation decisions require the treating team's assessment; the values shown next are predefined teaching observations.",
            vitals: { PIP: "29 cm H2O", "Heart rate": "96" },
          },
          {
            id: "bronchodilator",
            label: "Start continuous bronchodilator for bronchospasm",
            appropriate: false,
            explanation:
              "Bronchospasm can increase resistive pressure, but the new observation is jaw clenching associated with the pressure rise. This case supports investigating tube compression. The available information does not establish bronchospasm or justify a medication order.",
          },
        ],
      },
    ],
    review: {
      observations: [
        "Peak pressure rose while plateau pressure, flow, volume and PEEP were unchanged.",
        "Inspection revealed a circuit section caught beneath the rail.",
        "After it was released, another rise coincided with jaw clenching.",
      ],
      reasoning:
        "The pressure comparison directs attention to resistive pressure under the stated measurement assumptions. The later observations distinguish particular mechanical explanations in this case; they were not available at the start.",
      limitations: [
        "Pressures alone do not distinguish all airway, tube and circuit causes.",
        "Patient effort, measurement quality, changing flow and total PEEP can alter interpretation.",
        "No medication choice, procedural technique or real-patient outcome is established.",
      ],
      related: [
        {
          href: "/practice/ventilation",
          label: "Compare resistance and compliance in the mechanics lab",
        },
        {
          href: "/calculators/airway-resistance",
          label: "Review the resistance equation and its assumptions",
        },
      ],
    },
    references: [
      openstax,
      {
        title:
          "Monitoring respiratory mechanics in mechanically ventilated patients",
        source: "Hamilton Medical",
        url: "https://www.hamilton-medical.com/en_GB/Article-page~knowledge-base~6e39d4bb-1ab7-4c46-bc18-83f3e77897f9~Monitoring-respiratory-mechanics-in-mechanically-ventilated-patients~.html",
        published: "2020; updated June 2026",
        accessed: "2026-11-30",
        note: "Pressure, compliance and resistance relationships and passive/constant-flow measurement assumptions. The fictional case has not received qualified clinical approval.",
      },
    ],
    editorial: {
      ...editorial,
      version: 2,
      corrections: [
        {
          on: "2026-11-30",
          note: "Separated initial observations from later findings, added independent/guided reasoning and revised pressure explanations. Qualified review remains pending.",
        },
      ],
    },
  },
  {
    id: "oxygen-device",
    title: "Assess oxygenation during an asthma exacerbation",
    access: "free",
    minutes: 8,
    description:
      "Use a fictional emergency-department case to connect oxygen delivery, reassessment and escalation.",
    setting: "An adult emergency department.",
    stem: "An adult with an asthma exacerbation is sitting forward, speaking in short phrases and breathing 32 times per minute. The documented SpO2 was 88% on room air and remains 88% after a nasal cannula was started at 2 L/min. The person is awake; no blood gas or additional assessment is available yet.",
    objectives: [
      "Identify why an unchanged oxygen saturation and increased work of breathing require reassessment.",
      "Distinguish the oxygen device setting from the oxygen concentration actually inhaled.",
      "Recognize that escalation and airway decisions depend on the whole clinical assessment, not SpO2 alone.",
    ],
    guidedContext:
      "Begin with the patient and the measurement: consider the work of breathing, the oximeter signal and how the oxygen device is functioning. Oxygenation is one part of assessing an exacerbation; it does not describe ventilation or replace the rest of the examination.",
    assumptions: [
      "This is an adult educational case. Both saturation readings are assumed to have a reliable signal.",
      "The cannula was connected to oxygen and the reported flow was in use when the second reading was obtained.",
      "The oxygen delivery from a low-flow cannula varies with the person's breathing and fit; the flow setting does not establish an exact inhaled FiO2.",
    ],
    simplifications: [
      "The case does not supply blood gases, a complete respiratory examination or the patient's history.",
      "Any later observations are fictional teaching details, not predicted treatment responses.",
    ],
    initial: {
      SpO2: "88% on room air and on 2 L/min cannula",
      "Respiratory rate": "32 breaths/min",
      Speech: "Short phrases",
    },
    steps: [
      {
        prompt:
          "Which response best addresses the observations in this teaching case?",
        hint: "Consider the person, the measurement and the oxygen delivery system together. Decide what information and team response are needed next.",
        actions: [
          {
            id: "mask",
            label:
              "Reassess the patient and oxygen system, alert the treating team, and monitor the response to an appropriate oxygen plan",
            appropriate: true,
            explanation:
              "Persistent low SpO2 and difficulty speaking warrant prompt reassessment and team escalation. Check the oximeter signal and oxygen delivery while assessing breathing and mental status. The team can select and adjust oxygen delivery to a documented target and reassess; the device setting alone does not reveal the exact inhaled FiO2. Oxygenation is only one part of care for an asthma exacerbation.",
          },
          {
            id: "leave",
            label: "Leave without reassessment because 88% is close to normal",
            appropriate: false,
            explanation:
              "The saturation remains low and the person has increased work of breathing. Reassessing the measurement, oxygen delivery and patient while alerting the team is more informative than dismissing the reading.",
          },
          {
            id: "intubate-now",
            label:
              "Conclude that intubation is required solely because the SpO2 is 88%",
            appropriate: false,
            explanation:
              "An SpO2 value alone cannot decide whether intubation is required. Airway and ventilation decisions depend on the complete assessment, including mental status, work of breathing and response to care. Some patients may need urgent airway intervention; this exercise cannot determine the timing for a real patient.",
          },
          {
            id: "saturation-alone",
            label:
              "Increase oxygen and stop reassessing once the saturation improves",
            appropriate: false,
            explanation:
              "A better saturation does not by itself establish that ventilation or work of breathing has improved. Reassess the person and response to the overall plan, including the quality of the oxygen measurement.",
          },
        ],
      },
    ],
    review: {
      observations: [
        "The reported SpO2 remained 88% after the cannula was started.",
        "The adult was awake but breathing rapidly and speaking in short phrases.",
        "The case did not provide a blood gas or a complete examination.",
      ],
      reasoning:
        "The combination of observations calls for assessment of the patient, measurement and delivery system, plus timely communication with the treating team. The number alone does not establish the cause or determine an airway procedure.",
      limitations: [
        "A flow setting on a low-flow cannula does not determine an exact FiO2.",
        "SpO2 does not measure PaCO2 or describe the whole work of breathing.",
        "The case is not a treatment protocol and does not predict an individual's response.",
      ],
      related: [
        {
          href: "/academy/gases-and-ventilation/oxygen-content-and-delivery",
          label: "Study oxygenation and oxygen delivery",
        },
        { href: "/practice/abg", label: "Practice blood-gas reasoning" },
      ],
    },
    references: [
      {
        title:
          "2026 GINA Strategy Report: management of asthma exacerbations in acute care",
        source: "Global Initiative for Asthma",
        url: "https://ginasthma.org/2026-gina-strategy-report/",
        published: "2026",
        accessed: "2026-12-02",
        note: "See the current acute-care assessment and management recommendations. The fictional case remains under clinical review.",
      },
      {
        title:
          "AARC Clinical Practice Guideline: Management of Adult Patients With Oxygen in the Acute Care Setting",
        source: "American Association for Respiratory Care",
        url: "https://pubmed.ncbi.nlm.nih.gov/34728574/",
        published: "2022",
        accessed: "2026-12-02",
        note: "Guidance on oxygen delivery and monitoring in adults; confirm local policy and current evidence.",
      },
      {
        title:
          "Dose variability of supplemental oxygen therapy with open patient interfaces",
        source: "Physiological Measurement",
        url: "https://pubmed.ncbi.nlm.nih.gov/31299963/",
        published: "2019",
        accessed: "2026-12-02",
        note: "Bench measurements of oxygen concentration with different breathing patterns and interfaces.",
      },
    ],
    editorial: {
      ...editorial,
      version: 2,
      corrections: [
        {
          on: "2026-12-02",
          note: "Revised the fictional case to teach reassessment, oxygen-device limitations and escalation without inferring airway decisions from one saturation; qualified review remains pending.",
        },
      ],
    },
  },
];

export function getSimulation(id: string) {
  return simulations.find((simulation) => simulation.id === id);
}
