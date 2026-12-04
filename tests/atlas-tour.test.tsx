import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AtlasTour } from "@/components/atlas-tour";
import { anatomyPracticeQuestion } from "@/lib/anatomy-practice";
import { airwayStops } from "@/lib/atlas-exploration";
import manifest from "@/content/generated/anatomy-meshes.json";
import {
  atlasTours,
  atlasTourIds,
  atlasTourPosition,
  circulationTourActivities,
  isCirculationTour,
} from "@/content/atlas-tours";
import { isIndexable, publishBlockers } from "@/lib/editorial";
import { ATLAS_TOUR_START } from "@/lib/atlas-location";

type ElementProps = {
  children?: ReactNode;
  onClick?: () => void;
  "aria-current"?: string;
  "aria-label"?: string;
};
function buttons(node: ReactNode): ReactElement<ElementProps>[] {
  return Children.toArray(node).flatMap((child) => {
    if (!isValidElement<ElementProps>(child)) return [];
    return [
      ...(child.type === "button" ? [child] : []),
      ...buttons(child.props.children),
    ];
  });
}
function label(button: ReactElement<ElementProps>) {
  return (
    button.props["aria-label"] ??
    renderToStaticMarkup(<>{button.props.children}</>).replace(/<[^>]+>/g, "")
  );
}

