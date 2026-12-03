import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import EducatorsPage, { generateMetadata } from "@/app/educators/page";
import TeachingResourcesPage from "@/app/educators/resources/page";
import { courses, lessons } from "@/content/curriculum";
import { isPubliclyReadable } from "@/lib/editorial";
import { accountsAvailable } from "@/server/runtime-store";
import { currentSession } from "@/lib/session";
import { InquiryForm } from "@/components/account/inquiry-form";

vi.mock("@/server/runtime-store", () => ({ accountsAvailable: vi.fn() }));
vi.mock("@/lib/session", () => ({ currentSession: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(accountsAvailable).mockReturnValue(false);
  vi.mocked(currentSession).mockResolvedValue(null);
});

function expectPublicTeaching(html: string) {
  for (const href of ["/educators/resources", "/academy", "/practice"])
    expect(html).toContain(`href="${href}"`);
  expect(html).toContain("No account or paid membership is needed");
  expect(html).toContain("awaiting qualified review");
}

describe("honest free educator entrypoints", () => {
  it("keeps public teaching open without offering forms that cannot save", async () => {
    const html = renderToStaticMarkup(await EducatorsPage());
    expectPublicTeaching(html);
    expect(html).toContain("account service is not enabled");
    expect(html).not.toContain("<form");
    expect(html).not.toContain('href="/sign-in');
    expect(html).not.toContain('href="/sign-up');
    expect(currentSession).not.toHaveBeenCalled();
    expect((await generateMetadata()).alternates?.canonical).toBe("/educators");
    expect((await generateMetadata()).robots).toBeUndefined();
    expect(currentSession).not.toHaveBeenCalled();
  });
  it("keeps the authenticated classroom workspace out of search results", async () => {
    vi.mocked(accountsAvailable).mockReturnValue(true);
    vi.mocked(currentSession).mockResolvedValue({
      user: { id: "educator-fixture" },
    } as NonNullable<Awaited<ReturnType<typeof currentSession>>>);
    expect((await generateMetadata()).robots).toEqual({
      index: false,
      follow: false,
    });
  });
  it("offers a returning sign-in path when the account service is available", async () => {
    vi.mocked(accountsAvailable).mockReturnValue(true);
    const html = renderToStaticMarkup(await EducatorsPage());
    expectPublicTeaching(html);
    expect(html).toContain('href="/sign-in?next=/educators"');
    expect(html).toContain("No paid membership is required");
    expect(html).not.toContain("<form");
    expect(currentSession).toHaveBeenCalledOnce();
  });
  it.each([
    "free",
    "individual_premium",
    "professional_premium",
    "institutional",
  ] as const)(
    "preserves authenticated classroom and inquiry controls for %s accounts",
    async (entitlement) => {
      vi.mocked(accountsAvailable).mockReturnValue(true);
      vi.mocked(currentSession).mockResolvedValue({
        user: { id: "educator-fixture", email: "teacher@example.invalid" },
        entitlement,
      } as NonNullable<Awaited<ReturnType<typeof currentSession>>>);
      const html = renderToStaticMarkup(await EducatorsPage());
      expectPublicTeaching(html);
      expect((html.match(/<form\b/g) ?? []).length).toBe(4);
      expect(html).toContain("New classroom");
      expect(html).toContain("Join with a code");
      expect(html).toContain("Assignment title");
      expect(html).toContain("Program inquiry");
      expect(html).toContain('name="seats"');
      expect(html).not.toContain("Institutional licensing");
      expect(html).not.toContain("Pricing is arranged");
      expect(html).not.toContain('href="/account/billing"');
    },
  );
  it("describes a stored program inquiry without promising a paid service or email delivery", () => {
    const html = renderToStaticMarkup(<InquiryForm />);
    expect(html).toContain("All available learning resources are free");
    expect(html).toContain("does not send an email");
    expect(html).toContain("Save inquiry");
    expect(html).not.toContain("Send inquiry");
    expect(html).not.toContain('href="/sign-in');
  });

  it("groups public teaching outlines by course and includes printable learning objectives", () => {
    const html = renderToStaticMarkup(<TeachingResourcesPage />);
    expect(html).toContain('aria-label="Jump to a course"');
    expect(html).toContain("Print teaching outlines");
    expect(html).toContain("awaiting qualified review");
    const publicLessons = lessons.filter(({ editorial }) =>
      isPubliclyReadable(editorial.status),
    );
    for (const course of courses.filter(({ slug }) =>
      publicLessons.some((lesson) => lesson.course === slug),
    )) {
      expect(html).toContain(`href="#${course.slug}"`);
      expect(html).toContain(`aria-labelledby="${course.slug}"`);
    }
    for (const lesson of publicLessons) {
      expect(html).toContain(`href="/academy/${lesson.course}/${lesson.slug}"`);
    }
    expect(currentSession).not.toHaveBeenCalled();
  });

  it("omits withdrawn objectives and links from the printable outlines", () => {
    const lesson = lessons.find(({ editorial }) =>
      isPubliclyReadable(editorial.status),
    )!;
    const saved = lesson.editorial;
    try {
      lesson.editorial = { ...saved, status: "archived" };
      const html = renderToStaticMarkup(<TeachingResourcesPage />);
      expect(html).not.toContain(
        `href="/academy/${lesson.course}/${lesson.slug}"`,
      );
      expect(html).not.toContain(lesson.objectives[0]);
    } finally {
      lesson.editorial = saved;
    }
  });
});
