/**
 * Deterministic, fictional adult teaching model. Pressures are gauge cm H₂O;
 * V is liters above the model's equilibrium at zero airway and muscle pressure,
 * not an anatomical lung volume. Positive flow enters the compartment and
 * positive muscle pressure represents inspiratory effort. The equation of motion
 * is Paw + Pmus = V / Crs + R × flow, with lung and chest wall elastances added.
 */
export const simulatorModes = ["vc", "pc", "psv", "cpap"] as const;
export type SimulatorMode = (typeof simulatorModes)[number];
export type VentilatorSettings = {
  mode: SimulatorMode;
  ratePerMinute: number;
  tidalVolumeMl: number;
  inspiratoryTimeSeconds: number;
  inspiratoryPauseSeconds: number;
  peepCmH2O: number;
  inspiratoryPressureCmH2O: number;
  supportPressureCmH2O: number;
  riseTimeSeconds: number;
  triggerLPerMinute: number;
  cyclePercent: number;
  pressureLimitCmH2O: number;
  backupAfterSeconds: number;
};
export type LungParameters = {
  lungComplianceMlPerCmH2O: number;
  chestWallComplianceMlPerCmH2O: number;
  inspiratoryResistanceCmH2OPerLPerSecond: number;
  expiratoryResistanceCmH2OPerLPerSecond: number;
  airwayResistanceCmH2OPerLPerSecond: number;
  effortCmH2O: number;
  spontaneousRatePerMinute: number;
  effortTimeSeconds: number;
};

export const defaultVentilatorSettings: Readonly<VentilatorSettings> = {
  mode: "vc",
  ratePerMinute: 12,
  tidalVolumeMl: 500,
  inspiratoryTimeSeconds: 1,
  inspiratoryPauseSeconds: 0.3,
  peepCmH2O: 5,
  inspiratoryPressureCmH2O: 15,
  supportPressureCmH2O: 10,
  riseTimeSeconds: 0.2,
  triggerLPerMinute: 2,
  cyclePercent: 25,
  pressureLimitCmH2O: 40,
  backupAfterSeconds: 5,
};

export const defaultLungParameters: Readonly<LungParameters> = {
  lungComplianceMlPerCmH2O: 100,
  chestWallComplianceMlPerCmH2O: 100,
  inspiratoryResistanceCmH2OPerLPerSecond: 8,
  expiratoryResistanceCmH2OPerLPerSecond: 10,
  airwayResistanceCmH2OPerLPerSecond: 2,
  effortCmH2O: 0,
  spontaneousRatePerMinute: 12,
  effortTimeSeconds: 0.85,
};

type Limits = Record<
  string,
  readonly [min: number, max: number, label: string, unit: string]
>;
export const ventilatorSettingLimits = {
  ratePerMinute: [5, 40, "Mandatory rate", "breaths/min"],
  tidalVolumeMl: [100, 1000, "Tidal volume", "mL"],
  inspiratoryTimeSeconds: [0.25, 2.5, "Inspiratory time", "s"],
  inspiratoryPauseSeconds: [0, 1, "Inspiratory pause", "s"],
  peepCmH2O: [0, 20, "PEEP", "cm H₂O"],
  inspiratoryPressureCmH2O: [
    2,
    35,
    "Inspiratory pressure above PEEP",
    "cm H₂O",
  ],
  supportPressureCmH2O: [2, 30, "Pressure support above PEEP", "cm H₂O"],
  riseTimeSeconds: [0.05, 0.6, "Rise time", "s"],
  triggerLPerMinute: [0.5, 10, "Flow trigger", "L/min"],
  cyclePercent: [5, 70, "Cycling threshold", "% of peak flow"],
  pressureLimitCmH2O: [10, 65, "Pressure limit", "cm H₂O"],
  backupAfterSeconds: [2, 20, "Backup breath interval", "s"],
} as const satisfies Record<
  Exclude<keyof VentilatorSettings, "mode">,
  Limits[string]
>;

