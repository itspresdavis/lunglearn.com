export type CalcValue = {
  ok: true;
  value: number;
  unit: string;
  steps: string[];
  reading: string | null;
};
export type CalcError = { ok: false; error: string };
export type CalcResult = CalcValue | CalcError;

function fail(error: string): CalcError {
  return { ok: false, error };
}

function ok(
  value: number,
  unit: string,
  steps: string[],
  reading: string | null = null,
): CalcResult {
  if (!Number.isFinite(value))
    return fail(
      "These inputs produce a result outside this calculator's numerical range. Check the values and units.",
    );
  return { ok: true, value: displayNumber(value), unit, steps, reading };
}

function displayNumber(value: number): number {
  const rounded = round(value);
  // Preserve small nonzero values that would otherwise display as zero.
  return rounded === 0 && value !== 0 ? Number(value.toPrecision(3)) : rounded;
}

// Some equations have a strictly positive mathematical result whenever the
// accepted inputs are positive. IEEE-754 arithmetic can underflow to zero
// even when each input is nonzero, so return an error rather than report an
// impossible zero as a measured result.
function positive(
  value: number,
  unit: string,
  steps: string[],
  reading: string | null = null,
): CalcResult {
  if (value === 0)
    return fail(
      "These inputs produce a result too small for this calculator's numerical range. Check the values and units.",
    );
  return ok(value, unit, steps, reading);
}

function compareAtMachinePrecision(value: number, reference: number): number {
  const difference = value - reference;
  // Decimal inputs can put an exact tie one floating-point step above or below
  // the landmark. Use machine precision rather than the displayed rounding.
  if (Math.abs(difference) <= reference * Number.EPSILON) return 0;
  return Math.sign(difference);
}

function berlinReading(ratio: number): string {
  const limit =
    "The ratio alone does not establish ARDS. The Berlin definition also requires specific timing, imaging, an assessment of the source of edema, and PEEP of at least 5 cm H2O. CPAP at that pressure can qualify in the mild band. The band comparison uses the unrounded ratio without an altitude adjustment.";
  if (compareAtMachinePrecision(ratio, 100) <= 0)
    return `This ratio is in the severe oxygenation band of the Berlin definition, 100 mm Hg or below. ${limit}`;
  if (compareAtMachinePrecision(ratio, 200) <= 0)
    return `This ratio is in the moderate oxygenation band of the Berlin definition, above 100 through 200 mm Hg. ${limit}`;
  if (compareAtMachinePrecision(ratio, 300) <= 0)
    return `This ratio is in the mild oxygenation band of the Berlin definition, above 200 through 300 mm Hg. ${limit}`;
  return `This ratio is above the mild oxygenation band in the Berlin definition. ${limit}`;
}

export function round(value: number, places = 2): number {
  const factor = 10 ** places;
  const scaled = value * factor;
  if (Math.abs(scaled) >= Number.MAX_SAFE_INTEGER) return value;
  const midpoint = Math.floor(scaled) + 0.5;
  // Floating-point arithmetic can land a few binary digits from a decimal tie.
  // Correct only near the midpoint, with a cap for unusually large results.
  const tolerance = Math.min(Math.abs(scaled) * Number.EPSILON, 1e-10);
  const adjusted = Math.abs(scaled - midpoint) <= tolerance ? midpoint : scaled;
  return Math.round(adjusted) / factor;
}

function finite(value: number, label: string): string | null {
  if (!Number.isFinite(value)) return `${label} must be a number.`;
  return null;
}

export function predictedBodyWeight(
  sex: string | undefined,
  heightCm: number,
): CalcResult {
  if (sex !== "male" && sex !== "female")
    return fail("Choose male or female for the published equation.");
  const problem = finite(heightCm, "Height");
  if (problem) return fail(problem);
  if (heightCm < 140 || heightCm > 220) {
    return fail(
      "Enter an adult height from 140 to 220 cm. The ARDS Network predicted-body-weight equation is not an infant or pediatric growth formula.",
    );
  }
  const base = sex === "male" ? 50 : 45.5;
  const value = base + 0.91 * (heightCm - 152.4);
  const six = round(value * 6);
  return ok(
    value,
    "kg",
    [
      `PBW = ${base} + 0.91 × (${heightCm} − 152.4)`,
      "Constants are the adult ARDS Network predicted body weight equations.",
    ],
    `Six mL per kilogram of this predicted weight is ${six} mL. The ARDS Network trial used 6 mL/kg predicted body weight in acute lung injury and ARDS. That volume is arithmetic from this equation, not an order for every person on a ventilator.`,
  );
}

