import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ContinuousBreathLab } from "@/components/learning/continuous-breath-lab";
import VentilationPage, { metadata } from "@/app/practice/ventilation/page";
import { ventilationLab } from "@/content/ventilation-lab";
import { isIndexable } from "@/lib/editorial";

describe("optional continuous-breath teaching view", () => {
  it("starts paused, exposes both control strategies, and requires no account", () => {
    const html = renderToStaticMarkup(<ContinuousBreathLab />);
    expect(html).toContain("Open the continuous-breath model");
    expect(html).toContain("Ready. The simulation is paused.");
    expect(html).toContain("Start simulation");
    expect(html).toContain("Volume control, constant flow");
    expect(html).toContain("Pressure control, immediate pressure rise");
    expect(html).toContain("Apply settings and restart");
    expect(html).toContain("Read current values and recent samples");
    expect(html).toContain(
      "No effort, leak, holds, alarms or gas exchange are modeled.",
    );
    expect(html).toContain("not a ventilator or a prediction of a person");
    expect(html).not.toContain("sign in");
    expect(html).not.toContain("autoplay");
  });

  it("adds an optional model without replacing the existing laboratory or its review gate", () => {
    const html = renderToStaticMarkup(<VentilationPage />);
    expect(html).toContain("Compare consecutive breaths");
    expect(html).toContain("How the single-breath experiment works");
    expect(html).toContain("One breath from equilibrium");
    expect(html).toContain("Clinical review required");
    expect(ventilationLab.editorial.version).toBe(2);
    expect(isIndexable(ventilationLab)).toBe(false);
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });
});
