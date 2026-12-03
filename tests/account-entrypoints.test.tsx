import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { currentSession } from "@/lib/session";
import { accountsAvailable } from "@/server/runtime-store";
import { getLesson } from "@/content/curriculum";
import SignInPage from "@/app/sign-in/page";
import SignUpPage from "@/app/sign-up/page";
import AccountPage from "@/app/account/page";
import LearnPage from "@/app/learn/page";
import BillingPage from "@/app/account/billing/page";

const latestMiss = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));
vi.mock("@/lib/session", () => ({ currentSession: vi.fn() }));
vi.mock("@/server/runtime-store", () => ({
  accountsAvailable: vi.fn(() => false),
  getStore: () => ({
    progressFor: async () => [],
    flashcardsFor: async () => [],
    latestMiss,
  }),
}));

describe("honest account entrypoints", () => {
  beforeEach(() => {
    vi.mocked(accountsAvailable).mockReturnValue(false);
    vi.mocked(currentSession).mockResolvedValue(null);
    latestMiss.mockResolvedValue(null);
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
    expect(html).toContain("Create a free account to save study work");
    vi.mocked(accountsAvailable).mockReturnValue(false);
  });
  it("lets guests start learning without a save operation", async () => {
    vi.mocked(currentSession).mockResolvedValue(null);
    const html = renderToStaticMarkup(await LearnPage());
    for (const href of [
      "/academy",
      "/board-prep",
      "/atlas",
      "/atlas?mode=practice&amp;view=text#atlas-model-workspace",
      "/calculators",
    ])
      expect(html).toContain(`href="${href}"`);
    expect(html).not.toContain('href="/sign-in"');
    expect(html).toContain("Account syncing is not available");
  });
  it("skips a withdrawn lesson in the next lesson and saved practice links", async () => {
    const lesson = getLesson(
      "foundations",
      "what-respiratory-therapy-studies",
    )!;
    const editorial = lesson.editorial;
    vi.mocked(currentSession).mockResolvedValue({
      user: { id: "fixture", email: "learner@example.invalid" },
      entitlement: "free",
    } as NonNullable<Awaited<ReturnType<typeof currentSession>>>);
    latestMiss.mockResolvedValue({ topic: "Credential" });

    try {
      lesson.editorial = { ...editorial, status: "archived" };
      const html = renderToStaticMarkup(await LearnPage());
      expect(html).not.toContain(
        'href="/academy/foundations/what-respiratory-therapy-studies"',
      );
      expect(html).toContain(
        'href="/academy/foundations/cardiopulmonary-terminology"',
      );
      expect(html).toContain("Explore a practice set");
    } finally {
      lesson.editorial = editorial;
    }
  });
  it.each([
    ["professional_premium", "Free access"],
    ["individual_premium", "Free access"],
    ["institutional", "Free access"],
    ["free", "Free access"],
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
  it("does not label a new free account as a paid subscriber, while preserving real history", async () => {
    const placeholder = {
      id: "fixture-sub",
      userId: "fixture",
      plan: "student_plus",
      billingInterval: "year",
      status: "canceled",
      priceCents: 0,
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      periodEndsAt: null,
      standardPriceConsentAt: null,
      verificationStatus: "none",
    };
    const session = {
      user: { id: "fixture", email: "learner@example.invalid" },
      entitlement: "free",
      subscription: placeholder,
    };
    vi.mocked(currentSession).mockResolvedValue(
      session as NonNullable<Awaited<ReturnType<typeof currentSession>>>,
    );
    const empty = renderToStaticMarkup(await BillingPage());
    expect(empty).toContain("No previous billing record.");
    expect(empty).not.toContain("Student Plus");
    expect(empty).not.toContain("Recorded price");
    vi.mocked(currentSession).mockResolvedValue({
      ...session,
      subscription: {
        ...placeholder,
        stripeCustomerId: "cus_previous",
        billingMode: "test",
      },
    } as NonNullable<Awaited<ReturnType<typeof currentSession>>>);
    const historical = renderToStaticMarkup(await BillingPage());
    expect(historical).toContain("Student Plus");
    expect(historical).toContain("Recorded price");
    expect(historical).toContain("Manage previous test billing record");
    expect(placeholder).toMatchObject({
      priceCents: 0,
      status: "canceled",
      stripeCustomerId: null,
    });
  });
});
