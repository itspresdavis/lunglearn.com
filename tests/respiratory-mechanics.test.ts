import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  calculateConsecutiveMechanics,
  calculateMechanics,
  defaultMechanics,
  mechanicsControls,
  type MechanicsParameters,
} from "@/lib/respiratory-mechanics";
import {
  ventilationChecks,
  ventilationComparisons,
  ventilationLab,
} from "@/content/ventilation-lab";
import { lessonFeedback } from "@/lib/lesson-feedback";
import { isIndexable } from "@/lib/editorial";
import VentilationPage, {
  generateMetadata,
} from "@/app/practice/ventilation/page";
import { getLesson } from "@/content/curriculum";
import { getCalculator } from "@/content/tools";
import { getTopicPath } from "@/content/topic-paths";
import { ATLAS_TOURS, parseAtlasLocation } from "@/lib/atlas-location";

function model(change: Partial<MechanicsParameters> = {}) {
  const result = calculateMechanics({ ...defaultMechanics, ...change });
  if (!result.ok) throw new Error(JSON.stringify(result.issues));
  return result;
}

describe("passive respiratory mechanics model", () => {
  it("matches an independently worked 500 mL example with consistent units", () => {
    // 0.5 L / 1 s = 0.5 L/s; 0.5 L / 0.05 L/cm H2O = 10;
    // 10 × 0.5 = 5 resistive; Ppeak = 5 + 10 + 5 = 20.
    const { metrics: m } = model();
    expect(m.cycleSeconds).toBe(5);
    expect(m.expiratoryTimeSeconds).toBe(4);
    expect(m.inspiratoryFlowLPerSecond).toBe(0.5);
    expect(m.inspiratoryFlowLPerMinute).toBe(30);
    expect(m.elasticPressureCmH2O).toBe(10);
    expect(m.resistivePressureCmH2O).toBe(5);
    expect(m.peakPressureCmH2O).toBe(20);
    expect(m.heldVolumePressureCmH2O).toBe(15);
    expect(m.timeConstantSeconds).toBe(0.5);
    // exp(-8) ≈ 0.0003354626279; not a zero-volume reset.
    expect(m.remainingVolumeMl).toBeCloseTo(0.16773131395, 9);
    expect(m.remainingVolumePercent).toBeCloseTo(0.03354626279, 9);
  });

  it.each([
    [{ resistanceCmH2OPerLPerSecond: 20 }, 25, 15, 1, 9.1578194444],
    [{ complianceMlPerCmH2O: 25 }, 30, 25, 0.25, 0.00005626758736],
    [{ peepCmH2O: 10 }, 25, 20, 0.5, 0.16773131395],
    [{ inspiratoryTimeSeconds: 2 }, 17.5, 15, 0.5, 1.2393760883],
    [{ ratePerMinute: 30 }, 20, 15, 0.5, 67.6676416183],
  ])(
    "checks numerical teaching comparison %o",
    (change, peak, held, tau, volume) => {
      const { metrics: m } = model(change);
      expect(m.peakPressureCmH2O).toBeCloseTo(peak, 9);
      expect(m.heldVolumePressureCmH2O).toBeCloseTo(held, 9);
      expect(m.timeConstantSeconds).toBeCloseTo(tau, 9);
      expect(m.remainingVolumeMl).toBeCloseTo(volume, 8);
    },
  );

  it("leaves 1/e of the volume after one expiratory time constant", () => {
    const { metrics: m } = model({
      ratePerMinute: 30,
      resistanceCmH2OPerLPerSecond: 20,
    });
    expect(m.expiratoryTimeSeconds).toBe(1);
    expect(m.timeConstantSeconds).toBe(1);
    expect(m.remainingVolumeMl).toBeCloseTo(183.9397205857, 8);
    expect(m.endExpiratoryFlowLPerMinute).toBeCloseTo(-11.0363832351, 8);
  });

  it("shows an immediate switch to expiration without inventing a hold", () => {
    const result = model();
    const inspiration = result.points.filter(
      (point) => point.phase === "inspiration",
    );
    const expiration = result.points.filter(
      (point) => point.phase === "expiration",
    );
    expect(inspiration.at(-1)).toEqual({
      timeSeconds: 1,
      phase: "inspiration",
      pressureCmH2O: 20,
      flowLPerMinute: 30,
      volumeMl: 500,
    });
    expect(expiration[0]).toEqual({
      timeSeconds: 1,
      phase: "expiration",
      pressureCmH2O: 5,
      flowLPerMinute: -60,
      volumeMl: 500,
    });
    expect(
      expiration.every(
        (point) => point.pressureCmH2O === 5 && point.flowLPerMinute < 0,
      ),
    ).toBe(true);
    expect(expiration.at(-1)?.volumeMl).toBeCloseTo(
      result.metrics.remainingVolumeMl,
      12,
    );
    expect(result.points.at(-1)?.timeSeconds).toBe(5);
  });

  it("changes only the modeled pressure offset when PEEP changes", () => {
    const initial = model();
    const changed = model({ peepCmH2O: 10 });
    initial.points.forEach((point, index) => {
      expect(
        changed.points[index].pressureCmH2O - point.pressureCmH2O,
      ).toBeCloseTo(5, 10);
      expect(changed.points[index].flowLPerMinute).toBe(point.flowLPerMinute);
      expect(changed.points[index].volumeMl).toBe(point.volumeMl);
    });
  });

  it("does not change inspiration when only the breath rate changes", () => {
    const first = model();
    const faster = model({ ratePerMinute: 30 });
    expect(
      faster.points.filter((point) => point.phase === "inspiration"),
    ).toEqual(first.points.filter((point) => point.phase === "inspiration"));
    expect(faster.metrics.remainingVolumeMl).toBeGreaterThan(
      first.metrics.remainingVolumeMl,
    );
    expect(faster.points.at(-1)?.volumeMl).toBeGreaterThan(0);
  });

  it("preserves volume from numerical flow integration within sampling error", () => {
    for (const result of [
      model(),
      model({
        complianceMlPerCmH2O: 100,
        resistanceCmH2OPerLPerSecond: 40,
        ratePerMinute: 30,
      }),
    ]) {
      let volumeChangeMl = 0;
      for (let index = 1; index < result.points.length; index++) {
        const a = result.points[index - 1];
        const b = result.points[index];
        volumeChangeMl +=
          ((a.flowLPerMinute + b.flowLPerMinute) / 2 / 60) *
          (b.timeSeconds - a.timeSeconds) *
          1000;
      }
      expect(
        Math.abs(volumeChangeMl - result.metrics.remainingVolumeMl),
      ).toBeLessThan(0.2);
    }
  });

  it("bounds processing and keeps finite waveforms across control extremes", () => {
    for (let combination = 0; combination < 64; combination++) {
      const parameters = { ...defaultMechanics };
      mechanicsControls.forEach((control, index) => {
        parameters[control.key] =
          combination & (1 << index) ? control.max : control.min;
      });
      const result = calculateMechanics(parameters);
      if (!result.ok) {
        expect(
          result.issues.every(
            (issue) => issue.field === "inspiratoryTimeSeconds",
          ),
        ).toBe(true);
        continue;
      }
      expect(result.points.length).toBeLessThan(1000);
      expect(result.points.length).toBeGreaterThan(100);
      result.points.forEach((point, index) => {
        expect(
          Object.values(point)
            .filter((value) => typeof value === "number")
            .every(Number.isFinite),
        ).toBe(true);
        expect(point.volumeMl).toBeGreaterThanOrEqual(0);
        expect(point.volumeMl).toBeLessThanOrEqual(
          parameters.tidalVolumeMl + 1e-8,
        );
        if (index)
          expect(point.timeSeconds).toBeGreaterThanOrEqual(
            result.points[index - 1].timeSeconds,
          );
      });
    }
  });

  it("rejects missing, non-finite, and out-of-bounds values for every field", () => {
    for (const control of mechanicsControls) {
      for (const value of [
        NaN,
        Infinity,
        -Infinity,
        control.min - 0.1,
        control.max + 0.1,
      ]) {
        const result = calculateMechanics({
          ...defaultMechanics,
          [control.key]: value,
        });
        expect(result.ok).toBe(false);
        if (!result.ok)
          expect(
            result.issues.some((issue) => issue.field === control.key),
          ).toBe(true);
      }
    }
  });

  it("requires a positive expiratory interval and accepts a short valid one", () => {
    expect(
      calculateMechanics({
        ...defaultMechanics,
        ratePerMinute: 30,
        inspiratoryTimeSeconds: 2,
      }).ok,
    ).toBe(false);
    expect(
      calculateMechanics({
        ...defaultMechanics,
        ratePerMinute: 40,
        inspiratoryTimeSeconds: 2,
      }).ok,
    ).toBe(false);
    expect(
      model({ ratePerMinute: 30, inspiratoryTimeSeconds: 1.9 }).metrics
        .expiratoryTimeSeconds,
    ).toBeCloseTo(0.1, 10);
  });
});