export const lungParameterLimits = {
  lungComplianceMlPerCmH2O: [20, 200, "Lung compliance", "mL/cm H₂O"],
  chestWallComplianceMlPerCmH2O: [
    20,
    250,
    "Chest wall compliance",
    "mL/cm H₂O",
  ],
  inspiratoryResistanceCmH2OPerLPerSecond: [
    1,
    60,
    "Inspiratory resistance",
    "cm H₂O/(L/s)",
  ],
  expiratoryResistanceCmH2OPerLPerSecond: [
    1,
    80,
    "Expiratory resistance",
    "cm H₂O/(L/s)",
  ],
  airwayResistanceCmH2OPerLPerSecond: [
    0,
    20,
    "Artificial airway resistance",
    "cm H₂O/(L/s)",
  ],
  effortCmH2O: [0, 15, "Peak inspiratory effort", "cm H₂O"],
  spontaneousRatePerMinute: [
    0,
    40,
    "Patient respiratory drive rate",
    "breaths/min",
  ],
  effortTimeSeconds: [0.25, 2.5, "Inspiratory effort duration", "s"],
} as const satisfies Record<keyof LungParameters, Limits[string]>;

export const mechanicsStepSeconds = 0.005;
const minimumExpirationSeconds = 0.1;
const minimumSupportSeconds = 0.15;
const epsilon = 1e-9;
const breathWindowSeconds = 30;

function rangeIssues(limits: Limits, values: object) {
  const issues: string[] = [];
  for (const [key, [min, max, label, unit]] of Object.entries(limits)) {
    const value = (values as Record<string, unknown>)[key];
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < min ||
      value > max
    ) {
      issues.push(`${label} must be between ${min} and ${max} ${unit}.`);
    }
  }
  return issues;
}

export function validateVentilatorSettings(
  settings: VentilatorSettings,
): string[] {
  const issues = rangeIssues(ventilatorSettingLimits, settings);
  if (!simulatorModes.includes(settings.mode))
    issues.push("Select a supported simulation mode.");
  if (issues.length > 0) return issues;

  const {
    mode,
    peepCmH2O,
    pressureLimitCmH2O,
    inspiratoryTimeSeconds,
    riseTimeSeconds,
  } = settings;
  if (mode === "vc" || mode === "pc") {
    const totalInspiration =
      inspiratoryTimeSeconds +
      (mode === "vc" ? settings.inspiratoryPauseSeconds : 0);
    if (
      totalInspiration + minimumExpirationSeconds >
      60 / settings.ratePerMinute + epsilon
    ) {
      issues.push(
        "The selected rate and inspiratory timing must leave at least 0.10 s for expiration.",
      );
    }
  }
  if (mode !== "cpap" && peepCmH2O >= pressureLimitCmH2O) {
    issues.push("The pressure limit must be above PEEP.");
  }
  if (mode === "pc" || mode === "psv") {
    if (riseTimeSeconds >= inspiratoryTimeSeconds)
      issues.push("Rise time must be shorter than inspiratory time.");
    if (peepCmH2O + settings.inspiratoryPressureCmH2O > pressureLimitCmH2O) {
      issues.push(
        "PEEP plus inspiratory pressure must be at or below the pressure limit.",
      );
    }
  }
  if (mode === "psv") {
    if (peepCmH2O + settings.supportPressureCmH2O > pressureLimitCmH2O) {
      issues.push(
        "PEEP plus support pressure must be at or below the pressure limit.",
      );
    }
    if (
      inspiratoryTimeSeconds + minimumExpirationSeconds >
      settings.backupAfterSeconds + epsilon
    ) {
      issues.push(
        "The backup interval and inspiratory time must leave at least 0.10 s for expiration.",
      );
    }
  }
  return issues;
}

export function validateLungParameters(lung: LungParameters): string[] {
  const issues = rangeIssues(lungParameterLimits, lung);
  if (
    issues.length === 0 &&
    lung.spontaneousRatePerMinute > 0 &&
    lung.effortCmH2O > 0 &&
    lung.effortTimeSeconds + minimumExpirationSeconds >
      60 / lung.spontaneousRatePerMinute + epsilon
  ) {
    issues.push(
      "The chosen patient drive rate and effort duration must leave at least 0.10 s between efforts.",
    );
  }
  return issues;
}