export function idealBodyWeightDevine(
  sex: string | undefined,
  heightCm: number,
): CalcResult {
  if (sex !== "male" && sex !== "female")
    return fail("Choose male or female for the published equation.");
  const problem = finite(heightCm, "Height");
  if (problem) return fail(problem);
  if (heightCm < 140 || heightCm > 220) {
    return fail(
      "Enter an adult height from 140 to 220 cm. The Devine equation is an adult estimate.",
    );
  }
  const inches = heightCm / 2.54;
  const base = sex === "male" ? 50 : 45.5;
  const value = base + 2.3 * (inches - 60);
  if (value <= 0)
    return fail(
      "The Devine equation produced a nonpositive weight at this height.",
    );
  return ok(value, "kg", [
    `Height ${round(inches)} in. IBW = ${base} + 2.3 × (inches over 5 feet).`,
    "Devine, 1974. This is not the ARDS Network predicted body weight used for tidal-volume targets.",
  ]);
}

export function minuteVentilation(
  tidalVolumeMl: number,
  rate: number,
): CalcResult {
  if (!Number.isFinite(tidalVolumeMl) || !Number.isFinite(rate))
    return fail("Tidal volume and rate must be numbers.");
  if (tidalVolumeMl < 50 || tidalVolumeMl > 2000)
    return fail("Enter a tidal volume from 50 to 2,000 mL.");
  if (rate < 1 || rate > 80)
    return fail("Enter a respiratory rate from 1 to 80 breaths per minute.");
  const value = (tidalVolumeMl / 1000) * rate;
  return ok(value, "L/min", [`VE = (${tidalVolumeMl} mL ÷ 1000) × ${rate}`]);
}

export function pfRatio(paO2: number, fiO2Fraction: number): CalcResult {
  if (!Number.isFinite(paO2) || !Number.isFinite(fiO2Fraction))
    return fail("PaO2 and FiO2 must be numbers.");
  if (paO2 <= 0 || paO2 > 800)
    return fail("Enter a PaO2 from just above 0 through 800 mm Hg.");
  if (fiO2Fraction < 0.21 || fiO2Fraction > 1)
    return fail("Enter FiO2 as a fraction from 0.21 to 1.");
  const value = paO2 / fiO2Fraction;
  return ok(
    value,
    "mm Hg",
    [`P/F = ${paO2} ÷ ${fiO2Fraction}`],
    berlinReading(value),
  );
}

type AlveolarInput = {
  fiO2Fraction: number;
  paCO2: number;
  barometricPressure?: number;
  waterVaporPressure?: number;
  respiratoryQuotient?: number;
};

// Keep the intermediate result unrounded so dependent calculations can round
// only once, after all arithmetic is complete.
function calculateAlveolarPo2(
  input: AlveolarInput,
): { ok: true; value: number; steps: string[] } | CalcError {
  const pb = input.barometricPressure ?? 760;
  const ph2o = input.waterVaporPressure ?? 47;
  const r = input.respiratoryQuotient ?? 0.8;
  if (
    [input.fiO2Fraction, input.paCO2, pb, ph2o, r].some(
      (value) => !Number.isFinite(value),
    )
  ) {
    return fail("Every term in the alveolar gas equation must be a number.");
  }
  if (input.fiO2Fraction < 0.21 || input.fiO2Fraction > 1)
    return fail("Enter FiO2 as a fraction from 0.21 to 1.");
  if (input.paCO2 <= 0 || input.paCO2 > 150)
    return fail("Enter a PaCO2 from just above 0 through 150 mm Hg.");
  if (ph2o < 0 || pb <= ph2o || pb > 800)
    return fail(
      "Water-vapor pressure must be nonnegative. Barometric pressure must be greater than water-vapor pressure and no more than 800 mm Hg.",
    );
  if (r <= 0 || r > 1.5)
    return fail(
      "Enter a respiratory exchange ratio from just above 0 through 1.5.",
    );
  const value = input.fiO2Fraction * (pb - ph2o) - input.paCO2 / r;
  if (value <= 0)
    return fail(
      "These inputs produced a nonpositive alveolar PO2. Check FiO2, PaCO2, and the assumed pressures.",
    );
  return {
    ok: true,
    value,
    steps: [
      `Simplified PAO2 = ${input.fiO2Fraction} × (${pb} − ${ph2o}) − (${input.paCO2} ÷ ${r})`,
      `This calculation used a water vapor pressure of ${ph2o} mm Hg and an R of ${r}. At 37 °C, water vapor pressure is approximately 47 mm Hg. The simplified equation omits a correction term that has a larger effect at higher inspired oxygen fractions.`,
    ],
  };
}

