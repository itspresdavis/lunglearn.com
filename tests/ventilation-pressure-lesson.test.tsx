import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { generateMetadata } from "@/app/academy/[course]/[slug]/page";
import { VentilationPressureFigure } from "@/components/learning/ventilation-pressure-figure";
import { coursePlace, getLesson } from "@/content/curriculum";
import {
  pressureLessonExamples,
  pressureLessonSimulatorHref,
  ventilationPressureLesson,
} from "@/content/ventilation-pressure-lesson";
import { getAnatomy } from "@/content/anatomy";
import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import {
  calculateMechanics,
  defaultMechanics,
} from "@/lib/respiratory-mechanics";

describe("ventilator breath lesson", () => {
  it("shows the calculated peak and zero-flow pressures from the same passive worked comparison", () => {
    const { tidalVolumeMl, inspiratoryTimeSeconds, peepCmH2O, rows } =
      pressureLessonExamples;
    for (const row of rows) {
      const result = calculateMechanics({
        ...defaultMechanics,
        tidalVolumeMl,
        inspiratoryTimeSeconds,
        peepCmH2O,
        resistanceCmH2OPerLPerSecond: row.resistance,
        complianceMlPerCmH2O: row.compliance,
      });
      if (!result.ok)
        throw new Error("The lesson's model inputs must be valid.");
      expect(result.metrics.inspiratoryFlowLPerSecond).toBeCloseTo(0.5, 10);
      expect(result.metrics.peakPressureCmH2O).toBeCloseTo(row.peak, 10);
      expect(result.metrics.heldVolumePressureCmH2O).toBeCloseTo(
        row.plateau,
        10,
      );
    }
    expect(rows[1].peak).toBe(rows[2].peak);
    expect(rows[1].plateau).not.toBe(rows[2].plateau);
    const html = renderToStaticMarkup(<VentilationPressureFigure />);
    for (const { label, peak, plateau } of rows) {
      expect(html).toContain(label);
      expect(html).toContain(`Peak ${peak}`);
      expect(html).toContain(`Plateau ${plateau}`);
    }
    expect(html).toContain('aria-labelledby="pressure-comparison-title"');
  });

  it("places the draft after the introductory ventilation lesson and keeps it out of the index", async () => {
    const lesson = ventilationPressureLesson;
    expect(getLesson(lesson.course, lesson.slug)).toBe(lesson);
    expect(coursePlace(lesson).previous?.slug).toBe(
      "introduction-to-invasive-ventilation",
    );
    expect(isPubliclyReadableItem(lesson)).toBe(true);
    expect(isIndexable(lesson)).toBe(false);
    expect(lesson.editorial.reviewer).toBeNull();
    const metadata = await generateMetadata({
      params: Promise.resolve({ course: lesson.course, slug: lesson.slug }),
    });
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });

  it("has visible cited feedback, available atlas references and an authored practice return point", () => {
    const lesson = ventilationPressureLesson;
    expect(lesson.access).toBe("free");
    expect(
      lesson.anatomy.every((id) => isPubliclyReadableItem(getAnatomy(id))),
    ).toBe(true);
    expect(lesson.blocks.some(({ id }) => id === "practice")).toBe(true);
    expect(
      lesson.blocks.some(
        (block) =>
          block.type === "p" &&
          block.text.includes(`](${pressureLessonSimulatorHref})`),
      ),
    ).toBe(true);
    for (const check of lesson.checks) {
      expect(check.choices[check.answer]).toBeTruthy();
      expect(check.choiceRationales).toHaveLength(check.choices.length);
      expect(lesson.references.map(({ url }) => url)).toContain(
        check.reference?.href,
      );
    }
  });
});
