import { describe, expect, it } from "vitest";
import {
  AD_DELIVERY_ENABLED,
  advertisingEligibility,
  isAdvertisingPageCandidate,
  mockAdvertisingPlacement,
  type AdvertisingMockConfig,
} from "@/lib/advertising-policy";
import { publicationRecords } from "@/lib/publication-records";
import { isIndexable } from "@/lib/editorial";

describe("advertising safety policy", () => {
  it("keeps delivery disabled even on an otherwise eligible page", () => {
    expect(AD_DELIVERY_ENABLED).toBe(false);
    const decision = advertisingEligibility({
      pathname: "/explore/how-to-become-a-respiratory-therapist",
      consent: "contextual-permitted",
      print: false,
    });
    expect(decision.eligible).toBe(false);
    expect(decision.blockers).toContain("delivery-disabled");
    expect(decision.blockers).toContain("not-approved-for-ads");
  });

  it("excludes an article immediately when its publication status changes", () => {
    const record = publicationRecords().find(
      (item) => item.href === "/explore/how-to-become-a-respiratory-therapist",
    );
    expect(record).toBeDefined();
    if (!record) throw new Error("Expected a career article in the inventory");
    const original = record.item.editorial.status;
    try {
      record.item.editorial.status = "archived";
      expect(isAdvertisingPageCandidate(record.href)).toBe(false);
    } finally {
      record.item.editorial.status = original;
    }
  });

  it("only considers career articles in the real published inventory", () => {
    const records = publicationRecords();
    const expected = records.filter(
      (record) =>
        /^\/explore\/(?:specialties\/)?[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
          record.href,
        ) &&
        record.item.editorial.contentClass === "career_fact" &&
        isIndexable(record.item),
    );
    expect(expected.length).toBeGreaterThan(0);
    for (const record of expected) {
      expect(isAdvertisingPageCandidate(record.href)).toBe(true);
    }
  });

  it.each([
    "/patients/asthma",
    "/pharmacology/albuterol",
    "/calculators/predicted-body-weight",
    "/practice/abg",
    "/simulations/high-pressure-alarm",
    "/board-prep/forms/respiratory-fundamentals",
    "/atlas?mode=practice",
    "/account",
    "/admin/editorial",
    "/search?q=asthma",
    "/report",
    "/explore/not-a-real-article",
    "/explore/how-to-become-a-respiratory-therapist?patient=example",
    "/explore/how-to-become-a-respiratory-therapist#print",
    "/explore/../patients/asthma",
    "https://lunglearn.com/explore/how-to-become-a-respiratory-therapist",
  ])("excludes sensitive, unknown, or noncanonical location %s", (pathname) => {
    expect(isAdvertisingPageCandidate(pathname)).toBe(false);
    expect(
      advertisingEligibility({ pathname, consent: "unknown", print: false })
        .eligible,
    ).toBe(false);
  });

  it("never enables delivery for print or missing consent", () => {
    const pathname = "/explore/how-to-become-a-respiratory-therapist";
    const denied = advertisingEligibility({
      pathname,
      consent: "denied",
      print: false,
    });
    expect(denied.eligible).toBe(false);
    expect(denied.blockers).toContain("consent-unavailable");
    const printed = advertisingEligibility({
      pathname,
      consent: "contextual-permitted",
      print: true,
    });
    expect(printed.eligible).toBe(false);
    expect(printed.blockers).toContain("print");
  });
});

describe("network-free advertising placement fixture", () => {
  const pathname = "/explore/how-to-become-a-respiratory-therapist";
  const view = {
    pathname,
    consent: "contextual-permitted",
    print: false,
  } as const;
  const fixture: AdvertisingMockConfig = {
    enabled: true,
    approvedPaths: new Set([pathname]),
    ownerAuthorized: true,
    providerConfigured: true,
    siteApproved: true,
    environment: "production",
    automation: false,
    navigation: "document",
  };

  it("returns one mock placement without enabling real delivery", () => {
    expect(mockAdvertisingPlacement(view, fixture)).toEqual({
      eligible: true,
      blockers: [],
      placement: "reading-break",
    });
    expect(advertisingEligibility(view).eligible).toBe(false);
  });

  it("fails closed for every missing delivery prerequisite", () => {
    const blocked: [Partial<AdvertisingMockConfig>, string][] = [
      [{ enabled: false }, "delivery-disabled"],
      [{ ownerAuthorized: false }, "owner-approval-required"],
      [{ providerConfigured: false }, "provider-not-ready"],
      [{ siteApproved: false }, "provider-not-ready"],
      [{ approvedPaths: new Set() }, "not-approved-for-ads"],
      [{ environment: "preview" }, "delivery-environment"],
      [{ environment: "development" }, "delivery-environment"],
      [{ environment: "test" }, "delivery-environment"],
      [{ automation: true }, "delivery-environment"],
      [{ navigation: "client" }, "fresh-document-required"],
      [{ navigation: "restored" }, "fresh-document-required"],
    ];
    for (const [changes, reason] of blocked) {
      const result = mockAdvertisingPlacement(view, { ...fixture, ...changes });
      expect(result.placement).toBeNull();
      expect(result.blockers).toContain(reason);
    }
  });

  it("ignores an otherwise approved sensitive route or a view without fresh consent", () => {
    const sensitive = "/patients/asthma";
    expect(
      mockAdvertisingPlacement(
        { ...view, pathname: sensitive },
        {
          ...fixture,
          approvedPaths: new Set([sensitive]),
        },
      ).blockers,
    ).toContain("not-a-candidate");
    expect(
      mockAdvertisingPlacement({ ...view, print: true }, fixture).placement,
    ).toBeNull();
    for (const consent of ["unknown", "denied", "revoked"] as const)
      expect(
        mockAdvertisingPlacement({ ...view, consent }, fixture).placement,
      ).toBeNull();
  });
});