export function alveolarPo2(input: AlveolarInput): CalcResult {
  const result = calculateAlveolarPo2(input);
  return result.ok ? ok(result.value, "mm Hg", result.steps) : result;
}

export function aaGradient(input: {
  paO2: number;
  fiO2Fraction: number;
  paCO2: number;
  barometricPressure?: number;
  waterVaporPressure?: number;
  respiratoryQuotient?: number;
}): CalcResult {
  const alveolar = calculateAlveolarPo2(input);
  if (!alveolar.ok) return alveolar;
  if (!Number.isFinite(input.paO2) || input.paO2 <= 0 || input.paO2 > 800) {
    return fail("Enter a PaO2 from just above 0 through 800 mm Hg.");
  }
  const comparison = compareAtMachinePrecision(alveolar.value, input.paO2);
  const value = comparison === 0 ? 0 : alveolar.value - input.paO2;
  return ok(
    value,
    "mm Hg",
    [
      ...alveolar.steps,
      `A–a gradient = the unrounded PAO2 above − ${input.paO2} mm Hg. Only the final result is rounded.`,
    ],
    value < 0
      ? "The entered arterial PO2 exceeds the estimated alveolar PO2. Check that the oxygen and blood gas values refer to the same conditions and check the assumptions used for the estimate."
      : null,
  );
}

export function oxygenContent(
  hemoglobin: number,
  saO2Fraction: number,
  paO2: number,
): CalcResult {
  if (
    [hemoglobin, saO2Fraction, paO2].some((value) => !Number.isFinite(value))
  ) {
    return fail("Hemoglobin, saturation, and PaO2 must be numbers.");
  }
  if (hemoglobin <= 0 || hemoglobin > 25)
    return fail("Enter hemoglobin from just above 0 through 25 g/dL.");
  if (saO2Fraction < 0 || saO2Fraction > 1)
    return fail("Enter oxygen saturation as a fraction from 0 to 1.");
  if (paO2 < 0 || paO2 > 800)
    return fail("Enter a PaO2 from 0 through 800 mm Hg.");
  const bound = 1.34 * hemoglobin * saO2Fraction;
  const dissolved = 0.0031 * paO2;
  const content = bound + dissolved;
  if (content === 0 && (saO2Fraction > 0 || paO2 > 0))
    return fail(
      "These inputs produce a result too small for this calculator's numerical range. Check the values and units.",
    );
  return ok(
    content,
    "mL/dL",
    [
      `Bound oxygen = 1.34 × ${hemoglobin} × ${saO2Fraction} ≈ ${displayNumber(bound)}`,
      `Dissolved oxygen = 0.0031 × ${paO2} ≈ ${displayNumber(dissolved)}`,
      "1.34 mL/g and 0.0031 mL/dL per mm Hg are conventional teaching constants, not universal physical constants.",
    ],
    `Bound oxygen accounts for approximately ${displayNumber(bound)} of the ${displayNumber(content)} mL/dL.`,
  );
}

export function oxygenDelivery(
  caO2: number,
  cardiacOutput: number,
): CalcResult {
  if (!Number.isFinite(caO2) || !Number.isFinite(cardiacOutput))
    return fail("Oxygen content and cardiac output must be numbers.");
  if (caO2 <= 0 || caO2 > 40)
    return fail(
      "Enter arterial oxygen content from just above 0 through 40 mL/dL.",
    );
  if (cardiacOutput <= 0 || cardiacOutput > 20)
    return fail("Enter cardiac output from just above 0 through 20 L/min.");
  return positive(caO2 * cardiacOutput * 10, "mL/min", [
    `DO2 = ${caO2} mL/dL × ${cardiacOutput} L/min × 10`,
  ]);
}