type Phase = "inspiration" | "hold" | "expiration";
type Trigger = "time" | "patient" | "backup";
type BreathKind = "mandatory" | "spontaneous";
export type VentilationSample = {
  timeSeconds: number;
  pressureCmH2O: number;
  flowLPerMinute: number;
  volumeMl: number;
  musclePressureCmH2O: number;
  phase: Phase;
  trigger: Trigger | null;
  breath: BreathKind | null;
  pressureLimited: boolean;
};
export type CompletedVentilationBreath = {
  id: number;
  startSeconds: number;
  endSeconds: number;
  inspiredTidalVolumeMl: number;
  exhaledTidalVolumeMl: number;
  kind: BreathKind;
  trigger: Trigger | null;
  pressureLimited: boolean;
};
export type VentilationMeasurements = {
  peakPressureCmH2O: number | null;
  plateauPressureCmH2O: number | null;
  meanPressureCmH2O: number | null;
  totalPeepCmH2O: number | null;
  intrinsicPeepCmH2O: number | null;
  drivingPressureCmH2O: number | null;
  inspiredTidalVolumeMl: number | null;
  exhaledTidalVolumeMl: number | null;
  minuteVentilationLPerMinute: number | null;
  ratePerMinute: number | null;
  mandatoryRatePerMinute: number | null;
  spontaneousRatePerMinute: number | null;
  endExpiratoryVolumeMl: number | null;
  inspiratoryTimeSeconds: number | null;
  expiratoryTimeSeconds: number | null;
  timeConstantSeconds: number;
  inspiratoryTimeConstantSeconds: number;
  totalComplianceMlPerCmH2O: number;
  lastBreathPressureLimited: boolean;
};

function mechanics(lung: LungParameters) {
  const compliance =
    1 /
    (1000 / lung.lungComplianceMlPerCmH2O +
      1000 / lung.chestWallComplianceMlPerCmH2O);
  return {
    compliance,
    inspiratoryResistance:
      lung.inspiratoryResistanceCmH2OPerLPerSecond +
      lung.airwayResistanceCmH2OPerLPerSecond,
    expiratoryResistance:
      lung.expiratoryResistanceCmH2OPerLPerSecond +
      lung.airwayResistanceCmH2OPerLPerSecond,
    effortPeriod:
      lung.effortCmH2O > 0 && lung.spontaneousRatePerMinute > 0
        ? 60 / lung.spontaneousRatePerMinute
        : Infinity,
  };
}
type Mechanics = ReturnType<typeof mechanics>;

function pressureStep(
  model: Mechanics,
  volume: number,
  pressure: number,
  musclePressure: number,
) {
  const equilibrium = (pressure + musclePressure) * model.compliance;
  const resistance =
    equilibrium >= volume
      ? model.inspiratoryResistance
      : model.expiratoryResistance;
  const timeConstant = resistance * model.compliance;
  // Analytic RC update for pressure held over one time step, using expm1 for small steps.
  const change =
    (equilibrium - volume) * -Math.expm1(-mechanicsStepSeconds / timeConstant);
  return { change, flow: (equilibrium - (volume + change)) / timeConstant };
}

function imposedInspiration(breath: WorkingBreath, elapsed: number) {
  const { settings, kind } = breath;
  const abovePeep =
    kind === "spontaneous"
      ? settings.supportPressureCmH2O
      : settings.inspiratoryPressureCmH2O;
  return (
    settings.peepCmH2O +
    abovePeep * Math.min(1, elapsed / settings.riseTimeSeconds)
  );
}

