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
              "The setting makes metabolic acidosis worth thinking about. These numbers do not show it. The bicarbonate is 24 and the pH is high.",
            vitals: {
              Note: "The setting and the sample disagree. Believe the sample, then ask why.",
            },
          },
          {
            id: "fully",
            label: "Fully compensated metabolic alkalosis",
            appropriate: false,
            explanation:
              "Full compensation would leave the pH inside the interval. This pH is 7.48.",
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
    references: [openstax],
    editorial,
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
    title: "Choose an oxygen device for a fictional person",
    access: "free",
    minutes: 8,
    description:
      "Match a device to a short case. The case is not a protocol for the next person you meet.",
    setting: "An emergency department cubicle.",
    stem: "A person with an acute asthma attack is sitting forward, speaking three words at a time, saturation 88 percent on room air, rate 32. A nasal cannula at 2 L/min is already on from triage and has not changed the saturation. They are still protecting the airway.",
    assumptions: [
      "The saturation reading is real.",
      "Two liters by cannula raises FiO2 only modestly.",
      "This case's authored next step is a higher, controllable FiO2 while bronchodilator treatment starts. It is not a rule for every saturation of 88.",
    ],
    simplifications: [
      "No blood gas is provided.",
      "The case stops before drugs and doses, which are not its subject.",
    ],
    initial: {
      SpO2: "88% on room air, unchanged on 2 L cannula",
      Rate: "32",
      Speech: "Three words",
    },
    steps: [
      {
        prompt: "Which device choice matches this authored case?",
        actions: [
          {
            id: "mask",
            label:
              "Move to a device that can deliver a higher FiO2, and stay at the bedside",
            appropriate: true,
            explanation:
              "Two liters did not change the saturation, and the work of breathing is high. A reservoir mask or a high-flow device can raise FiO2 while the team treats the attack. Staying there matters more than the brand name on the device.",
            vitals: { SpO2: "94% on a reservoir mask" },
          },
          {
            id: "leave",
            label: "Leave the cannula. A saturation of 88 is close enough.",
            appropriate: false,
            explanation:
              "Eighty-eight percent with that much work is not a stable plan in this case. Close enough is how hypoxemia gets ignored.",
          },
          {
            id: "intubate-now",
            label: "Intubate immediately because the saturation is 88",
            appropriate: false,
            explanation:
              "Intubation may become necessary. This stem says the person is protecting the airway and has not yet received effective oxygen or bronchodilator. Jumping to a tube because of one saturation skips the steps the case is teaching.",
          },
        ],
      },
    ],
    references: [
      {
        title: "Global Strategy for Asthma Management and Prevention",
        source: "Global Initiative for Asthma",
        url: "https://ginasthma.org/",
        accessed: "2026-11-23",
      },
    ],
    editorial,
  },
];

export function getSimulation(id: string) {
  return simulations.find((simulation) => simulation.id === id);
}