export function oxygenConsumption(
  caO2: number,
  cvO2: number,
  cardiacOutput: number,
): CalcResult {
  if ([caO2, cvO2, cardiacOutput].some((value) => !Number.isFinite(value))) {
    return fail("Oxygen contents and cardiac output must be numbers.");
  }
  if (cvO2 < 0 || caO2 <= cvO2 || caO2 > 40)
    return fail(
      "Arterial oxygen content must be greater than mixed-venous content.",
    );
  if (cardiacOutput <= 0 || cardiacOutput > 20)
    return fail("Enter cardiac output from just above 0 through 20 L/min.");
  return positive((caO2 - cvO2) * cardiacOutput * 10, "mL/min", [
    `VO2 = (${caO2} − ${cvO2}) × ${cardiacOutput} × 10`,
  ]);
}

export function staticCompliance(
  tidalVolumeMl: number,
  plateau: number,
  peep: number,
): CalcResult {
  if ([tidalVolumeMl, plateau, peep].some((value) => !Number.isFinite(value))) {
    return fail("Tidal volume, plateau pressure, and PEEP must be numbers.");
  }
  if (tidalVolumeMl <= 0 || tidalVolumeMl > 2000)
    return fail("Enter a tidal volume from just above 0 through 2,000 mL.");
  if (plateau <= peep)
    return fail(
      "Plateau pressure has to be higher than total PEEP for this equation.",
    );
  if (peep < 0 || plateau > 80)
    return fail(
      "Check the airway pressures. This teaching tool accepts PEEP of at least 0 and plateau pressure through 80 cm H2O.",
    );
  return positive(tidalVolumeMl / (plateau - peep), "mL/cm H2O", [
    `Cstat = ${tidalVolumeMl} ÷ (${plateau} − ${peep})`,
  ]);
}

export function dynamicCompliance(
  tidalVolumeMl: number,
  pip: number,
  peep: number,
): CalcResult {
  if ([tidalVolumeMl, pip, peep].some((value) => !Number.isFinite(value))) {
    return fail("Tidal volume, peak pressure, and PEEP must be numbers.");
  }
  if (tidalVolumeMl <= 0 || tidalVolumeMl > 2000)
    return fail("Enter a tidal volume from just above 0 through 2,000 mL.");
  if (pip <= peep)
    return fail("Peak inspiratory pressure has to be higher than PEEP.");
  if (peep < 0 || pip > 80)
    return fail(
      "Check the airway pressures. This teaching tool accepts PEEP of at least 0 and peak pressure through 80 cm H2O.",
    );
  return positive(tidalVolumeMl / (pip - peep), "mL/cm H2O", [
    `Cdyn = ${tidalVolumeMl} ÷ (${pip} − ${peep})`,
  ]);
}

export function airwayResistance(
  pip: number,
  plateau: number,
  flowLpm: number,
): CalcResult {
  if ([pip, plateau, flowLpm].some((value) => !Number.isFinite(value))) {
    return fail("Pressures and flow must be numbers.");
  }
  if (pip <= plateau)
    return fail("Peak pressure has to be higher than plateau pressure.");
  if (plateau < 0 || pip > 80)
    return fail(
      "Check the airway pressures. This teaching tool accepts plateau pressure of at least 0 and peak pressure through 80 cm H2O.",
    );
  if (flowLpm <= 0 || flowLpm > 120)
    return fail("Enter inspiratory flow from just above 0 through 120 L/min.");
  const flow = flowLpm / 60;
  return positive((pip - plateau) / flow, "cm H2O/L/s", [
    `Flow in L/s = ${flowLpm} L/min ÷ 60`,
    `Raw = (${pip} − ${plateau}) ÷ (${flowLpm} ÷ 60)`,
    "This estimate assumes constant inspiratory flow and a passive respiratory system. When pressure is measured at the airway opening, the result includes resistance from the artificial airway; it does not isolate the patient's airways.",
  ]);
}

