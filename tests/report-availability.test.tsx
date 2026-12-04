import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ReportPage, { metadata } from "@/app/report/page";
import { accountsAvailable } from "@/server/runtime-store";

const store = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("Rendering report availability must not open the database");
  }),
);
vi.mock("@/server/runtime-store", () => ({
  accountsAvailable: vi.fn(),
  getStore: store,
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(accountsAvailable).mockReturnValue(false);
});

describe("correction report availability", () => {
  it("offers the public issue tracker while the on-site form is disabled", async () => {
    const html = renderToStaticMarkup(
      await ReportPage({
        searchParams: Promise.resolve({
          href: "/patients/asthma?private=search#symptoms",
        }),
      }),
    );
    expect(html).toContain("The Lung Learn reporting form is offline");
    expect(html).toContain("public issue tracker with a GitHub account");
    expect(html).toContain(
      'href="https://github.com/itspresdavis/lunglearn.com/issues/new"',
    );
    expect(html).toMatch(/referrerpolicy="no-referrer"/i);
    expect(html).not.toContain("private=search");
    expect(html).not.toContain("#symptoms");
    expect(html).toContain('href="/patients/asthma"');
    expect(html).not.toContain("<form");
    expect(html).not.toContain("<textarea");
    expect(html).not.toContain("Send report");
    expect(html).not.toContain('href="/sign-in');
    expect(store).not.toHaveBeenCalled();
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
  it("preserves anonymous reporting when the backing service is configured", async () => {
    vi.mocked(accountsAvailable).mockReturnValue(true);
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
    vi.mocked(accountsAvailable).mockReturnValue(true);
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
    vi.mocked(accountsAvailable).mockReturnValue(true);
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
    vi.mocked(accountsAvailable).mockReturnValue(true);
    const html = renderToStaticMarkup(
      await ReportPage({ searchParams: Promise.resolve({ href }) }),
    );
    expect(html).toContain('value="/"');
    expect(html).not.toContain('value="//external.test"');
    expect(store).not.toHaveBeenCalled();
  });
});
