"use client";

import { useSimulatorFormReady } from "./use-simulator-form-ready";

import { memo, useState, type FormEvent } from "react";
import {
  lungParameterLimits,
  validateLungParameters,
  validateVentilatorSettings,
  ventilatorSettingLimits,
  type LungParameters,
  type SimulatorMode,
  type VentilatorSettings,
} from "@/lib/simulator/mechanics";

export const workstationModes: Record<
  SimulatorMode,
  { label: string; summary: string }
> = {
  vc: {
    label: "Volume assist-control",
    summary:
      "A timed or patient-triggered breath targets volume with constant flow. A pressure limit can end inspiration early.",
  },
  pc: {
    label: "Pressure assist-control",
    summary:
      "A timed or patient-triggered breath targets pressure above PEEP for a set time. Volume depends on mechanics and effort.",
  },
  psv: {
    label: "Pressure support with timed backup",
    summary:
      "Effort can trigger pressure support. Flow starts cycling the breath toward expiration once it falls to the set fraction. Timed backup can take over after apnea.",
  },
  cpap: {
    label: "CPAP",
    summary:
      "The system holds a continuous baseline pressure. Patient effort drives flow.",
  },
};

type SettingsKey = Exclude<keyof VentilatorSettings, "mode">;
type Field<T extends string> = {
  key: T;
  label: string;
  unit: string;
  step: number;
  modes?: readonly SimulatorMode[];
  advanced?: boolean;
};
const settingsFields: Field<SettingsKey>[] = [
  { key: "peepCmH2O", label: "PEEP", unit: "cm H₂O", step: 0.5 },
  {
    key: "tidalVolumeMl",
    label: "Target tidal volume",
    unit: "mL",
    step: 10,
    modes: ["vc"],
  },
  {
    key: "inspiratoryPressureCmH2O",
    label: "Pressure above PEEP",
    unit: "cm H₂O",
    step: 0.5,
    modes: ["pc"],
  },
  {
    key: "inspiratoryPressureCmH2O",
    label: "Backup pressure above PEEP",
    unit: "cm H₂O",
    step: 0.5,
    modes: ["psv"],
    advanced: true,
  },
  {
    key: "supportPressureCmH2O",
    label: "Support above PEEP",
    unit: "cm H₂O",
    step: 0.5,
    modes: ["psv"],
  },
  {
    key: "ratePerMinute",
    label: "Mandatory rate",
    unit: "breaths/min",
    step: 1,
    modes: ["vc", "pc"],
  },
  {
    key: "inspiratoryTimeSeconds",
    label: "Inspiratory time",
    unit: "s",
    step: 0.05,
    modes: ["vc", "pc"],
  },
  {
    key: "inspiratoryTimeSeconds",
    label: "Maximum support and backup inspiratory time",
    unit: "s",
    step: 0.05,
    modes: ["psv"],
    advanced: true,
  },
  {
    key: "inspiratoryPauseSeconds",
    label: "Inspiratory pause",
    unit: "s",
    step: 0.05,
    modes: ["vc"],
    advanced: true,
  },
  {
    key: "pressureLimitCmH2O",
    label: "Pressure limit",
    unit: "cm H₂O",
    step: 0.5,
    modes: ["vc", "pc", "psv"],
    advanced: true,
  },
  {
    key: "riseTimeSeconds",
    label: "Pressure rise time",
    unit: "s",
    step: 0.05,
    modes: ["pc", "psv"],
    advanced: true,
  },
  {
    key: "triggerLPerMinute",
    label: "Patient flow trigger",
    unit: "L/min",
    step: 0.5,
    modes: ["vc", "pc", "psv"],
    advanced: true,
  },
  {
    key: "cyclePercent",
    label: "Cycle at fraction of peak flow",
    unit: "%",
    step: 1,
    modes: ["psv"],
  },
  {
    key: "backupAfterSeconds",
    label: "Backup after",
    unit: "s",
    step: 0.5,
    modes: ["psv"],
    advanced: true,
  },
];

const lungFields: Field<keyof LungParameters>[] = [
  {
    key: "lungComplianceMlPerCmH2O",
    label: "Lung compliance",
    unit: "mL/cm H₂O",
    step: 5,
  },
  {
    key: "chestWallComplianceMlPerCmH2O",
    label: "Chest wall compliance",
    unit: "mL/cm H₂O",
    step: 5,
  },
  {
    key: "inspiratoryResistanceCmH2OPerLPerSecond",
    label: "Inspiratory resistance",
    unit: "cm H₂O/(L/s)",
    step: 1,
  },
  {
    key: "expiratoryResistanceCmH2OPerLPerSecond",
    label: "Expiratory resistance",
    unit: "cm H₂O/(L/s)",
    step: 1,
  },
  {
    key: "airwayResistanceCmH2OPerLPerSecond",
    label: "Added airway resistance",
    unit: "cm H₂O/(L/s)",
    step: 1,
  },
  {
    key: "effortCmH2O",
    label: "Inspiratory effort",
    unit: "cm H₂O",
    step: 0.5,
  },
  {
    key: "spontaneousRatePerMinute",
    label: "Effort rate",
    unit: "breaths/min",
    step: 1,
  },
  { key: "effortTimeSeconds", label: "Effort duration", unit: "s", step: 0.05 },
];

