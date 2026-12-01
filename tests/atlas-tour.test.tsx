import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AtlasTour } from "@/components/atlas-tour";
import { airwayStops } from "@/lib/atlas-exploration";
import manifest from "@/content/generated/anatomy-meshes.json";

type ElementProps = {
  children?: ReactNode;
  onClick?: () => void;
  "aria-current"?: string;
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
  return renderToStaticMarkup(<>{button.props.children}</>).replace(
    /<[^>]+>/g,
    "",
  );
}

describe("guided anatomy progression", () => {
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
      expect(markup).toContain("this is not a complete airway model");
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
      .find((button) => label(button) === "Try anatomy practice")!
      .props.onClick?.();
    expect(onModeChange).toHaveBeenLastCalledWith("practice");
    buttons(tree)
      .find((button) => label(button) === "Return to Explore")!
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
});
