import { describe, expect, it } from "vitest";
import {
  monthlyRecurringRevenueCents,
  scenarioMonth,
} from "@/lib/finance";

describe("multi-audience business planning", () => {
  it("annualizes a real professional subscription but excludes test money", () => {
    expect(
      monthlyRecurringRevenueCents([
        {
          plan: "professional_plus",
          billingInterval: "year",
          status: "active",
          priceCents: 2000,
        },
      ]),
    ).toBeCloseTo(2000 / 12);
    expect(
      monthlyRecurringRevenueCents([
        {
          plan: "professional_plus",
          billingInterval: "year",
          status: "active",
          billingMode: "test",
          priceCents: 2000,
        },
      ]),
    ).toBe(0);
  });

  it("separates subscriptions, hypothetical ads, fees, profit, and take-home", () => {
    const result = scenarioMonth({
      studentSubscribers: 800,
      professionalSubscribers: 1200,
      monthlyChurn: 0,
      processingRate: 0.029,
      billingRate: 0.007,
      fixedExpenseCents: 30000,
      adPageviews: 40000,
      adPageRpmCents: 500,
      taxReserveRate: 0.35,
    });
    expect(result.revenueCents).toBe(520000);
    expect(result.advertisingRevenueCents).toBe(20000);
    expect(result.processingCents).toBe(23000);
    expect(result.profitCents).toBe(467000);
    expect(result.takeHomeCents).toBe(303550);
    expect(result.label).toBe("projection");
  });

  it("does not treat tax reserves as a refund or turn a loss into take-home", () => {
    const result = scenarioMonth({
      studentSubscribers: 0,
      professionalSubscribers: 0,
      monthlyChurn: 0,
      processingRate: 0.029,
      fixedExpenseCents: 30000,
      taxReserveRate: 0.35,
    });
    expect(result.profitCents).toBe(-30000);
    expect(result.takeHomeCents).toBe(0);
  });
});
