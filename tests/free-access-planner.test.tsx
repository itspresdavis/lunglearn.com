import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ScenarioTool } from "@/components/scenario-tool";

describe("free-access planner presentation", () => {
  it("labels assumptions and distinguishes eligible from sitewide RPM", () => {
    const html = renderToStaticMarkup(<ScenarioTool />);
    expect(html).toContain("Free-access revenue planner");
    expect(html).toContain("not measured traffic");
    expect(html).toContain("$3,000.00");
    expect(html).toContain("$3.00");
    expect(html).toContain("$2,500.00");
    expect(html).not.toContain("Student Plus subscribers");
    expect(html).not.toContain("Professional Plus subscribers");
  });
});
