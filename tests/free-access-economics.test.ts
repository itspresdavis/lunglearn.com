import { describe, expect, it } from "vitest";
import { freeAccessScenario } from "@/lib/finance";

const base = {
  monthlyPageviews: 1_000_000,
  eligiblePercent: 60,
  eligiblePageRpmCents: 500,
  sponsorshipCents: 0,
  monthlyExpenseCents: 50_000,
};

describe("free-access business scenarios", () => {
  it("distinguishes eligible-page RPM from effective sitewide RPM", () => {
    expect(freeAccessScenario(base)).toEqual({
      eligiblePageviews: 600_000,
      advertisingCents: 300_000,
      sitewideRpmCents: 300,
      operatingProfitCents: 250_000,
    });
  });

  it.each([
    [100_000, 0],
    [250_000, 75_000],
    [500_000, 200_000],
    [600_000, 250_000],
    [1_000_000, 450_000],
    [1_100_000, 500_000],
  ])("models %i pageviews with 100%% eligibility", (views, profit) => {
    expect(
      freeAccessScenario({
        ...base,
        monthlyPageviews: views,
        eligiblePercent: 100,
      })?.operatingProfitCents,
    ).toBe(profit);
  });

  it("allows a loss and avoids presenting a sitewide RPM with no pageviews", () => {
    expect(freeAccessScenario({ ...base, monthlyPageviews: 0 })).toEqual({
      eligiblePageviews: 0,
      advertisingCents: 0,
      sitewideRpmCents: null,
      operatingProfitCents: -50_000,
    });
  });

  it("rejects missing, non-finite and out-of-range assumptions", () => {
    expect(freeAccessScenario({ ...base, eligiblePercent: 101 })).toBeNull();
    expect(freeAccessScenario({ ...base, monthlyPageviews: NaN })).toBeNull();
    expect(
      freeAccessScenario({ ...base, eligiblePageRpmCents: Infinity }),
    ).toBeNull();
    expect(freeAccessScenario({ ...base, monthlyExpenseCents: -1 })).toBeNull();
  });
});