describe("consecutive volume-controlled breaths", () => {
  const common = { ...defaultMechanics, resistanceCmH2OPerLPerSecond: 20 };

  it("reuses the one-breath solution and carries end volume without displacement at either phase boundary", () => {
    const parameters = { ...common, ratePerMinute: 30 };
    const [first, second] = calculateConsecutiveMechanics(parameters, 2);
    expect(first).toEqual(calculateMechanics(parameters));
    expect(second.points[0].volumeMl).toBeCloseTo(
      first.points.at(-1)!.volumeMl,
      10,
    );

    // Independently evaluated at e^-1, with 500 mL delivered and 50 mL/cm H₂O compliance.
    const endInspiration = second.points
      .filter((point) => point.phase === "inspiration")
      .at(-1)!;
    const startExpiration = second.points.find(
      (point) => point.phase === "expiration",
    )!;
    expect(endInspiration.volumeMl).toBeCloseTo(683.939720585721, 10);
    expect(endInspiration.pressureCmH2O).toBeCloseTo(28.678794411714, 10);
    expect(endInspiration.flowLPerMinute).toBe(30);
    expect(startExpiration.volumeMl).toBeCloseTo(endInspiration.volumeMl, 10);
    expect(startExpiration.timeSeconds).toBe(endInspiration.timeSeconds);
    expect(startExpiration.pressureCmH2O).toBe(5);
    expect(startExpiration.flowLPerMinute).toBeCloseTo(-41.036383235143, 10);
    expect(second.metrics.endExpiratoryFlowLPerMinute).toBeCloseTo(
      -15.096441732242,
      10,
    );
  });

  it.each([
    [12, 9.157819444367, 9.328680181887, 9.328680181887],
    [30, 183.939720585721, 290.890737716931, 290.988353434663],
  ])(
    "matches finite and steady-state solutions at %i breaths/min",
    (rate, first, eighth, steady) => {
      // Python decimal, 45 digits: V(n) = Vt × d × (1−d^n) / (1−d), d = exp(−Te/RC).
      const breaths = calculateConsecutiveMechanics(
        { ...common, ratePerMinute: rate },
        120,
      );
      expect(breaths[0].metrics.remainingVolumeMl).toBeCloseTo(first, 9);
      expect(breaths[7].metrics.remainingVolumeMl).toBeCloseTo(eighth, 9);
      expect(breaths[119].metrics.remainingVolumeMl).toBeCloseTo(steady, 9);
      breaths.slice(1).forEach((breath, index) => {
        expect(breath.metrics.remainingVolumeMl).toBeGreaterThanOrEqual(
          breaths[index].metrics.remainingVolumeMl,
        );
        expect(Number.isFinite(breath.metrics.peakPressureCmH2O)).toBe(true);
      });
    },
  );

  it("approaches equilibrium when expiration is much longer than the time constant", () => {
    const breaths = calculateConsecutiveMechanics(
      {
        ...common,
        ratePerMinute: 5,
        complianceMlPerCmH2O: 10,
        resistanceCmH2OPerLPerSecond: 2,
      },
      8,
    );
    // An 11 s expiration over a 0.02 s time constant leaves 500 × exp(−550) mL.
    const residual = 6.87076283065479e-237;
    expect(breaths[0].metrics.remainingVolumeMl / residual).toBeCloseTo(1, 12);
    expect(breaths[7].metrics.remainingVolumeMl / residual).toBeCloseTo(1, 12);
  });

  it("conserves volume when a positive but very short expiration carries almost all of it", () => {
    const deliveredMl = 500;
    const breaths = calculateConsecutiveMechanics(
      {
        ...common,
        ratePerMinute: 30,
        inspiratoryTimeSeconds: 1.99998,
        complianceMlPerCmH2O: 100,
        resistanceCmH2OPerLPerSecond: 40,
      },
      8,
    );
    const residual = breaths[7].metrics.remainingVolumeMl;
    // 55-digit Decimal reference for Te = 0.00002 s and RC = 4 s.
    expect(residual).toBeCloseTo(3999.91000127499, 8);
    const exhaled = breaths.reduce((sum, breath) => {
      const startExpiration = breath.points.find(
        (point) => point.phase === "expiration",
      )!;
      return sum + startExpiration.volumeMl - breath.points.at(-1)!.volumeMl;
    }, 0);
    expect(exhaled).toBeGreaterThan(0);
    expect(residual + exhaled).toBeCloseTo(deliveredMl * breaths.length, 10);
  });

  it("rejects invalid timing and unbounded, nonfinite or fractional cycle counts", () => {
    expect(() =>
      calculateConsecutiveMechanics(
        { ...common, ratePerMinute: 30, inspiratoryTimeSeconds: 2 },
        8,
      ),
    ).toThrow(RangeError);
    for (const count of [0, 121, 2.5, Infinity, NaN]) {
      expect(() => calculateConsecutiveMechanics(common, count)).toThrow(
        RangeError,
      );
    }
  });
});