export function rapidShallowBreathingIndex(
  rate: number,
  tidalVolumeMl: number,
): CalcResult {
  if (!Number.isFinite(rate) || !Number.isFinite(tidalVolumeMl))
    return fail("Rate and tidal volume must be numbers.");
  if (rate <= 0 || rate > 80)
    return fail("Enter a respiratory rate from just above 0 through 80.");
  if (tidalVolumeMl <= 0 || tidalVolumeMl > 2000)
    return fail("Enter a tidal volume from just above 0 through 2,000 mL.");
  const liters = tidalVolumeMl / 1000;
  const value = rate / liters;
  const landmark = compareAtMachinePrecision(value, 105);
  const place = landmark > 0 ? "above" : landmark < 0 ? "below" : "at";
  return positive(
    value,
    "breaths/min/L",
    [
      `RSBI = ${rate} ÷ (${tidalVolumeMl} mL ÷ 1000)`,
      "Yang and Tobin described this index. A single value does not decide whether a person should be extubated.",
    ],
    `This index is ${place} 105, the historical landmark studied by Yang and Tobin. The 2024 AARC guideline suggests an RSBI is not needed to determine readiness for a spontaneous breathing trial. A single index is not an extubation decision.`,
  );
}

export function anionGap(
  sodium: number,
  chloride: number,
  bicarbonate: number,
): CalcResult {
  if (
    [sodium, chloride, bicarbonate].some((value) => !Number.isFinite(value))
  ) {
    return fail("Sodium, chloride, and bicarbonate must be numbers.");
  }
  if (
    sodium < 80 ||
    sodium > 200 ||
    chloride < 40 ||
    chloride > 160 ||
    bicarbonate < 1 ||
    bicarbonate > 80
  ) {
    return fail(
      "One of these values is outside the range this teaching calculator accepts.",
    );
  }
  return ok(sodium - (chloride + bicarbonate), "mEq/L", [
    `Anion gap = ${sodium} − (${chloride} + ${bicarbonate})`,
    "Potassium is not included. Laboratory reference intervals differ, and albumin changes the expected gap.",
  ]);
}

/** Winter's approximate PaCO2 response in mm Hg, before display rounding. */
export function winterCompensation(bicarbonate: number) {
  const expected = 1.5 * bicarbonate + 8;
  return { expected, low: expected - 2, high: expected + 2 };
}

export function wintersFormula(bicarbonate: number): CalcResult {
  if (!Number.isFinite(bicarbonate))
    return fail("Bicarbonate must be a number.");
  if (bicarbonate < 1 || bicarbonate > 40)
    return fail("Enter bicarbonate from 1 through 40 mEq/L.");
  const { expected, low, high } = winterCompensation(bicarbonate);
  return ok(expected, "mm Hg", [
    `Expected PaCO2 = 1.5 × ${bicarbonate} + 8 = ${round(expected)}`,
    `Teaching range ± 2 mm Hg: ${round(low)} to ${round(high)}.`,
    "Winter's formula is a compensation check for metabolic acidosis. It is not a ventilator prescription.",
  ]);
}

export function oxygenationIndex(
  meanAirwayPressure: number,
  fiO2Fraction: number,
  paO2: number,
): CalcResult {
  if (
    [meanAirwayPressure, fiO2Fraction, paO2].some(
      (value) => !Number.isFinite(value),
    )
  ) {
    return fail("Mean airway pressure, FiO2, and PaO2 must be numbers.");
  }
  if (meanAirwayPressure <= 0 || meanAirwayPressure > 40)
    return fail(
      "Enter mean airway pressure from just above 0 through 40 cm H2O.",
    );
  if (fiO2Fraction < 0.21 || fiO2Fraction > 1)
    return fail("Enter FiO2 as a fraction from 0.21 to 1.");
  if (paO2 <= 0 || paO2 > 800)
    return fail("Enter a PaO2 from just above 0 through 800 mm Hg.");
  const percent = fiO2Fraction * 100;
  return positive((meanAirwayPressure * percent) / paO2, "index", [
    `OI = (${meanAirwayPressure} × ${fiO2Fraction} × 100) ÷ ${paO2}`,
  ]);
}

