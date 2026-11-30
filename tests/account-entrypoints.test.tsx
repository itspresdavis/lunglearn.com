import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { currentSession } from "@/lib/session";
import { accountsAvailable } from "@/server/runtime-store";
import SignInPage from "@/app/sign-in/page";
import SignUpPage from "@/app/sign-up/page";
import AccountPage from "@/app/account/page";
import LearnPage from "@/app/learn/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));
vi.mock("@/lib/session", () => ({ currentSession: vi.fn() }));
vi.mock("@/server/runtime-store", () => ({
  accountsAvailable: vi.fn(() => false),
  getStore: () => ({
    progressFor: async () => [],
    flashcardsFor: async () => [],
    latestMiss: async () => null,
  }),
}));

describe("honest account entrypoints", () => {
  beforeEach(() => {
    vi.mocked(accountsAvailable).mockReturnValue(false);
    vi.mocked(currentSession).mockResolvedValue(null);
  });
  it("provides free learning routes instead of a loop between unavailable account forms", async () => {
    vi.mocked(accountsAvailable).mockReturnValue(false);
    const pages = [
      await SignInPage({ searchParams: Promise.resolve({}) }),
      SignUpPage(),
      await AccountPage(),
    ];
    for (const page of pages) {
      const html = renderToStaticMarkup(page);
      expect(html).toContain('href="/academy"');
      expect(html).toContain('href="/atlas"');
      expect(html).not.toContain('href="/sign-in"');
      expect(html).not.toContain('href="/sign-up"');
      expect(html).not.toContain('type="password"');
    }
  });
  it("retains account navigation when the service is configured", async () => {
    vi.mocked(accountsAvailable).mockReturnValue(true);
    expect(
      renderToStaticMarkup(
        await SignInPage({ searchParams: Promise.resolve({}) }),
      ),
    ).toContain('href="/sign-up"');
    const html = renderToStaticMarkup(SignUpPage());
    expect(html).toContain('href="/sign-in"');
    expect(html).toContain("Essential education stays free");
    vi.mocked(accountsAvailable).mockReturnValue(false);
  });
  it("lets guests start learning without a save operation", async () => {
    vi.mocked(currentSession).mockResolvedValue(null);
    const html = renderToStaticMarkup(await LearnPage());
    for (const href of ["/academy", "/board-prep", "/atlas", "/calculators"])
      expect(html).toContain(`href="${href}"`);
    expect(html).not.toContain('href="/sign-in"');
    expect(html).toContain("Account syncing is not available");
  });
  it.each([
    ["professional_premium", "Professional Plus"],
    ["individual_premium", "Student Plus"],
    ["institutional", "Institutional"],
    ["free", "Free"],
  ] as const)(
    "labels %s accurately in the learning workspace",
    async (entitlement, label) => {
      vi.mocked(currentSession).mockResolvedValue({
        user: { id: "fixture", email: "learner@example.invalid" },
        entitlement,
      } as NonNullable<Awaited<ReturnType<typeof currentSession>>>);
      const html = renderToStaticMarkup(await LearnPage());
      expect(html).toContain(`learner@example.invalid · ${label}`);
      expect(html).toContain("No missed topic in your saved history");
    },
  );
});
