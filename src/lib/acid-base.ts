import { round, winterCompensation } from "@/lib/calculators";

export type AcidBaseInput = {
  pH: number;
  paCO2: number;
  bicarbonate: number;
  bicarbonateSource?: "blood-gas" | "chemistry" | "unknown";
};
export type AcidBasePattern =
  | "within-intervals"
  | "respiratory-acidosis"
  | "respiratory-alkalosis"
  | "metabolic-acidosis"
  | "metabolic-alkalosis"
  | "mixed-acidosis"
  | "mixed-alkalosis"
  | "indeterminate"
  | "reconcile-inputs";
export type CompensationBand = {
  label: string;
  low: number;
  high: number;
  unit: "mm Hg" | "mEq/L";
};
export type AcidBaseReport = {
  ok: true;
  pattern: AcidBasePattern;
  summary: string;
  details: string[];
  limits: string[];
  consistency: {
    calculatedBicarbonate: number;
    impliedPH: number;
    difference: number;
    needsReconciliation: boolean;
  };
  compensation: CompensationBand[];
};

// An explicitly chosen educational tolerance, NOT a clinical/laboratory cutoff.
// Constants and compensation sources are recorded in the ABG review packet.
export const EDUCATIONAL_PH_TOLERANCE = 0.03;
// A conservative display guard based on a common teaching approximation,
// not a diagnostic cutoff or a claim that values above it are impossible.
const METABOLIC_ALKALOSIS_DISPLAY_LIMIT = 55;
const LIMITS = [
  "Adult arterial teaching intervals: pH 7.35–7.45, PaCO2 35–45 mm Hg, bicarbonate 22–26 mEq/L. Use a laboratory's own intervals in clinical practice.",
  "These approximate rules do not establish cause, duration, oxygenation, anion gap, or the absence of other disorders. Electrolytes, history, temperature and sample quality matter.",
  "This report does not recommend a treatment.",
];

export function validateAcidBase(input: AcidBaseInput): string | null {
  const { pH, paCO2, bicarbonate } = input;
  if ([pH, paCO2, bicarbonate].some((value) => !Number.isFinite(value)))
    return "pH, PaCO2, and bicarbonate must be numbers.";
  if (
    pH < 6.5 ||
    pH > 7.9 ||
    paCO2 < 5 ||
    paCO2 > 150 ||
    bicarbonate < 1 ||
    bicarbonate > 80
  )
    return "One of these values is outside the range this teaching tool accepts.";
  return null;
}

/** Call after validation. Approximate Henderson–Hasselbalch constants at 37°C. */
export function acidBaseConsistency({ pH, paCO2, bicarbonate }: AcidBaseInput) {
  const impliedPH = 6.1 + Math.log10(bicarbonate / (0.03 * paCO2));
  const difference = Math.abs(pH - impliedPH);
  return {
    calculatedBicarbonate: round(0.03 * paCO2 * 10 ** (pH - 6.1)),
    impliedPH: round(impliedPH, 3),
    difference: round(difference, 3),
    needsReconciliation: difference > EDUCATIONAL_PH_TOLERANCE,
  };
}

function classify({ pH, paCO2, bicarbonate }: AcidBaseInput): AcidBasePattern {
  if (pH >= 7.35 && pH <= 7.45)
    return paCO2 >= 35 && paCO2 <= 45 && bicarbonate >= 22 && bicarbonate <= 26
      ? "within-intervals"
      : "indeterminate";
  if (pH < 7.35) {
    if (paCO2 > 45 && bicarbonate < 22) return "mixed-acidosis";
    if (bicarbonate < 22) return "metabolic-acidosis";
    if (paCO2 > 45) return "respiratory-acidosis";
  } else {
    if (paCO2 < 35 && bicarbonate > 26) return "mixed-alkalosis";
    if (bicarbonate > 26) return "metabolic-alkalosis";
    if (paCO2 < 35) return "respiratory-alkalosis";
  }
  return "indeterminate";
}

function compensationFor(
  pattern: AcidBasePattern,
  input: AcidBaseInput,
): CompensationBand[] {
  const { paCO2, bicarbonate } = input;
  const band = (
    label: string,
    low: number,
    high: number,
    unit: CompensationBand["unit"],
  ): CompensationBand => ({ label, low, high, unit });
  if (pattern === "metabolic-acidosis" || pattern === "mixed-acidosis") {
    const { low, high } = winterCompensation(bicarbonate);
    return [band("Winter's estimate for PaCO2", low, high, "mm Hg")];
  }
  if (pattern === "metabolic-alkalosis" || pattern === "mixed-alkalosis") {
    const high = 40 + 0.75 * (bicarbonate - 24);
    // Do not display an extrapolated range that contradicts the tool's stated
    // limitation. Check before rounding; 55.004 must not become 55.00.
    if (high > METABOLIC_ALKALOSIS_DISPLAY_LIMIT) return [];
    return [
      band(
        "Metabolic alkalosis PaCO2 estimates (coefficient range)",
        40 + 0.6 * (bicarbonate - 24),
        high,
        "mm Hg",
      ),
    ];
  }
  if (pattern === "respiratory-acidosis") {
    const delta = (paCO2 - 40) / 10;
    return [
      band("Acute bicarbonate estimate", 24 + delta, 24 + 2 * delta, "mEq/L"),
      band(
        "Chronic bicarbonate estimate",
        24 + 3 * delta,
        24 + 4 * delta,
        "mEq/L",
      ),
    ];
  }
  if (pattern === "respiratory-alkalosis") {
    const delta = (40 - paCO2) / 10;
    return [
      band("Acute bicarbonate estimate", 24 - 2 * delta, 24 - delta, "mEq/L"),
      band(
        "Chronic bicarbonate estimate",
        24 - 5 * delta,
        24 - 4 * delta,
        "mEq/L",
      ),
    ];
  }
  return [];
}

