import {
  autoflowSource,
  evitaDataSheet,
  hamiltonSource,
  navaSource,
  pbManual,
  servoGuide,
  servoProductSource,
  simulatorReferenceEditorial,
  targetingSource,
  taxonomySource,
} from "./reference-sources";
import type { Reference } from "@/lib/editorial";

type ModeEntry = {
  id: string;
  title: string;
  aliases: string;
  summary: string;
  control: string;
  sequence: string;
  targeting: string;
  trigger: string;
  cycle: string;
  observe: string;
  boundary: string;
  practice?: "vc" | "pc" | "psv" | "cpap";
  references: Reference[];
};

export const ventilationModeEntries = [
  {
    id: "volume-assist-control",
    title: "Volume assist-control",
    aliases: "VC A/C · VC-AC",
    summary:
      "Volume and inspiratory flow define the mandatory breath. Airway pressure varies with resistance, compliance and effort, so pressure can change even when delivered volume stays the same.",
    control: "Volume and flow",
    sequence:
      "Continuous mandatory. A patient-triggered breath still receives the mandatory breath pattern.",
    targeting:
      "Set-point volume and flow delivery, subject to pressure limits.",
    trigger: "Time or patient effort detected by the ventilator.",
    cycle:
      "The programmed inspiration ends after its delivery interval and any selected pause. A pressure limit can end inspiration sooner.",
    observe:
      "Compare peak pressure and inspired volume as resistance changes. Interpret a plateau only after a valid zero-flow hold.",
    boundary:
      "The adult generic exercise uses constant flow. Device flow patterns and pressure-limit behavior vary.",
    practice: "vc",
    references: [taxonomySource, hamiltonSource, pbManual],
  },
  {
    id: "pressure-assist-control",
    title: "Pressure assist-control",
    aliases: "PC A/C · PC-AC · PCV+",
    summary:
      "The ventilator targets inspiratory pressure during each mandatory breath. Delivered volume depends on the pressure difference, inspiratory time, mechanics and effort.",
    control: "Airway pressure",
    sequence:
      "Continuous mandatory. Patient-triggered and time-triggered breaths use the pressure-control pattern.",
    targeting: "Set-point pressure target.",
    trigger: "Time or patient effort detected by the ventilator.",
    cycle: "The set inspiratory time ends the breath under normal operation.",
    observe:
      "Compare exhaled tidal volume and the flow waveform at two compliance values while keeping the pressure target fixed.",
    boundary:
      "Lung Learn uses pressure above PEEP. Check the actual device convention for pressure labels and ranges.",
    practice: "pc",
    references: [taxonomySource, hamiltonSource, pbManual, evitaDataSheet],
  },
  {
    id: "pressure-support",
    title: "Pressure support",
    aliases: "PSV · PS · SPONT · SPN-CPAP/PS",
    summary:
      "Patient effort starts a breath and the ventilator raises airway pressure above baseline. When inspiratory flow falls enough, the ventilator usually returns to baseline.",
    control: "Airway pressure",
    sequence:
      "Spontaneous supported breaths. Backup ventilation, where configured, delivers mandatory breaths during apnea.",
    targeting: "Set-point pressure support above baseline.",
    trigger:
      "Patient effort detected by the ventilator, commonly via flow or a pressure change.",
    cycle:
      "Usually a fraction of peak inspiratory flow. Device-specific time and safety limits can also end a breath.",
    observe:
      "Watch the inspiratory flow and exhaled volume as effort changes. Compare inspiratory duration at two cycle thresholds.",
    boundary:
      "Tidal volume and respiratory rate vary. A leak can change the trigger or cycling behavior on actual equipment.",
    practice: "psv",
    references: [taxonomySource, hamiltonSource, pbManual],
  },
  {
    id: "cpap",
    title: "Continuous positive airway pressure",
    aliases: "CPAP · SPN-CPAP · nasal CPAP",
    summary:
      "A single positive airway-pressure baseline is maintained while the patient generates spontaneous breaths. The CPAP baseline stays the same during inspiration and expiration in the generic exercise.",
    control: "Continuous airway-pressure baseline",
    sequence: "Spontaneous breathing",
    targeting:
      "One set baseline with no additional inspiratory pressure support in this exercise.",
    trigger: "Patient starts inspiration with respiratory muscle effort.",
    cycle:
      "Patient effort and passive respiratory mechanics govern the transition to exhalation.",
    observe:
      "Follow flow and volume while the airway pressure remains at its set baseline.",
    boundary:
      "Device labels may combine CPAP and pressure support. For example, SPN-CPAP/PS names a pressure support option, and nasal CPAP availability is age- and configuration-specific.",
    practice: "cpap",
    references: [taxonomySource, evitaDataSheet, servoGuide, pbManual],
  },
  {
    id: "simv",
    title: "Synchronized intermittent mandatory ventilation",
    aliases: "SIMV · VC-SIMV · PC-SIMV · APVsimv",
    summary:
      "Mandatory breaths occur on a schedule with an opportunity to synchronize to patient effort. Spontaneous breaths can occur between them, with or without pressure support depending on the setup.",
    control: "Volume or pressure for mandatory breaths, depending on mode.",
    sequence:
      "Intermittent mandatory, with spontaneous breaths between scheduled mandatory breaths.",
    targeting:
      "Set-point volume or pressure, or adaptive pressure with a volume target depending on the mandatory type.",
    trigger:
      "Time or eligible effort within a synchronization window for mandatory breaths. Other spontaneous breaths depend on effort.",
    cycle:
      "Depends on the active breath type. A pressure-controlled mandatory breath is time-cycled and a pressure-supported spontaneous breath is usually flow-cycled.",
    observe:
      "Separate mandatory and spontaneous breaths before comparing displayed rate or tidal volume.",
    boundary:
      "Synchronization windows, timing resets and spontaneous support differ across devices and mode configurations.",
    references: [taxonomySource, hamiltonSource, pbManual],
  },
  {
    id: "adaptive-volume-target",
    title: "Adaptive pressure control with a volume target",
    aliases: "PRVC · APVcmv · APVsimv · VC+ · AutoFlow · Volume Guarantee",
    summary:
      "A ventilator can deliver pressure-controlled breaths and alter the pressure target across breaths in pursuit of a tidal volume goal. That means the volume goal and the breath’s control variable can differ.",
    control: "Pressure during an individual breath.",
    sequence:
      "Continuous mandatory or intermittent mandatory depending on the implementation. Adaptive targeting also exists in selected spontaneous modes.",
    targeting:
      "Adaptive. A controller revises pressure from breath to breath based on its algorithm and observations.",
    trigger:
      "Depends on the breath sequence, for example time or patient effort in continuous mandatory configurations.",
    cycle:
      "Normally time for pressure-controlled mandatory breaths. Verify the timing of the selected implementation.",
    observe:
      "Track delivered volume and the trend in inspiratory pressure across multiple breaths, especially when mechanics or effort change.",
    boundary:
      "Pressure limits, startup breaths, leaks, and which volume the device measures can alter behavior. Dräger describes AutoFlow as an enhancement to selected volume-controlled modes.",
    references: [
      targetingSource,
      hamiltonSource,
      servoProductSource,
      pbManual,
      autoflowSource,
    ],
  },
  {
    id: "aprv",
    title: "Airway pressure release ventilation",
    aliases: "APRV · PC-APRV · Phigh · Plow · Thigh · Tlow",
    summary:
      "Airway pressure alternates between a high level and a lower release level. In implementations that permit it, the patient can breathe spontaneously during one or both pressure levels.",
    control: "Two airway-pressure levels",
    sequence:
      "Timed releases with spontaneous breathing where the device permits it.",
    targeting:
      "Pressure levels with set timing or a device-specific release option.",
    trigger:
      "The ventilator schedules the pressure-level transitions. The patient can initiate separate spontaneous efforts.",
    cycle:
      "The high-level time determines the scheduled release. The low-level time or an applicable release algorithm determines return to the high level.",
    observe:
      "Look at expiratory flow during a release and distinguish a pressure-level transition from spontaneous effort.",
    boundary:
      "An invasive two-level mode and mask bilevel support can use similar language while operating differently. The library gives no settings prescription.",
    references: [taxonomySource, hamiltonSource, evitaDataSheet],
  },
  {
    id: "noninvasive-bilevel",
    title: "Noninvasive bilevel ventilation",
    aliases: "Bilevel PAP · BPAP · NIV-ST · S/T · IPAP · EPAP",
    summary:
      "Inspiratory pressure is higher than expiratory pressure. The difference between IPAP and EPAP describes the pressure support in this naming convention. A timed backup can provide breaths when patient effort is absent or infrequent.",
    control: "Airway pressure",
    sequence:
      "Spontaneous supported breaths, with timed mandatory breaths in spontaneous/timed configurations.",
    targeting:
      "Set-point pressure targets. The device may express inspiration as IPAP or as pressure above EPAP.",
    trigger:
      "Detected effort in spontaneous breaths. The ventilator can initiate timed backup breaths where the selected mode supports them.",
    cycle:
      "Usually flow for spontaneous pressure-supported breaths and elapsed time for a timed breath. Check the device and limits.",
    observe:
      "Identify the baseline and inspiratory pressure before comparing pressure support. Consider mask leak when reading the timing of a breath.",
    boundary:
      "This entry describes noninvasive ventilation. Invasive two-level modes such as DuoPAP have different sequencing and applications.",
    references: [taxonomySource, hamiltonSource],
  },
  {
    id: "volume-support",
    title: "Volume support",
    aliases: "VS · SPN-CPAP/VS",
    summary:
      "The patient triggers spontaneous assisted breaths. The ventilator adjusts inspiratory pressure over successive breaths in pursuit of a tidal volume target.",
    control: "Airway pressure",
    sequence: "Spontaneous assisted breaths.",
    targeting: "Adaptive pressure with a volume target.",
    trigger: "Patient effort detected by the device.",
    cycle:
      "End-of-inspiration detection for the spontaneous breath, with device-specific safety limits.",
    observe:
      "Compare volume and pressure support across several breaths when the patient’s effort changes.",
    boundary:
      "Volume support and fixed pressure support can have similar-looking single breaths. Their pressure targets behave differently over time.",
    references: [targetingSource, pbManual],
  },
  {
    id: "proportional-assist",
    title: "Proportional assist ventilation",
    aliases: "PAV · PAV+",
    summary:
      "The ventilator assists inspiration in proportion to effort estimated from respiratory mechanics and measured flow and volume. Assist can vary within a breath as the patient’s demand changes.",
    control: "Airway pressure that varies with estimated effort.",
    sequence: "Spontaneous assisted breaths.",
    targeting:
      "Servo targeting. The PB980 PAV+ implementation uses estimates of resistance and compliance to set assistance.",
    trigger: "Patient effort detected by the ventilator.",
    cycle:
      "The PB980 uses an inspiratory flow threshold in L/min for transition to exhalation. Its pressure-support cycling threshold uses a percentage of peak flow.",
    observe:
      "Compare a variable support waveform with the fixed pressure target used in traditional pressure support.",
    boundary:
      "PAV+ is a software option with configuration requirements and safety limits.",
    references: [targetingSource, pbManual],
  },
  {
    id: "nava",
    title: "Neurally adjusted ventilatory assist",
    aliases: "NAVA · NIV NAVA · Edi",
    summary:
      "The electrical activity of the diaphragm, or Edi, is used to synchronize ventilation with respiratory drive and to scale assistance within a breath.",
    control: "Airway pressure that varies with the Edi signal.",
    sequence:
      "Spontaneous assisted breaths when neural control is available. Device-specific backup may be required.",
    targeting: "Servo targeting using the measured Edi signal.",
    trigger:
      "The Edi signal can trigger inspiration. Other trigger paths depend on the device and configuration.",
    cycle:
      "The Edi signal can determine the end of inspiration. Verify alternate cycling and backup limits in the applicable manual.",
    observe:
      "Compare the timing of the patient’s neural effort with the airway-pressure and flow waveforms.",
    boundary:
      "NAVA requires a suitable catheter and signal. A respiratory rate alone cannot substitute for the signal.",
    references: [navaSource, targetingSource, servoGuide, servoProductSource],
  },
  {
    id: "adaptive-support-ventilation",
    title: "Adaptive Support Ventilation",
    aliases: "ASV · %MinVol",
    summary:
      "Hamilton’s ASV uses a target for minute ventilation and measured mechanics to choose a breathing pattern. The device can change both the pressure target and mandatory breath rate as the patient’s contribution changes.",
    control: "Airway pressure for delivered breaths.",
    sequence:
      "Mandatory breaths, spontaneous supported breaths, or a mixture as patient activity changes.",
    targeting:
      "The device selects target rate and tidal volume, then adapts inspiratory pressure and mandatory rate to pursue the target pattern.",
    trigger: "Time or patient effort depending on the active breath.",
    cycle:
      "Device timing for pressure-controlled mandatory breaths and flow cycling for supported spontaneous breaths.",
    observe:
      "Distinguish measured rate, mandatory rate and the controller’s target breathing pattern.",
    boundary:
      "This entry refers to the HAMILTON-C6 software 1.2.x ASV description. The manual excludes neonatal use for ASV. Other closed-loop families use different inputs.",
    references: [targetingSource, hamiltonSource],
  },
] satisfies ModeEntry[];

export type VentilationMode = ModeEntry;

export const modeReference = {
  title: "Ventilator mode encyclopedia",
  href: "/simulator/modes",
  description:
    "Compare ventilator modes by control variable, breath sequence, trigger and cycling. Look up device names and try the available generic exercises.",
  editorial: simulatorReferenceEditorial(),
  references: [
    ...new Set(ventilationModeEntries.flatMap((mode) => mode.references)),
  ],
};
