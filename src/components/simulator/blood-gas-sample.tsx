import type { GasSample } from "@/lib/simulator/gas-exchange";

export type SavedGasSample = GasSample & {
  caseTitle: string;
  minuteVentilation: number;
  deadSpaceMl: number;
  observedPaO2MmHg: number | null;
  providedPH: number | null;
};

export function formatGasTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return [
    minutes ? `${minutes} min` : "",
    remainder || !minutes ? `${remainder} s` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function oxygen(value: number | null): string {
  return value === null ? "Unavailable" : value.toFixed(1);
}

export function BloodGasSample({ sample }: { sample: SavedGasSample }) {
  const arterial = sample.observedPaO2MmHg;
  const alveolar = sample.alveolarOxygenMmHg;
  return (
    <div className="gas-sample">
      <p className="gas-sample-caption">
        Adult arterial teaching sample · {formatGasTime(sample.elapsedSeconds)}
      </p>
      <dl className="gas-sample-primary">
        <div>
          <dt>
            pH <span>calculated</span>
          </dt>
          <dd>{sample.pH.toFixed(2)}</dd>
        </div>
        <div>
          <dt>
            PaCO₂ <span>mm Hg</span>
          </dt>
          <dd>{sample.paCo2MmHg.toFixed(1)}</dd>
        </div>
        <div>
          <dt>
            HCO₃⁻ <span>mmol/L</span>
          </dt>
          <dd>{sample.bicarbonateMmolL.toFixed(1)}</dd>
        </div>
      </dl>
      <dl className="gas-sample-secondary">
        <div>
          <dt>FiO₂ for this sample</dt>
          <dd>{(sample.inspiredOxygenFraction * 100).toFixed(0)}%</dd>
        </div>
        <div>
          <dt>
            Estimated alveolar PO₂ <span>mm Hg</span>
          </dt>
          <dd>{oxygen(alveolar)}</dd>
        </div>
        <div>
          <dt>
            Provided arterial PO₂ <span>mm Hg</span>
          </dt>
          <dd>{oxygen(arterial)}</dd>
        </div>
        {arterial !== null && (
          <div>
            <dt>
              P/F ratio <span>mm Hg</span>
            </dt>
            <dd>{(arterial / sample.inspiredOxygenFraction).toFixed(0)}</dd>
          </div>
        )}
        {alveolar !== null && arterial !== null && alveolar >= arterial && (
          <div>
            <dt>
              Estimated A–a gradient <span>mm Hg</span>
            </dt>
            <dd>{(alveolar - arterial).toFixed(1)}</dd>
          </div>
        )}
      </dl>
      {sample.providedPH !== null && (
        <p className="gas-note">
          Provided starting pH {sample.providedPH.toFixed(2)}. Model pH is
          calculated from PaCO₂ and bicarbonate.
        </p>
      )}
      {arterial !== null && alveolar !== null && alveolar < arterial && (
        <p className="gas-note">
          The provided arterial PO₂ is higher than the simplified alveolar
          estimate. Check the fictional inputs and the assumptions before using
          the gradient.
        </p>
      )}
    </div>
  );
}

export function GasComparison({
  samples,
  onClear,
}: {
  samples: [SavedGasSample | null, SavedGasSample | null];
  onClear: () => void;
}) {
  const [first, second] = samples;
  if (!first && !second) {
    return (
      <p className="gas-note">
        Keep a sample as A or B to compare cases or breath patterns. You can
        change cases without losing the two comparison samples.
      </p>
    );
  }

  const rows: {
    label: string;
    unit?: string;
    value: (sample: SavedGasSample) => string;
  }[] = [
    {
      label: "Simulated time",
      value: (sample) => formatGasTime(sample.elapsedSeconds),
    },
    { label: "Calculated pH", value: (sample) => sample.pH.toFixed(2) },
    {
      label: "PaCO₂",
      unit: "mm Hg",
      value: (sample) => sample.paCo2MmHg.toFixed(1),
    },
    {
      label: "HCO₃⁻",
      unit: "mmol/L",
      value: (sample) => sample.bicarbonateMmolL.toFixed(1),
    },
    {
      label: "Dead space",
      unit: "mL/breath",
      value: (sample) => sample.deadSpaceMl.toFixed(0),
    },
    {
      label: "Minute ventilation",
      unit: "L/min",
      value: (sample) => sample.minuteVentilation.toFixed(2),
    },
    {
      label: "Alveolar ventilation",
      unit: "L/min",
      value: (sample) => sample.alveolarVentilationLPerMinute.toFixed(2),
    },
  ];
  return (
    <>
      <table className="gas-compare-table">
        <caption className="sr-only">
          Compare two saved fictional blood gas samples
        </caption>
        <thead>
          <tr>
            <th scope="col">Measure</th>
            <th scope="col">
              A <span>{first?.caseTitle ?? "Empty"}</span>
            </th>
            <th scope="col">
              B <span>{second?.caseTitle ?? "Empty"}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">
                {row.label}
                {row.unit && (
                  <>
                    {" "}
                    <span>{row.unit}</span>
                  </>
                )}
              </th>
              <td>{first ? row.value(first) : "—"}</td>
              <td>{second ? row.value(second) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {first && second && (
        <p className="gas-note">
          Read dead space alongside minute ventilation. For the same CO₂
          production, lower alveolar ventilation leads toward a higher PaCO₂
          over time. At the same PaCO₂, higher bicarbonate produces a higher pH.
        </p>
      )}
      <button className="btn-quiet" type="button" onClick={onClear}>
        Clear comparison
      </button>
    </>
  );
}