const SUMMARIES: Record<AcidBasePattern, string> = {
  "within-intervals":
    "All three values sit inside the adult teaching intervals used by this tool.",
  "respiratory-acidosis":
    "Acidemia with elevated PaCO2 fits a respiratory acidosis teaching pattern.",
  "respiratory-alkalosis":
    "Alkalemia with low PaCO2 fits a respiratory alkalosis teaching pattern.",
  "metabolic-acidosis":
    "Acidemia with low bicarbonate fits a metabolic acidosis teaching pattern.",
  "metabolic-alkalosis":
    "Alkalemia with high bicarbonate fits a metabolic alkalosis teaching pattern.",
  "mixed-acidosis":
    "Elevated PaCO2 and low bicarbonate both favor acidemia: consider combined respiratory and metabolic acidosis.",
  "mixed-alkalosis":
    "Low PaCO2 and high bicarbonate both favor alkalemia: consider combined respiratory and metabolic alkalosis.",
  indeterminate:
    "These values need context; the tool cannot assign a single primary process from the teaching intervals alone.",
  "reconcile-inputs":
    "Reconcile these inputs before assigning an acid-base pattern.",
};

export function interpretAcidBase(
  input: AcidBaseInput,
): AcidBaseReport | { ok: false; error: string } {
  const error = validateAcidBase(input);
  if (error) return { ok: false, error };
  const consistency = acidBaseConsistency(input);
  const pattern = consistency.needsReconciliation
    ? "reconcile-inputs"
    : classify(input);
  const compensation = compensationFor(pattern, input);
  const winterBand =
    pattern === "metabolic-acidosis" || pattern === "mixed-acidosis"
      ? compensation[0]
      : undefined;
  const winterFinding = winterBand
    ? input.paCO2 > winterBand.high
      ? "above"
      : input.paCO2 < winterBand.low
        ? "below"
        : "inside"
    : undefined;
  const summary =
    pattern === "metabolic-acidosis" && winterFinding === "above"
      ? "Metabolic acidosis with possible additional respiratory acidosis. PaCO₂ is higher than the expected response."
      : pattern === "metabolic-acidosis" && winterFinding === "below"
        ? "Metabolic acidosis with possible additional respiratory alkalosis. PaCO₂ is lower than the expected response."
        : SUMMARIES[pattern];
  const details = [
    `Henderson–Hasselbalch check: entered PaCO2 and bicarbonate imply pH ${consistency.impliedPH}; entered pH and PaCO2 imply bicarbonate about ${consistency.calculatedBicarbonate} mEq/L.`,
  ];
  if (consistency.needsReconciliation) {
    details.push(
      "The pH difference exceeds this tool's 0.03 teaching tolerance. That tolerance is not a validated diagnostic threshold. Check transcription, units, sample timing and bicarbonate source; no primary classification is assigned.",
    );
  }
  details.push(
    input.bicarbonateSource === "blood-gas"
      ? "Blood-gas bicarbonate is generally calculated from pH and PaCO2. Rounding and analyzer conventions can cause small differences."
      : "Bicarbonate source is not confirmed as the same blood-gas calculation. Chemistry total CO2 is independently measured and is not identical to calculated blood-gas bicarbonate; values from different samples or times may differ.",
  );
  for (const item of compensation)
    details.push(
      `${item.label}: ${round(item.low)}–${round(item.high)} ${item.unit}.`,
    );
  if (winterFinding) {
    details.push(
      winterFinding === "above"
        ? "PaCO2 is above Winter's band; consider an additional respiratory acidosis."
        : winterFinding === "below"
          ? "PaCO2 is below Winter's band; consider an additional respiratory alkalosis."
          : "PaCO2 is inside Winter's band. This fits the expected respiratory response but does not exclude other disorders.",
      "The comparison uses unrounded limits. Small differences near a limit can reflect rounding or measurement variation.",
    );
  }
  if (pattern.includes("respiratory-"))
    details.push(
      `Entered bicarbonate is ${input.bicarbonate} mEq/L. Compare both time-course estimates; the sample alone cannot establish duration. A value outside an estimate can also reflect a second process.`,
    );
  if (pattern === "metabolic-alkalosis" || pattern === "mixed-alkalosis")
    details.push(
      compensation.length === 0
        ? "No metabolic alkalosis estimate is displayed because the simple calculation extends beyond this tool's conservative 55 mm Hg teaching limit. This is a display policy, not a diagnostic cutoff. Respiratory responses vary; consider other processes and the clinical context."
        : "These values use two published coefficients, not a validated prediction interval. Respiratory responses vary. PaCO2 above about 55 mm Hg warrants consideration of other processes, but no single value establishes the cause.",
    );
  if (pattern === "indeterminate")
    details.push(
      input.pH >= 7.35 && input.pH <= 7.45
        ? "A pH within 7.35–7.45 does not exclude a compensated or mixed disturbance. Do not infer a timeline or label every value normal from pH alone."
        : "The pH is outside the teaching interval. PaCO2 and bicarbonate do not clearly support one primary process by these teaching intervals. Compare the sample history and clinical context.",
    );
  return {
    ok: true,
    pattern,
    summary,
    details,
    limits: LIMITS,
    consistency,
    compensation,
  };
}