type Draft<T extends object> = Record<keyof T, string>;
function draftFrom<T extends object>(configuration: T) {
  return Object.fromEntries(
    Object.entries(configuration).map(([key, value]) => [key, String(value)]),
  ) as Draft<T>;
}

function FieldList<T extends string>({
  fields,
  values,
  onChange,
  limits,
  disabled,
}: {
  fields: Field<T>[];
  values: Record<T, string>;
  onChange: (key: T, value: string) => void;
  limits: Record<T, readonly [number, number, string, string]>;
  disabled: boolean;
}) {
  return (
    <div className="ws-fields">
      {fields.map(({ key, label, unit, step }) => (
        <label key={key} className="ws-field">
          {label}
          <span>
            <input
              type="number"
              inputMode="decimal"
              step={step}
              min={limits[key][0]}
              max={limits[key][1]}
              value={values[key]}
              disabled={disabled}
              onChange={(event) => onChange(key, event.currentTarget.value)}
            />
            <span className="ws-unit">{unit}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

function fieldNumber(value: string) {
  return value.trim() ? Number(value) : Number.NaN;
}

function FormIssues({ issues }: { issues: string[] }) {
  if (!issues.length) return null;
  return (
    <div className="ws-errors" role="alert">
      <strong>Check these settings</strong>
      <ul>
        {issues.map((issue) => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </div>
  );
}

export const WorkstationSettings = memo(function WorkstationSettings({
  initial,
  onApply,
  replaying,
}: {
  initial: VentilatorSettings;
  onApply: (value: VentilatorSettings) => void;
  replaying: boolean;
}) {
  const [draft, setDraft] = useState(() => draftFrom(initial));
  const [issues, setIssues] = useState<string[]>([]);
  const formReady = useSimulatorFormReady();
  const values = replaying ? draftFrom(initial) : draft;
  const mode = values.mode as SimulatorMode;
  const activeFields = settingsFields.filter(
    (field) => !field.modes || field.modes.includes(mode),
  );
  function update(key: keyof VentilatorSettings, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
    setIssues([]);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (replaying) return;
    const next = { ...initial, mode };
    for (const { key } of activeFields) next[key] = fieldNumber(draft[key]);
    const errors = validateVentilatorSettings(next);
    setIssues(errors);
    if (!errors.length) onApply(next);
  }
  return (
    <form
      className="ws-panel ws-controls"
      id="ventilator-settings"
      onSubmit={submit}
      noValidate
    >
      <h2>Ventilator settings</h2>
      <p>Generic teaching ventilator</p>
      <div className="ws-field ws-mode">
        <label htmlFor="ws-mode">Mode</label>
        <select
          id="ws-mode"
          value={mode}
          disabled={replaying}
          onChange={(event) => update("mode", event.currentTarget.value)}
        >
          {Object.entries(workstationModes).map(([id, item]) => (
            <option value={id} key={id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <p className="ws-mode-description">{workstationModes[mode].summary}</p>
      <FieldList
        fields={activeFields.filter(({ advanced }) => !advanced)}
        values={values}
        onChange={update}
        limits={ventilatorSettingLimits}
        disabled={replaying}
      />
      {activeFields.some(({ advanced }) => advanced) && (
        <details className="ws-extra-settings">
          <summary>Timing and trigger settings</summary>
          <FieldList
            fields={activeFields.filter(({ advanced }) => advanced)}
            values={values}
            onChange={update}
            limits={ventilatorSettingLimits}
            disabled={replaying}
          />
        </details>
      )}
      <FormIssues issues={issues} />
      <button
        className="btn ws-apply"
        type="submit"
        disabled={!formReady || replaying}
      >
        Apply ventilator settings
      </button>
    </form>
  );
});

export const WorkstationMechanics = memo(function WorkstationMechanics({
  initial,
  onApply,
  replaying,
}: {
  initial: LungParameters;
  onApply: (value: LungParameters) => void;
  replaying: boolean;
}) {
  const [draft, setDraft] = useState(() => draftFrom(initial));
  const [issues, setIssues] = useState<string[]>([]);
  const formReady = useSimulatorFormReady();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (replaying) return;
    const next = { ...initial };
    for (const { key } of lungFields) next[key] = fieldNumber(draft[key]);
    const errors = validateLungParameters(next);
    setIssues(errors);
    if (!errors.length) onApply(next);
  }
  return (
    <details className="ws-panel ws-mechanics" id="model-settings">
      <summary>Change lung mechanics and effort</summary>
      <form onSubmit={submit} noValidate>
        <p>
          Change one input, then watch the next breath. Added airway resistance
          contributes to both directions. Set effort to 0 for a passive lung.
        </p>
        <FieldList
          fields={lungFields}
          limits={lungParameterLimits}
          values={replaying ? draftFrom(initial) : draft}
          disabled={replaying}
          onChange={(key, value) => {
            setIssues([]);
            setDraft((current) => ({ ...current, [key]: value }));
          }}
        />
        <FormIssues issues={issues} />
        <button
          className="btn ws-apply"
          type="submit"
          disabled={!formReady || replaying}
        >
          Apply lung mechanics
        </button>
      </form>
    </details>
  );
});