export function approximateMeanAirwayPressure(
  peep: number,
  pip: number,
  inspiratoryFraction: number,
): CalcResult {
  if (
    [peep, pip, inspiratoryFraction].some((value) => !Number.isFinite(value))
  ) {
    return fail(
      "PEEP, peak pressure, and inspiratory time fraction must be numbers.",
    );
  }
  if (pip <= peep) return fail("Peak pressure has to be higher than PEEP.");
  if (peep < 0 || pip > 80)
    return fail(
      "Check the airway pressures. This teaching tool accepts PEEP of at least 0 and peak pressure through 80 cm H2O.",
    );
  if (inspiratoryFraction <= 0 || inspiratoryFraction >= 1)
    return fail(
      "Enter the inspiratory fraction of the total cycle, greater than 0 and less than 1.",
    );
  const value = peep + (pip - peep) * inspiratoryFraction;
  return positive(value, "cm H2O", [
    `Approximate MAP = ${peep} + (${pip} − ${peep}) × ${inspiratoryFraction}`,
    "This teaching formula takes the time-weighted mean of an ideal pressure waveform with two levels: peak pressure throughout inspiration and PEEP throughout expiration. Actual waveforms may spend less time at the peak pressure.",
  ]);
}

export function cylinderDuration(
  gaugePsi: number,
  flowLpm: number,
  cylinder: string | undefined,
  reservePsi = 0,
): CalcResult {
  if (cylinder !== "E" && cylinder !== "H")
    return fail("Choose an E or H cylinder for this estimate.");
  if (
    !Number.isFinite(gaugePsi) ||
    !Number.isFinite(flowLpm) ||
    !Number.isFinite(reservePsi)
  )
    return fail("Gauge pressure, reserve pressure, and flow must be numbers.");
  if (gaugePsi <= 0 || gaugePsi > 3000)
    return fail("Enter a gauge pressure from just above 0 through 3,000 psi.");
  if (flowLpm <= 0 || flowLpm > 60)
    return fail("Enter flow from just above 0 through 60 L/min.");
  if (reservePsi < 0 || reservePsi > gaugePsi)
    return fail(
      "Reserve pressure must be at least 0 and no greater than the gauge pressure.",
    );
  const factor = cylinder === "E" ? 0.28 : 3.14;
  const minutes = ((gaugePsi - reservePsi) * factor) / flowLpm;
  const result = gaugePsi === reservePsi ? ok : positive;
  return result(minutes, "minutes", [
    `${cylinder} cylinder estimate: ((${gaugePsi} − ${reservePsi}) × ${factor}) ÷ ${flowLpm}`,
    "The factors 0.28 and 3.14 are conventional tank constants. They are not a measurement of the cylinder in front of you.",
    reservePsi === 0
      ? "A zero reserve estimates time to depletion, not a safe usable duration."
      : "This estimates time to the entered reserve pressure, not a guaranteed safe duration. Actual cylinder specifications, regulator behavior and changing flow can affect the result.",
  ]);
}

export function timeConstant(
  resistance: number,
  complianceMl: number,
): CalcResult {
  if (!Number.isFinite(resistance) || !Number.isFinite(complianceMl))
    return fail("Resistance and compliance must be numbers.");
  if (resistance <= 0 || resistance > 100)
    return fail(
      "Enter airway resistance from just above 0 through 100 cm H2O/L/s.",
    );
  if (complianceMl <= 0 || complianceMl > 400)
    return fail("Enter compliance from just above 0 through 400 mL/cm H2O.");
  const liters = complianceMl / 1000;
  return positive(resistance * liters, "seconds", [
    `Compliance in L/cm H2O = ${complianceMl} mL/cm H2O ÷ 1000`,
    `Time constant = ${resistance} × (${complianceMl} ÷ 1000)`,
  ]);
}

export function correctedMinuteVentilation(
  minuteVentilationL: number,
  paCO2: number,
): CalcResult {
  if (!Number.isFinite(minuteVentilationL) || !Number.isFinite(paCO2))
    return fail("Minute ventilation and PaCO2 must be numbers.");
  if (minuteVentilationL <= 0 || minuteVentilationL > 40)
    return fail("Enter minute ventilation from just above 0 through 40 L/min.");
  if (paCO2 <= 0 || paCO2 > 150)
    return fail("Enter a PaCO2 from just above 0 through 150 mm Hg.");
  return positive((minuteVentilationL * paCO2) / 40, "L/min", [
    `Corrected VE = ${minuteVentilationL} × ${paCO2} ÷ 40`,
    "This compares ventilation with a PaCO2 of 40 mm Hg. It is an educational normalization, not a target to impose on a patient.",
  ]);
}

