import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import EditorialPage from "@/app/admin/editorial/page";
import { getPatientGuide } from "@/content/patient-guides";
import { isIndexable } from "@/lib/editorial";

const { currentSession } = vi.hoisted(() => ({ currentSession: vi.fn() }));
vi.mock("@/lib/session", () => ({ currentSession }));

describe("clinical review assignment", () => {
  it("shows the assignment in the editorial queue while the resource awaits approval", async () => {
    currentSession.mockResolvedValueOnce({ user: { role: "reviewer" } });
    const queue = renderToStaticMarkup(await EditorialPage());
    expect(queue).toContain("P. Davis, RRT");
    expect(queue).toContain("Credential verification");
    expect(queue).toContain("decisions for the specific versions are pending");
    const asthma = getPatientGuide("asthma");
    expect(asthma?.editorial.reviewer).toBeNull();
    expect(asthma && isIndexable(asthma)).toBe(false);
  });

  it("denies the assignment queue to a learner", async () => {
    currentSession.mockResolvedValueOnce({ user: { role: "learner" } });
    await expect(EditorialPage()).rejects.toThrow(
      "NEXT_HTTP_ERROR_FALLBACK;404",
    );
  });
});
