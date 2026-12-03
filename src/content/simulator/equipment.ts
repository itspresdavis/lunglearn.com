import type { Reference } from "@/lib/editorial";
import type { ventilationModeEntries } from "./modes";
import {
  evitaDataSheet,
  evitaSupplement,
  hamiltonSource,
  hamiltonTrainingSource,
  pbManual,
  pbProductSource,
  servoGuide,
  servoProductSource,
  simulatorReferenceEditorial,
} from "./reference-sources";

type Family = (typeof ventilationModeEntries)[number]["id"];

type EquipmentMode = {
  family: Family;
  label: string;
  detail: string;
  source: Reference;
  locator: string;
};

type EquipmentEntry = {
  id: string;
  manufacturer: string;
  model: string;
  category: string;
  documentation: string;
  patientGroups: string;
  therapyTypes: string;
  options: string;
  controls: string;
  ranges: string;
  measurements: string;
  alarms: string;
  modes: EquipmentMode[];
  references: Reference[];
  training?: Reference;
};

export const equipmentProfiles = [
  {
    id: "hamilton-c6",
    manufacturer: "Hamilton Medical",
    model: "HAMILTON-C6",
    category: "ICU ventilator",
    documentation: "USA operator’s manual 10196176/00, software 1.2.x",
    patientGroups:
      "Adult/pediatric and neonatal categories. Chapter 7 identifies which modes apply to each category.",
    therapyTypes:
      "Invasive and noninvasive ventilation, with separate modes and patient-group constraints.",
    options:
      "The configured naming convention can change what you see on screen. Compare the mode table and appendix for the installed software.",
    controls:
      "Vₜ in mL, PEEP/CPAP and ΔPcontrol in cm H₂O, P-ramp in ms, and ETS as a percentage. Which controls appear depends on the mode.",
    ranges:
      "Section 16.5 lists the adult/pediatric PEEP/CPAP control range as 0–50 cm H₂O. This is a device specification.",
    measurements:
      "Section 16.6 lists peak, mean and plateau pressures, along with volume and timing measurements.",
    alarms:
      "Section 5.5.4 describes how enabled apnea backup responds to missing breaths. Section 16.7 inventories configurable alarm thresholds.",
    modes: [
      {
        family: "volume-assist-control",
        label: "(S)CMV",
        detail: "Volume- and flow-controlled mandatory breaths.",
        source: hamiltonSource,
        locator: "§7.2.1, p. 126",
      },
      {
        family: "pressure-assist-control",
        label: "PCV+",
        detail:
          "Pressure-controlled mandatory breaths. The selected pressure is above PEEP.",
        source: hamiltonSource,
        locator: "§7.4.1, p. 132",
      },
      {
        family: "pressure-support",
        label: "SPONT",
        detail:
          "The device supports spontaneous breaths with a pressure target. The label also permits manually initiated mandatory breaths.",
        source: hamiltonSource,
        locator: "§7.4.6, p. 137",
      },
      {
        family: "simv",
        label: "SIMV / PSIMV+ / APVsimv",
        detail:
          "These versions use different mandatory-breath controls. Check the manual section for the specific mode.",
        source: hamiltonSource,
        locator: "§§7.2.2, 7.3.2 and 7.4.2–7.4.3",
      },
      {
        family: "adaptive-volume-target",
        label: "APVcmv / (S)CMV+",
        detail:
          "The device adjusts pressure between mandatory breaths toward target Vₜ, within its pressure boundary.",
        source: hamiltonSource,
        locator: "§7.3.1, p. 129",
      },
      {
        family: "aprv",
        label: "APRV",
        detail:
          "The manual describes timing at the high and low pressures and spontaneous breathing throughout the cycle.",
        source: hamiltonSource,
        locator: "§7.4.5, p. 136",
      },
      {
        family: "noninvasive-bilevel",
        label: "NIV-ST",
        detail:
          "Patient-triggered breaths are flow-cycled and timed mandatory breaths are time-cycled in this implementation.",
        source: hamiltonSource,
        locator: "§7.6.2, p. 142",
      },
      {
        family: "adaptive-support-ventilation",
        label: "ASV",
        detail:
          "The controller adapts inspiratory pressure and mandatory rate in pursuit of the selected target. The manual excludes the neonatal patient group.",
        source: hamiltonSource,
        locator: "§7.5.1, pp. 138–140",
      },
    ],
    references: [hamiltonSource],
    training: hamiltonTrainingSource,
  },
  {
    id: "servo-u",
    manufacturer: "Getinge",
    model: "Servo-u",
    category: "ICU ventilator",
    documentation:
      "International startup guide MX-5948 Rev07, software 4.1. Supplemented by the US product overview.",
    patientGroups:
      "Adult and pediatric categories. The 4.1 guide identifies neonatal as an option.",
    therapyTypes:
      "Invasive and noninvasive categories. Refer to the locally applicable user’s manual for mode eligibility.",
    options:
      "The 4.1 guide identifies all noninvasive modes as optional. Getinge’s US overview describes NAVA and Automode with region-dependent availability.",
    controls:
      "The guide distinguishes supported mode controls, including apnea time, and controlled mode settings. Section 9.3 describes the PRVC targets for volume, inspiratory time and rate.",
    ranges:
      "Use the mode-specific range table in the user’s manual for the exact revision and region.",
    measurements:
      "The startup guide describes pressure and flow waveform views and explains plateau pressure measurement during an inspiratory hold.",
    alarms:
      "Section 2 demonstrates alarm handling, including the distinction between an active alarm and a silenced signal.",
    modes: [
      {
        family: "adaptive-volume-target",
        label: "PRVC",
        detail:
          "The controller adjusts inspiratory pressure across breaths in pursuit of a set tidal volume. The product overview describes separate regulation for controlled and assisted breaths.",
        source: servoProductSource,
        locator: "Target protective tidal volumes",
      },
      {
        family: "pressure-support",
        label: "PS / NIV PS",
        detail:
          "PS is listed in the PC-to-PS Automode pairing. The 4.1 international guide lists adult and pediatric NIV PS with the relevant option.",
        source: servoGuide,
        locator: "§§1.4 and 9.2",
      },
      {
        family: "cpap",
        label: "Nasal CPAP",
        detail:
          "Listed for pediatric and neonatal categories in the 4.1 international startup guide, subject to the noninvasive options.",
        source: servoGuide,
        locator: "§1.4, p. 12",
      },
      {
        family: "nava",
        label: "NAVA / NIV NAVA",
        detail:
          "Getinge documents invasive and noninvasive use of diaphragmatic electrical activity to support breathing, subject to configuration.",
        source: servoGuide,
        locator: "§5, pp. 32–34",
      },
    ],
    references: [servoGuide, servoProductSource],
  },
  {
    id: "puritan-bennett-980",
    manufacturer: "Medtronic",
    model: "Puritan Bennett 980",
    category: "Legacy ICU ventilator",
    documentation:
      "English operator’s manual 10077893 Rev J, July 2018. Medtronic ended manufacturing in March 2024.",
    patientGroups:
      "Neonatal through adult, subject to device options, appropriate circuit and applicable indications.",
    therapyTypes:
      "Invasive and noninvasive ventilation. Selected breath types have narrower indications.",
    options:
      "BiLevel and PAV+ appear in the operating documentation as software options. Check the exact installed configuration.",
    controls:
      "Vₜ in mL, peak inspiratory flow in L/min, PEEP in cm H₂O, rise time as a percentage, and ESENS as a percentage for applicable supported breaths.",
    ranges:
      "Table 11-9 lists ranges by circuit and mode. For example, adult VC apnea peak flow spans 3–150 L/min in Rev J. That is a configuration-specific machine range.",
    measurements:
      "Table 11-11 distinguishes patient data such as inspired and exhaled tidal volumes and peak circuit pressure from settings.",
    alarms:
      "The VC+ description links separate volume-not-delivered and low-circuit-pressure alarms to mode-specific behavior. See Table 6-5 for alarm conditions.",
    modes: [
      {
        family: "volume-assist-control",
        label: "A/C with VC",
        detail:
          "A/C defines the sequence and VC the mandatory breath type. The manual describes set peak flow and the flow pattern.",
        source: pbManual,
        locator: "§§10.7.1 and 10.9",
      },
      {
        family: "pressure-assist-control",
        label: "A/C with PC",
        detail:
          "The PC mandatory type targets a set pressure above PEEP for the selected inspiratory time.",
        source: pbManual,
        locator: "§10.7.2, pp. 10-15–10-16",
      },
      {
        family: "pressure-support",
        label: "SPONT with PS",
        detail:
          "PS is a spontaneous breath type in this configuration. PSUPP and ESENS describe the support and cycling controls.",
        source: pbManual,
        locator: "§§10.8–10.8.1",
      },
      {
        family: "simv",
        label: "SIMV",
        detail:
          "Choose a mandatory breath type separately from the spontaneous breath type.",
        source: pbManual,
        locator: "§§4.5 and 10.10",
      },
      {
        family: "cpap",
        label: "CPAP",
        detail:
          "In the cited revision, the CPAP mode is restricted to a neonatal circuit with the noninvasive ventilation type.",
        source: pbManual,
        locator: "§4.5, p. 4-9",
      },
      {
        family: "adaptive-volume-target",
        label: "VC+",
        detail:
          "VC+ is a mandatory breath type with pressure adjustment over successive breaths. The Rev J manual specifies its startup behavior and pressure limits.",
        source: pbManual,
        locator: "§10.7.3, pp. 10-16–10-17",
      },
      {
        family: "volume-support",
        label: "VS",
        detail:
          "The manual describes VS as a spontaneous breath type with pressure adjusted across breaths toward the set support volume.",
        source: pbManual,
        locator: "§10.8.2, pp. 10-20–10-22",
      },
      {
        family: "proportional-assist",
        label: "PAV+",
        detail:
          "The manual describes proportional assistance based on estimates of respiratory mechanics. PAV+ is an optional feature.",
        source: pbManual,
        locator: "Appendix C, especially §C.5.4",
      },
    ],
    references: [pbManual, pbProductSource],
  },
  {
    id: "evita-v800",
    manufacturer: "Dräger",
    model: "Evita V800",
    category: "ICU ventilator",
    documentation:
      "Software 2.n IFU supplement 9513302, edition 1, and English V800 technical data sheet. Verify the locally applicable IFU.",
    patientGroups:
      "Adult, pediatric and neonatal categories. The supplement lists neonatal ventilation as a configuration option.",
    therapyTypes:
      "Invasive ventilation, noninvasive ventilation and oxygen therapy. The software supplement lists relevant options.",
    options:
      "The 2.n supplement lists PC-APRV, AutoFlow/Volume Guarantee, PC-PSV and NIV among software options. Check the hardware/software combinations listed for the specific release.",
    controls:
      "Vₜ in mL, Flow in L/min, PEEP and Pinsp in cm H₂O, and Slope in seconds. APRV presents separate high- and low-level pressures and durations.",
    ranges:
      "The data sheet lists an adult tidal volume range of 100–3000 mL. This is a machine range and applicability depends on the configuration.",
    measurements:
      "The data sheet lists inspired and exhaled tidal volume, spontaneous and mandatory rates, and waveform ranges.",
    alarms:
      "The data sheet lists high airway pressure, high/low minute volume and high/low inspiratory oxygen concentration under alarms and monitoring.",
    modes: [
      {
        family: "volume-assist-control",
        label: "VC-AC",
        detail:
          "Listed as a volume-controlled mode. Applying AutoFlow changes its behavior.",
        source: evitaDataSheet,
        locator: "Ventilation settings, p. 2",
      },
      {
        family: "pressure-assist-control",
        label: "PC-AC",
        detail:
          "Listed as pressure-controlled assist-control. Check the device’s Pinsp convention before comparing setting names.",
        source: evitaDataSheet,
        locator: "Ventilation settings, pp. 2–3",
      },
      {
        family: "pressure-support",
        label: "SPN-CPAP/PS",
        detail:
          "A spontaneous support mode that combines a CPAP baseline and pressure support.",
        source: evitaDataSheet,
        locator: "Spontaneous breathing support, p. 2",
      },
      {
        family: "cpap",
        label: "SPN-CPAP",
        detail:
          "Named in the data sheet. The software supplement links this mode’s availability to NIV and neonatal options.",
        source: evitaSupplement,
        locator: "Options table, pp. 3–4",
      },
      {
        family: "simv",
        label: "VC-SIMV / PC-SIMV",
        detail:
          "Volume- and pressure-controlled SIMV have distinct mode labels.",
        source: evitaDataSheet,
        locator: "Ventilation settings, p. 2",
      },
      {
        family: "adaptive-volume-target",
        label: "AutoFlow",
        detail:
          "An enhancement for selected volume-controlled modes. The 2.n supplement treats AutoFlow and Volume Guarantee as an option package.",
        source: evitaSupplement,
        locator: "Software options, p. 3",
      },
      {
        family: "aprv",
        label: "PC-APRV",
        detail:
          "The specifications list high/low pressures and durations plus an optional expiratory flow termination criterion.",
        source: evitaDataSheet,
        locator: "APRV specifications, p. 3",
      },
      {
        family: "volume-support",
        label: "SPN-CPAP/VS",
        detail:
          "The supplement lists this enhancement with the AutoFlow/Volume Guarantee option package. Refer to the applicable IFU for the exact algorithm.",
        source: evitaSupplement,
        locator: "Software options, p. 3",
      },
    ],
    references: [evitaSupplement, evitaDataSheet],
  },
] satisfies EquipmentEntry[];

export const equipmentReference = {
  title: "Ventilator equipment library",
  href: "/simulator/equipment",
  description:
    "Compare documented names, options and measurements across four ICU ventilators. Open the manufacturer source for the exact revision.",
  editorial: simulatorReferenceEditorial(),
  references: [
    ...new Set(equipmentProfiles.flatMap((equipment) => equipment.references)),
    hamiltonTrainingSource,
  ],
};

export type VentilatorEquipment = EquipmentEntry;
