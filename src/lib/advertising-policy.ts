import { isIndexable } from "@/lib/editorial";
import { publicationRecords } from "@/lib/publication-records";

/**
 * No ad network is integrated. Changing this flag alone must not be treated as
 * authorization to run ads: delivery, privacy review, a consent provider,
 * publisher verification, and client-navigation isolation are still required.
 */
export const AD_DELIVERY_ENABLED = false;

/**
 * An editor must explicitly approve each page for ads after reviewing its
 * content and privacy implications. No pages are approved at launch.
 */
const AD_APPROVED_PATHS: ReadonlySet<string> = new Set();

export type AdvertisingConsent =
  "unknown" | "denied" | "revoked" | "contextual-permitted";

export type AdvertisingBlocker =
  | "delivery-disabled"
  | "not-a-candidate"
  | "not-approved-for-ads"
  | "consent-unavailable"
  | "owner-approval-required"
  | "provider-not-ready"
  | "delivery-environment"
  | "fresh-document-required"
  | "print";

export type AdvertisingDecision = {
  eligible: boolean;
  blockers: AdvertisingBlocker[];
};

type AdvertisingView = {
  pathname: string;
  consent: AdvertisingConsent;
  print: boolean;
};

export type AdvertisingMockConfig = {
  enabled: boolean;
  approvedPaths: ReadonlySet<string>;
  ownerAuthorized: boolean;
  providerConfigured: boolean;
  siteApproved: boolean;
  environment: "production" | "preview" | "development" | "test";
  automation: boolean;
  navigation: "document" | "client" | "restored";
};

/**
 * This is deliberately a narrow inventory check, not a policy-compliance or
 * consent determination. Only canonical, published career articles are even
 * candidates. Clinical pages and all unknown paths fail closed.
 *
 * The caller must pass a pathname without a query or fragment; those may
 * contain sensitive information and must not be sent to an ad provider.
 */
export function isAdvertisingPageCandidate(pathname: string): boolean {
  if (
    !/^\/explore\/(?:specialties\/)?[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pathname)
  ) {
    return false;
  }

  const record = publicationRecords().find((item) => item.href === pathname);
  return Boolean(
    record &&
    record.item.editorial.contentClass === "career_fact" &&
    isIndexable(record.item),
  );
}

/**
 * A future integration must evaluate each navigation and use full-document
 * transitions or another proven isolation design, with network tests, before
 * entering an excluded route. Removing an ad frame alone cannot guarantee that
 * previously loaded third-party code stops running. No current component
 * invokes this function or loads an advertising network.
 *
 * "contextual-permitted" represents a future verified consent decision; it is
 * not a consent banner or a claim that contextual ads need no consent.
 */
export function advertisingEligibility(
  input: AdvertisingView,
): AdvertisingDecision {
  return evaluate(input, {
    enabled: AD_DELIVERY_ENABLED,
    approvedPaths: AD_APPROVED_PATHS,
    ownerAuthorized: false,
    providerConfigured: false,
    siteApproved: false,
    environment: "production",
    automation: false,
    navigation: "document",
  });
}

/** Simulates a single reading-break placement without DOM, IDs or network I/O. */
export function mockAdvertisingPlacement(
  input: AdvertisingView,
  fixture: AdvertisingMockConfig,
) {
  const decision = evaluate(input, fixture);
  return { ...decision, placement: decision.eligible ? "reading-break" : null };
}

function evaluate(
  input: AdvertisingView,
  config: AdvertisingMockConfig,
): AdvertisingDecision {
  const blockers: AdvertisingBlocker[] = [];
  if (!config.enabled) blockers.push("delivery-disabled");
  if (!config.ownerAuthorized) blockers.push("owner-approval-required");
  if (!config.providerConfigured || !config.siteApproved)
    blockers.push("provider-not-ready");
  if (config.environment !== "production" || config.automation)
    blockers.push("delivery-environment");
  if (config.navigation !== "document")
    blockers.push("fresh-document-required");
  if (input.print) blockers.push("print");
  if (!isAdvertisingPageCandidate(input.pathname)) {
    blockers.push("not-a-candidate");
  }
  if (!config.approvedPaths.has(input.pathname)) {
    blockers.push("not-approved-for-ads");
  }
  if (input.consent !== "contextual-permitted") {
    blockers.push("consent-unavailable");
  }
  return { eligible: blockers.length === 0, blockers };
}