type WorkingBreath = {
  id: number;
  startSeconds: number;
  startVolumeLiters: number;
  settings: VentilatorSettings;
  kind: BreathKind;
  trigger: Trigger | null;
  expirationStartedAt: number | null;
  peakPressure: number;
  pressureIntegral: number;
  peakFlow: number;
  inspiredLiters: number;
  exhaledLiters: number;
  plateau: number | null;
  mechanicalChange: boolean;
  pressureLimited: boolean;
};
type BreathRecord = CompletedVentilationBreath & {
  peakPressure: number;
  meanPressure: number;
  plateau: number | null;
  intrinsicPeep: number | null;
  totalPeep: number | null;
  drivingPressure: number | null;
  endExpiratoryVolumeMl: number;
  inspiratoryTimeSeconds: number;
  expiratoryTimeSeconds: number;
};

function summarizeBreath(
  breath: WorkingBreath,
  endSeconds: number,
  endVolumeLiters: number,
  model: Mechanics,
  peepCmH2O: number,
): BreathRecord {
  const startRecoilPressure = breath.startVolumeLiters / model.compliance;
  const endRecoilPressure = endVolumeLiters / model.compliance;
  const stablePassivePeep =
    model.effortPeriod === Infinity &&
    !breath.mechanicalChange &&
    breath.settings.peepCmH2O === peepCmH2O;
  // Report the completed expiration's recoil, but pair a plateau with the
  // recoil at the start of its own inflation when estimating driving pressure.
  const endPeepIsEstimable =
    stablePassivePeep && endRecoilPressure >= peepCmH2O - epsilon;
  const startPeepIsEstimable =
    stablePassivePeep && startRecoilPressure >= peepCmH2O - epsilon;
  const expirationStartedAt = breath.expirationStartedAt ?? endSeconds;
  return {
    id: breath.id,
    startSeconds: breath.startSeconds,
    endSeconds,
    kind: breath.kind,
    trigger: breath.trigger,
    pressureLimited: breath.pressureLimited,
    inspiredTidalVolumeMl: breath.inspiredLiters * 1000,
    exhaledTidalVolumeMl: breath.exhaledLiters * 1000,
    peakPressure: breath.peakPressure,
    meanPressure: breath.pressureIntegral / (endSeconds - breath.startSeconds),
    plateau: breath.plateau,
    intrinsicPeep: endPeepIsEstimable
      ? Math.max(0, endRecoilPressure - peepCmH2O)
      : null,
    totalPeep: endPeepIsEstimable ? endRecoilPressure : null,
    drivingPressure:
      breath.plateau !== null && startPeepIsEstimable
        ? breath.plateau - startRecoilPressure
        : null,
    endExpiratoryVolumeMl: endVolumeLiters * 1000,
    inspiratoryTimeSeconds: expirationStartedAt - breath.startSeconds,
    expiratoryTimeSeconds: endSeconds - expirationStartedAt,
  };
}

/** One independently clocked fictional compartment. Call step() once per fixed interval.
 * Settings are latched at inspiration and changes preserve accumulated volume.
 * Completed breath measurements use onset to onset, including passive expiration.
 */