describe("guided anatomy progression", () => {
  it("uses shipped geometry for every tour start, step and parallel choice", () => {
    expect(Object.keys(atlasTours)).toEqual([...atlasTourIds]);
    for (const id of atlasTourIds) {
      expect(ATLAS_TOUR_START[id]).toBe(atlasTours[id].stops[0].mesh);
      const targets = atlasTours[id].stops.flatMap((stop) => [
        stop.mesh,
        ...(stop.choices?.map((choice) => choice.mesh) ?? []),
      ]);
      for (const mesh of targets)
        expect(manifest.meshes.some((item) => item.mesh === mesh)).toBe(true);
    }
  });
  it("groups pulmonary arterial and venous branches in parallel study steps", () => {
    const tour = atlasTours["pulmonary-circulation"];
    expect(tour.stops.map((stop) => stop.mesh)).toEqual([
      "FMA9291",
      "FMA8612",
      "FMA50872",
      "FMA49914",
      "FMA9465",
    ]);
    expect(tour.stops[2].choices?.map((choice) => choice.mesh)).toEqual([
      "FMA50872",
      "FMA50873",
    ]);
    expect(tour.stops[3].choices?.map((choice) => choice.mesh)).toEqual([
      "FMA49914",
      "FMA49911",
      "FMA49916",
      "FMA49913",
    ]);
    for (const choice of tour.stops[2].choices!)
      expect(atlasTourPosition("pulmonary-circulation", choice.mesh)).toBe(2);
    for (const choice of tour.stops[3].choices!)
      expect(atlasTourPosition("pulmonary-circulation", choice.mesh)).toBe(3);
  });
  it("lets learners compare each pulmonary branch without advancing the flow sequence", () => {
    const onSelect = vi.fn();
    const tree = AtlasTour({
      selected: "FMA50873",
      onSelect,
      tour: "pulmonary-circulation",
      recordHref: (id) => `/atlas/${id}?topic=oxygenation`,
    });
    const markup = renderToStaticMarkup(tree);
    expect(markup).toContain("Current study step: 3 of 5");
    expect(markup).toContain("parallel, not one after the other");
    expect(markup).toContain("pulmonary capillaries");
    expect(markup).toContain('href="/atlas/fma-50873?topic=oxygenation"');
    for (const choice of atlasTours["pulmonary-circulation"].stops[2]
      .choices!) {
      const button = buttons(tree).find(
        (item) => label(item) === choice.label,
      )!;
      button.props.onClick?.();
      expect(onSelect).toHaveBeenLastCalledWith(choice.mesh);
    }
    buttons(tree)
      .find((item) => label(item) === "Next step")!
      .props.onClick?.();
    expect(onSelect).toHaveBeenLastCalledWith("FMA49914");
  });
  it("explains the missing heart-to-lung interval instead of connecting right ventricle directly to left atrium", () => {
    const markup = renderToStaticMarkup(
      <AtlasTour
        selected="FMA9291"
        onSelect={() => undefined}
        tour="heart-chambers"
      />,
    );
    expect(markup).toContain("no normal direct route");
    expect(markup).toContain(
      "pulmonary circulation between these two study steps",
    );
    expect(markup).toContain("not heart walls");
    expect(markup).toContain("valves and myocardium are not modeled");
  });
  it("offers hemodynamic learning instead of promising unavailable circulation questions", () => {
    const onModeChange = vi.fn();
    const tree = AtlasTour({
      selected: "FMA9465",
      onSelect: vi.fn(),
      tour: "pulmonary-circulation",
      onModeChange,
    });
    const markup = renderToStaticMarkup(tree);
    expect(markup).toContain('href="#hemodynamics"');
    expect(markup).not.toContain("Practice anatomy");
    expect(markup).toContain(
      "Valves, smaller vessels, capillaries and lung surfaces are absent.",
    );
    buttons(tree)
      .find((item) => label(item) === "Browse anatomy")!
      .props.onClick?.();
    expect(onModeChange).toHaveBeenCalledWith("explore");
  });
  it("keeps new circulation teaching in clinical review with dated source evidence", () => {
    expect(circulationTourActivities).toHaveLength(2);
    for (const activity of circulationTourActivities) {
      expect(activity.editorial.status).toBe("clinical_review_required");
      expect(activity.editorial.reviewer).toBeNull();
      expect(isIndexable(activity)).toBe(false);
      expect(publishBlockers(activity).length).toBeGreaterThan(0);
      expect(
        activity.references.every(
          (reference) =>
            reference.accessed === "2026-11-30" &&
            reference.url.startsWith("https://"),
        ),
      ).toBe(true);
    }
    expect(isCirculationTour("heart-chambers")).toBe(true);
    expect(isCirculationTour("pulmonary-circulation")).toBe(true);
    expect(isCirculationTour("airway")).toBe(false);
  });
  it.each([
    ["airway", ["FMA7394", "FMA68418", "FMA7396"]],
    ["breathing", ["FMA13295", "FMA7394", "FMA68418", "FMA7396"]],
    ["landmarks", ["FMA55130", "FMA55099", "FMA9615", "FMA7394"]],
  ] as const)(
    "makes every %s step directly selectable with an honest current position",
    (tour, meshes) => {
      const onSelect = vi.fn();
      const tree = AtlasTour({ selected: meshes[1], onSelect, tour });
      const markup = renderToStaticMarkup(tree);
      expect(markup).toContain(`Current structure: 2 of ${meshes.length}`);
      expect(markup).toContain('aria-current="step"');
      expect(markup).toContain("selected airway and nearby structures");
      for (const [index, mesh] of meshes.entries()) {
        const stop = airwayStops.find((item) => item.mesh === mesh)!;
        expect(manifest.meshes.some((item) => item.mesh === mesh)).toBe(true);
        const jump = buttons(tree).find(
          (button) => label(button) === `${index + 1}${stop.label}`,
        )!;
        expect(jump).toBeDefined();
        jump.props.onClick?.();
        expect(onSelect).toHaveBeenLastCalledWith(mesh);
        expect(jump.props["aria-current"]).toBe(
          index === 1 ? "step" : undefined,
        );
      }
    },
  );
  it("lets the final step switch modes through the existing workspace navigation", () => {
    const onModeChange = vi.fn();
    const tree = AtlasTour({
      selected: "FMA7396",
      onSelect: vi.fn(),
      onModeChange,
      recordHref: (id) => `/atlas/${id}?topic=airway-anatomy&from=lesson`,
    });
    const markup = renderToStaticMarkup(tree);
    expect(markup).toContain(
      'href="/atlas/fma-7396?topic=airway-anatomy&amp;from=lesson"',
    );
    expect(markup).not.toContain('href="/atlas?mode=practice"');
    buttons(tree)
      .find((button) => label(button) === "Practice anatomy")!
      .props.onClick?.();
    expect(onModeChange).toHaveBeenLastCalledWith("practice");
    buttons(tree)
      .find((button) => label(button) === "Browse anatomy")!
      .props.onClick?.();
    expect(onModeChange).toHaveBeenLastCalledWith("explore");
  });
  it("retains standalone canonical links when no workspace callbacks are supplied", () => {
    const markup = renderToStaticMarkup(
      <AtlasTour selected="FMA7396" onSelect={() => undefined} />,
    );
    expect(markup).toContain('href="/atlas/fma-7396"');
    expect(markup).toContain('href="/atlas?mode=practice"');
    expect(markup).toContain('href="/atlas"');
    expect(markup).toContain("Restart study");
  });

  it("shows the existing takeaway at the last step without claiming the learner completed the guide", () => {
    const first = renderToStaticMarkup(
      <AtlasTour
        selected="FMA9291"
        onSelect={() => undefined}
        tour="pulmonary-circulation"
      />,
    );
    const last = renderToStaticMarkup(
      <AtlasTour
        selected="FMA9465"
        onSelect={() => undefined}
        tour="pulmonary-circulation"
      />,
    );
    expect(first).not.toContain(atlasTours["pulmonary-circulation"].takeaway);
    expect(last).toContain("Step 5 of 5");
    expect(last).not.toContain("Study complete");
    expect(last).toContain(atlasTours["pulmonary-circulation"].takeaway);
  });

  it("puts the current landmark before the plate and renders the selected parallel branch", () => {
    const renderPlate = vi.fn(() => <figure>Structure reference plate</figure>);
    const markup = renderToStaticMarkup(
      <AtlasTour
        selected="FMA50873"
        tour="pulmonary-circulation"
        onSelect={() => undefined}
        renderPlate={renderPlate}
      />,
    );
    expect(renderPlate).toHaveBeenCalledOnce();
    expect(renderPlate).toHaveBeenCalledWith("FMA50873");
    expect(markup.indexOf("Left pulmonary artery")).toBeLessThan(
      markup.indexOf("Structure reference plate"),
    );
    expect(markup.indexOf("Structure reference plate")).toBeLessThan(
      markup.indexOf('aria-label="Next step"'),
    );
  });

  it("offers an actionable airway cue, then the existing practice question at the last stop", () => {
    const start = renderToStaticMarkup(
      <AtlasTour selected="FMA7394" onSelect={() => undefined} />,
    );
    const finish = renderToStaticMarkup(
      <AtlasTour selected="FMA7396" onSelect={() => undefined} />,
    );
    const check = anatomyPracticeQuestion("anatomy-locate-left-main");
    expect(start).toContain(
      "Look for the single central tube before it divides.",
    );
    expect(start).not.toContain(check!.alternative!.prompt);
    expect(finish).toContain(check!.alternative!.prompt);
    expect(finish).toContain("Check answer");
    expect(finish).not.toContain("Correct.");
  });
});