describe("ventilation teaching content and accessible rendering", () => {
  it("keeps the laboratory and every original question under clinical review", () => {
    expect(isIndexable(ventilationLab)).toBe(false);
    expect(ventilationLab.editorial.version).toBe(2);
    expect(ventilationLab.editorial.reviewer).toBeNull();
    expect(generateMetadata().robots).toEqual({ index: false, follow: true });
    expect(
      ventilationLab.references.every(
        (reference) =>
          reference.url.startsWith("https://") &&
          reference.accessed === "2026-12-01",
      ),
    ).toBe(true);
    expect(new Set(ventilationChecks.map((question) => question.id)).size).toBe(
      4,
    );
    for (const question of ventilationChecks) {
      expect(question.version).toBe(1);
      expect(isIndexable(question)).toBe(false);
      expect(question.editorial.reviewer).toBeNull();
      expect(question.choiceRationales?.length).toBe(question.choices.length);
      question.choices.forEach((_, choice) => {
        const feedback = lessonFeedback(question, choice)!;
        expect(feedback.correct).toBe(choice === question.answer);
        expect(feedback.rationale).toBe(question.choiceRationales?.[choice]);
        expect(feedback.reasoning).toBe(question.explanation);
      });
    }
  });

  it("uses supported valid inputs in every guided comparison", () => {
    expect(new Set(ventilationComparisons.map((item) => item.id)).size).toBe(3);
    for (const comparison of ventilationComparisons)
      expect(
        calculateMechanics({ ...defaultMechanics, ...comparison.change }).ok,
      ).toBe(true);
  });

  it("connects only existing lessons, calculators, topics and supported atlas tours", () => {
    const html = renderToStaticMarkup(VentilationPage());
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) =>
      match[1].replaceAll("&amp;", "&"),
    );
    for (const href of [
      ...hrefs,
      ...ventilationChecks.flatMap((check) =>
        check.related ? [check.related.href] : [],
      ),
    ]) {
      if (!href.startsWith("/")) continue;
      const url = new URL(href, "https://lunglearn.com");
      const [section, parent, slug] = url.pathname.split("/").filter(Boolean);
      if (section === "academy") expect(getLesson(parent, slug)).toBeDefined();
      else if (section === "calculators")
        expect(getCalculator(parent)).toBeDefined();
      else if (section === "topics") expect(getTopicPath(parent)).toBeDefined();
      else if (section === "atlas") {
        expect(ATLAS_TOURS).toContain(url.searchParams.get("tour"));
        const location = parseAtlasLocation(
          Object.fromEntries(url.searchParams),
        );
        expect(location.mode).toBe("guided");
        expect(location.tour).toBe("breathing");
      } else
        expect(["/practice", "/report", "/simulator/ventilator"]).toContain(
          url.pathname,
        );
    }
  });

  it("server-renders labeled input controls, three text-described charts and a numerical alternative", () => {
    const html = renderToStaticMarkup(VentilationPage());
    expect((html.match(/<svg[^>]*role="img"/g) ?? []).length).toBe(3);
    expect((html.match(/<desc /g) ?? []).length).toBe(3);
    expect((html.match(/type="number"/g) ?? []).length).toBe(6);
    expect(html).toContain('aria-label="Waveform value table"');
    expect(html).toContain("Clinical review required");
    expect(html).toContain("No hold is simulated");
    expect(html).toContain("Read numerical waveform values");
    expect(html).toContain("Consecutive breaths");
    expect(html).not.toContain("<canvas");
  });
});