export function createVentilationEngine(
  initialSettings: VentilatorSettings = defaultVentilatorSettings,
  initialLung: LungParameters = defaultLungParameters,
) {
  const initialIssues = [
    ...validateVentilatorSettings(initialSettings),
    ...validateLungParameters(initialLung),
  ];
  if (initialIssues.length > 0) throw new RangeError(initialIssues.join(" "));

  let settings = { ...initialSettings };
  let lung = { ...initialLung };
  let model = mechanics(lung);
  let stepCount = 0;
  let breathSequence = 0;
  let volume = settings.peepCmH2O * model.compliance;
  let effortTime = 0;
  let triggeredThisEffort = false;
  let activeBreath: WorkingBreath | null = null;
  let phase: Phase = "expiration";
  let failure: string | null = null;
  const recent: BreathRecord[] = [];
  let latest: VentilationSample = {
    timeSeconds: 0,
    pressureCmH2O: settings.peepCmH2O,
    flowLPerMinute: 0,
    volumeMl: volume * 1000,
    musclePressureCmH2O: 0,
    phase,
    trigger: null,
    breath: null,
    pressureLimited: false,
  };

  function startBreath(
    time: number,
    kind: BreathKind,
    trigger: Trigger | null,
  ) {
    if (activeBreath)
      recent.push(
        summarizeBreath(activeBreath, time, volume, model, settings.peepCmH2O),
      );
    activeBreath = {
      id: ++breathSequence,
      startSeconds: time,
      startVolumeLiters: volume,
      settings,
      kind,
      trigger,
      expirationStartedAt: null,
      peakPressure: settings.peepCmH2O,
      pressureIntegral: 0,
      peakFlow: 0,
      inspiredLiters: 0,
      exhaledLiters: 0,
      plateau: null,
      mechanicalChange: false,
      pressureLimited: false,
    };
    phase = "inspiration";
  }

  function beginExpiration(breath: WorkingBreath, time: number) {
    phase = "expiration";
    breath.expirationStartedAt = time;
  }

  function step(): VentilationSample {
    if (failure) throw new RangeError(failure);
    const time = stepCount * mechanicsStepSeconds;
    const finiteDrive = model.effortPeriod !== Infinity;
    const midpoint = effortTime + mechanicsStepSeconds / 2;
    const musclePressure =
      finiteDrive && midpoint < lung.effortTimeSeconds
        ? lung.effortCmH2O *
          Math.sin((Math.PI * midpoint) / lung.effortTimeSeconds) ** 2
        : 0;
    let marker: Trigger | null = null;

    if (activeBreath && phase !== "expiration") {
      const breath = activeBreath;
      const elapsed = time - breath.startSeconds;
      const config = breath.settings;
      if (config.mode === "cpap") {
        const next = pressureStep(
          model,
          volume,
          settings.peepCmH2O,
          musclePressure,
        );
        if (next.flow <= 0) beginExpiration(breath, time);
      } else if (config.mode === "vc") {
        const endFlow = elapsed + epsilon >= config.inspiratoryTimeSeconds;
        const endHold =
          elapsed + epsilon >=
          config.inspiratoryTimeSeconds + config.inspiratoryPauseSeconds;
        // With flow held at zero, airway pressure can still rise as the
        // patient's inspiratory effort wanes or compliance changes.
        if (
          endFlow &&
          !endHold &&
          volume / model.compliance - musclePressure >
            config.pressureLimitCmH2O + epsilon
        ) {
          breath.pressureLimited = true;
        }
        if (breath.pressureLimited || endHold) {
          if (
            phase === "hold" &&
            config.inspiratoryPauseSeconds >= 0.3 &&
            !breath.pressureLimited &&
            !breath.mechanicalChange &&
            !finiteDrive
          ) {
            breath.plateau = volume / model.compliance;
          }
          beginExpiration(breath, time);
        } else if (endFlow) {
          phase = "hold";
        }
      } else {
        const hasFlowCycling =
          config.mode === "psv" && breath.kind === "spontaneous";
        const meetsFlowCycle =
          hasFlowCycling &&
          elapsed >= Math.max(minimumSupportSeconds, config.riseTimeSeconds) &&
          breath.peakFlow > 0 &&
          latest.flowLPerMinute / 60 <=
            (breath.peakFlow * config.cyclePercent) / 100;
        if (
          meetsFlowCycle ||
          elapsed + epsilon >= config.inspiratoryTimeSeconds
        )
          beginExpiration(breath, time);
      }
    }

    if (phase === "expiration") {
      const canInspire =
        !activeBreath ||
        (activeBreath.expirationStartedAt !== null &&
          time - activeBreath.expirationStartedAt + epsilon >=
            minimumExpirationSeconds);
      if (canInspire) {
        const expiration = pressureStep(
          model,
          volume,
          settings.peepCmH2O,
          musclePressure,
        );
        const threshold =
          settings.mode === "cpap" ? 0.5 : settings.triggerLPerMinute;
        const patientEffort =
          !triggeredThisEffort &&
          musclePressure > 0 &&
          expiration.flow * 60 >= threshold;
        const sinceStart = time - (activeBreath?.startSeconds ?? 0);
        if (patientEffort) {
          triggeredThisEffort = true;
          marker = settings.mode === "cpap" ? null : "patient";
          startBreath(
            time,
            settings.mode === "psv" || settings.mode === "cpap"
              ? "spontaneous"
              : "mandatory",
            marker,
          );
        } else if (
          (settings.mode === "vc" || settings.mode === "pc") &&
          (!activeBreath || sinceStart + epsilon >= 60 / settings.ratePerMinute)
        ) {
          marker = "time";
          startBreath(time, "mandatory", marker);
        } else if (
          settings.mode === "psv" &&
          sinceStart + epsilon >= settings.backupAfterSeconds
        ) {
          marker = "backup";
          startBreath(time, "mandatory", marker);
        }
      }
    }

    let pressure = settings.peepCmH2O;
    let peakPressure = pressure;
    let delta;
    if (activeBreath && phase === "hold") {
      pressure = volume / model.compliance - musclePressure;
      peakPressure = pressure;
      delta = { change: 0, flow: 0 };
    } else if (
      activeBreath &&
      phase === "inspiration" &&
      activeBreath.settings.mode === "vc"
    ) {
      const config = activeBreath.settings;
      const flow = config.tidalVolumeMl / 1000 / config.inspiratoryTimeSeconds;
      const elapsed = time - activeBreath.startSeconds;
      const requestedChange =
        flow *
        Math.min(mechanicsStepSeconds, config.inspiratoryTimeSeconds - elapsed);
      const availableChange =
        model.compliance *
          (config.pressureLimitCmH2O +
            musclePressure -
            model.inspiratoryResistance * flow) -
        volume;
      if (availableChange < requestedChange - epsilon) {
        activeBreath.pressureLimited = true;
      }
      const change = Math.max(0, Math.min(requestedChange, availableChange));
      if (activeBreath.pressureLimited && change <= epsilon) {
        // There is no solution at the requested positive flow below the limit.
        // The teaching controller terminates inflation instead of claiming delivery.
        beginExpiration(activeBreath, time);
        delta = pressureStep(model, volume, pressure, musclePressure);
      } else {
        delta = { change, flow };
        pressure =
          (volume + change / 2) / model.compliance +
          model.inspiratoryResistance * flow -
          musclePressure;
        peakPressure =
          (volume + change) / model.compliance +
          model.inspiratoryResistance * flow -
          musclePressure;
      }
    } else {
      if (
        activeBreath &&
        phase === "inspiration" &&
        activeBreath.settings.mode !== "cpap"
      ) {
        pressure = imposedInspiration(
          activeBreath,
          time - activeBreath.startSeconds + mechanicsStepSeconds / 2,
        );
        peakPressure = pressure;
      }
      delta = pressureStep(model, volume, pressure, musclePressure);
    }

    const nextVolume = volume + delta.change;
    if (
      !Number.isFinite(peakPressure) ||
      !Number.isFinite(delta.flow) ||
      !Number.isFinite(nextVolume) ||
      nextVolume < -epsilon ||
      nextVolume > 5
    ) {
      failure =
        "The settings take this fictional adult model outside its supported volume range (0–5 L above model equilibrium). Reset and choose a different configuration.";
      throw new RangeError(failure);
    }
    if (activeBreath) {
      activeBreath.peakPressure = Math.max(
        activeBreath.peakPressure,
        peakPressure,
      );
      activeBreath.pressureIntegral += pressure * mechanicsStepSeconds;
      activeBreath.peakFlow = Math.max(activeBreath.peakFlow, delta.flow);
      activeBreath.inspiredLiters += Math.max(0, delta.change);
      activeBreath.exhaledLiters += Math.max(0, -delta.change);
    }
    volume = nextVolume;
    stepCount++;
    if (finiteDrive) {
      effortTime += mechanicsStepSeconds;
      if (effortTime + epsilon >= model.effortPeriod) {
        effortTime = Math.max(0, effortTime - model.effortPeriod);
        triggeredThisEffort = false;
      }
    }
    const timeSeconds = stepCount * mechanicsStepSeconds;
    while (
      recent[0] &&
      recent[0].endSeconds < timeSeconds - breathWindowSeconds
    )
      recent.shift();
    latest = {
      timeSeconds,
      pressureCmH2O: peakPressure,
      flowLPerMinute: delta.flow * 60,
      volumeMl: volume * 1000,
      musclePressureCmH2O: musclePressure,
      phase,
      trigger: marker,
      breath: activeBreath?.kind ?? null,
      pressureLimited: activeBreath?.pressureLimited ?? false,
    };
    return { ...latest };
  }

  function measurements(): VentilationMeasurements {
    const first = recent[0];
    const last = recent.at(-1);
    // Counts and volumes cover completed intervals only. Their denominator
    // must end with the last completed breath, not the ongoing cycle.
    const minutes =
      first && last ? (last.endSeconds - first.startSeconds) / 60 : null;
    const mandatory = recent.filter((item) => item.kind === "mandatory").length;
    return {
      peakPressureCmH2O: last?.peakPressure ?? null,
      plateauPressureCmH2O: last?.plateau ?? null,
      meanPressureCmH2O: last?.meanPressure ?? null,
      totalPeepCmH2O: last?.totalPeep ?? null,
      intrinsicPeepCmH2O: last?.intrinsicPeep ?? null,
      drivingPressureCmH2O: last?.drivingPressure ?? null,
      inspiredTidalVolumeMl: last?.inspiredTidalVolumeMl ?? null,
      exhaledTidalVolumeMl: last?.exhaledTidalVolumeMl ?? null,
      minuteVentilationLPerMinute: minutes
        ? recent.reduce(
            (sum, item) => sum + item.exhaledTidalVolumeMl / 1000,
            0,
          ) / minutes
        : null,
      ratePerMinute: minutes ? recent.length / minutes : null,
      mandatoryRatePerMinute: minutes ? mandatory / minutes : null,
      spontaneousRatePerMinute: minutes
        ? (recent.length - mandatory) / minutes
        : null,
      endExpiratoryVolumeMl: last?.endExpiratoryVolumeMl ?? null,
      inspiratoryTimeSeconds: last?.inspiratoryTimeSeconds ?? null,
      expiratoryTimeSeconds: last?.expiratoryTimeSeconds ?? null,
      timeConstantSeconds: model.compliance * model.expiratoryResistance,
      inspiratoryTimeConstantSeconds:
        model.compliance * model.inspiratoryResistance,
      totalComplianceMlPerCmH2O: model.compliance * 1000,
      lastBreathPressureLimited: last?.pressureLimited ?? false,
    };
  }

  return {
    step,
    latest: () => ({ ...latest }),
    measurements,
    completedBreaths: (): readonly CompletedVentilationBreath[] =>
      recent.map(
        ({
          id,
          startSeconds,
          endSeconds,
          inspiredTidalVolumeMl,
          exhaledTidalVolumeMl,
          kind,
          trigger,
          pressureLimited,
        }) => ({
          id,
          startSeconds,
          endSeconds,
          inspiredTidalVolumeMl,
          exhaledTidalVolumeMl,
          kind,
          trigger,
          pressureLimited,
        }),
      ),
    applySettings(next: VentilatorSettings) {
      const issues = validateVentilatorSettings(next);
      if (issues.length > 0) throw new RangeError(issues.join(" "));
      settings = { ...next };
    },
    applyLung(next: LungParameters) {
      const issues = validateLungParameters(next);
      if (issues.length > 0) throw new RangeError(issues.join(" "));
      const changed = (
        Object.keys(lungParameterLimits) as (keyof LungParameters)[]
      ).some((key) => lung[key] !== next[key]);
      if (!changed) return;
      if (activeBreath) activeBreath.mechanicalChange = true;
      const previousPeriod = model.effortPeriod;
      lung = { ...next };
      model = mechanics(lung);
      if (previousPeriod !== model.effortPeriod) {
        effortTime =
          Number.isFinite(previousPeriod) && Number.isFinite(model.effortPeriod)
            ? (effortTime / previousPeriod) * model.effortPeriod
            : 0;
        triggeredThisEffort = false;
      }
    },
  };
}