export function deadSpaceFraction(paCO2: number, peCO2: number): CalcResult {
  if (!Number.isFinite(paCO2) || !Number.isFinite(peCO2))
    return fail("PaCO2 and mixed expired PCO2 must be numbers.");
  if (paCO2 <= 0 || paCO2 > 150)
    return fail("Enter a PaCO2 from just above 0 through 150 mm Hg.");
  if (peCO2 < 0 || peCO2 >= paCO2)
    return fail("Mixed expired PCO2 must be at least 0 and lower than PaCO2.");
  return positive((paCO2 - peCO2) / paCO2, "fraction", [
    `VD/VT = (${paCO2} − ${peCO2}) ÷ ${paCO2}`,
    "This is the Enghoff modification of the Bohr equation using arterial PCO2. It estimates physiologic dead-space fraction for teaching.",
  ]);
}

export function meanArterialPressure(
  systolic: number,
  diastolic: number,
): CalcResult {
  if (!Number.isFinite(systolic) || !Number.isFinite(diastolic))
    return fail("Systolic and diastolic pressures must be numbers.");
  if (systolic <= diastolic || systolic > 300 || diastolic < 20) {
    return fail(
      "Enter a systolic pressure above the diastolic pressure, within ordinary clinical teaching bounds.",
    );
  }
  return ok(diastolic + (systolic - diastolic) / 3, "mm Hg", [
    `MAP = ${diastolic} + (${systolic} − ${diastolic}) ÷ 3`,
  ]);
}

export function systemicVascularResistance(
  map: number,
  cvp: number,
  cardiacOutput: number,
): CalcResult {
  if ([map, cvp, cardiacOutput].some((value) => !Number.isFinite(value)))
    return fail("MAP, CVP, and cardiac output must be numbers.");
  if (map <= cvp)
    return fail(
      "Mean arterial pressure has to be higher than central venous pressure.",
    );
  if (cardiacOutput <= 0 || cardiacOutput > 20)
    return fail("Enter cardiac output from just above 0 through 20 L/min.");
  return positive(((map - cvp) / cardiacOutput) * 80, "dyn·s·cm−5", [
    `SVR = (${map} − ${cvp}) ÷ ${cardiacOutput} × 80`,
  ]);
}

export function pulmonaryVascularResistance(
  meanPap: number,
  pawp: number,
  cardiacOutput: number,
): CalcResult {
  if ([meanPap, pawp, cardiacOutput].some((value) => !Number.isFinite(value))) {
    return fail(
      "Mean pulmonary artery pressure, wedge pressure, and cardiac output must be numbers.",
    );
  }
  if (meanPap <= pawp)
    return fail(
      "Mean pulmonary artery pressure has to be higher than the wedge pressure.",
    );
  if (cardiacOutput <= 0 || cardiacOutput > 20)
    return fail("Enter cardiac output from just above 0 through 20 L/min.");
  return positive(((meanPap - pawp) / cardiacOutput) * 80, "dyn·s·cm−5", [
    `PVR = (${meanPap} − ${pawp}) ÷ ${cardiacOutput} × 80`,
  ]);
}

export function strokeVolume(
  cardiacOutput: number,
  heartRate: number,
): CalcResult {
  if (!Number.isFinite(cardiacOutput) || !Number.isFinite(heartRate))
    return fail("Cardiac output and heart rate must be numbers.");
  if (cardiacOutput <= 0 || cardiacOutput > 20)
    return fail("Enter cardiac output from just above 0 through 20 L/min.");
  if (heartRate < 20 || heartRate > 250)
    return fail("Enter a heart rate from 20 through 250 beats per minute.");
  return positive((cardiacOutput / heartRate) * 1000, "mL", [
    `SV = (${cardiacOutput} ÷ ${heartRate}) × 1000`,
  ]);
}
