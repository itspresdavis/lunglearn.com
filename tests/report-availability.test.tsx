import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ReportPage, { metadata } from "@/app/report/page";
import { correctionsAvailable } from "@/server/correction-configuration";
import { correctionHref } from "@/lib/corrections";

const store = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("Rendering report availability must not open the database");
  }),
);
vi.mock("@/server/correction-configuration", () => ({
  correctionsAvailable: vi.fn(),
}));
vi.mock("@/server/runtime-store", () => ({
  getStore: store,
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(correctionsAvailable).mockReturnValue(false);
});

describe("correction report availability", () => {
  it("does not offer a submission that the disabled deployment cannot accept", async () => {
    const html = renderToStaticMarkup(
      await ReportPage({
        searchParams: Promise.resolve({ href: "/patients/asthma" }),
      }),
    );
    expect(html).toContain("Online reporting is not available yet");
    expect(html).toContain("cannot submit a report");
    expect(html).toContain('href="/patients/asthma"');
    expect(html).toContain("Resource version");
    expect(html).toContain("Copy page details");
    expect(html).not.toContain("<form");
    expect(html).not.toContain("<textarea");
    expect(html).not.toContain("Send report");
    expect(html).not.toContain('href="/sign-in');
    expect(store).not.toHaveBeenCalled();
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
  it("preserves a correction pathname while discarding private routes and state", () => {
    expect(correctionHref("/atlas?example=private#hemodynamics")).toBe(
      "/report?href=%2Fatlas",
    );
    expect(correctionHref("/account/profile?example=private")).toBe("/report");
    expect(correctionHref("/report?href=/atlas")).toBe("/report");
  });
  it("preserves anonymous reporting when the backing service is configured", async () => {
    vi.mocked(correctionsAvailable).mockReturnValue(true);
    const html = renderToStaticMarkup(
      await ReportPage({
        searchParams: Promise.resolve({
          href: "/atlas?mode=guided&tour=heart-chambers#hemodynamics",
        }),
      }),
    );
    expect(html).toContain("You do not need to sign in");
    expect(html).toContain("<form");
    expect(html).toContain("Send report");
    expect(html).toContain('value="/atlas"');
    expect(html).not.toContain("heart-chambers");
    expect(html).not.toContain('href="/sign-in');
    expect(store).not.toHaveBeenCalled();
  });
  it("does not include query or fragment data that may contain personal details", async () => {
    vi.mocked(correctionsAvailable).mockReturnValue(true);
    const html = renderToStaticMarkup(
      await ReportPage({
        searchParams: Promise.resolve({ href: "/search?q=private#detail" }),
      }),
    );
    expect(html).toContain('value="/search"');
    expect(html).not.toContain("private#detail");
    expect(html).toContain("do not include a patient");
  });
  it("falls back safely when a page path exceeds the report limit", async () => {
    vi.mocked(correctionsAvailable).mockReturnValue(true);
    const html = renderToStaticMarkup(
      await ReportPage({
        searchParams: Promise.resolve({ href: `/${"a".repeat(300)}` }),
      }),
    );
    expect(html).toContain('value="/"');
  });
  it.each([
    undefined,
    ["/patients/asthma", "/atlas"],
    "//external.test",
    "https://external.test",
    "/\\external.test",
    "/atlas\n",
  ])("safely handles repeated or unsafe page query %s", async (href) => {
    vi.mocked(correctionsAvailable).mockReturnValue(true);
    const html = renderToStaticMarkup(
      await ReportPage({ searchParams: Promise.resolve({ href }) }),
    );
    expect(html).toContain('value="/"');
    expect(html).not.toContain('value="//external.test"');
    expect(store).not.toHaveBeenCalled();
  });
});
