import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SimulationRunner } from "@/components/practice/simulation-runner";
import { getSimulation } from "@/content/simulation-cases";
import {
  simulationContext,
  startSimulation,
  applySimulationAction,
} from "@/lib/simulation";
import { isIndexable } from "@/lib/editorial";

describe("independent fictional pressure-alarm reasoning", () => {
  const scenario = getSimulation("high-pressure-alarm")!;
  it("presents the initial observations without revealing later findings", () => {
    const context = simulationContext(scenario, "independent");
    expect(context.guidance).toBeUndefined();
    expect(context.stem).toContain("46 cm H2O");
    const opening = [context.stem, ...scenario.assumptions].join(" ");
    expect(opening).not.toMatch(
      /caught|kinked|biting|clench|secretions are not/i,
    );
    const html = renderToStaticMarkup(<SimulationRunner scenario={scenario} />);
    expect(html).toContain("Independent reasoning");
    expect(html).not.toContain("caught beneath the bed rail");
    expect(html).not.toContain("Which observations mattered?");
  });
  it("offers a reasoning prompt in guided mode without naming the cause", () => {
    const context = simulationContext(scenario, "guided");
    expect(context.guidance).toContain("Several causes");
    expect(context.guidance).not.toMatch(/kink|biting|caught/);
    expect(scenario.steps[0].hint).toContain("zero-flow");
  });
  it("reveals the mechanical finding only after the relevant decision", () => {
    const start = startSimulation(scenario);
    expect(JSON.stringify(start.vitals)).not.toContain("rail");
    const checked = applySimulationAction(scenario, start, "circuit");
    if ("error" in checked) throw new Error(checked.error);
    expect(checked.vitals.Finding).toContain("rail");
    expect(checked.step).toBe(1);
    expect(checked.vitals.PIP).toBe("34 cm H2O, then rises with jaw clenching");
    const wrong = applySimulationAction(scenario, start, "volume");
    if ("error" in wrong) throw new Error(wrong.error);
    const recovered = applySimulationAction(scenario, wrong, "circuit");
    if ("error" in recovered) throw new Error(recovered.error);
    expect(recovered.vitals).toEqual(checked.vitals);
    const complete = applySimulationAction(scenario, checked, "bite");
    if ("error" in complete) throw new Error(complete.error);
    expect(complete.completed).toBe(true);
    expect(scenario.review?.limitations).toHaveLength(3);
    expect(
      scenario.review?.related.some(
        (item) => item.href === "/practice/ventilation",
      ),
    ).toBe(true);
    expect(startSimulation(scenario)).toEqual(start);
  });
  it("keeps new explanations versioned, source-linked and unapproved", () => {
    expect(scenario.editorial.version).toBe(2);
    expect(scenario.editorial.status).toBe("clinical_review_required");
    expect(isIndexable(scenario)).toBe(false);
    expect(
      scenario.references.some((ref) => ref.source === "Hamilton Medical"),
    ).toBe(true);
  });
});

describe("case progress labels", () => {
  it("uses singular and plural labels for the actual decision count", () => {
    const single = renderToStaticMarkup(
      <SimulationRunner scenario={getSimulation("oxygen-device")!} />,
    );
    const multiple = renderToStaticMarkup(
      <SimulationRunner scenario={getSimulation("high-pressure-alarm")!} />,
    );
    expect(single).toContain("0 of 1 decision completed");
    expect(multiple).toContain("0 of 2 decisions completed");
  });
});
