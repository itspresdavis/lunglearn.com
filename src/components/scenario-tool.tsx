"use client";

import { useState } from "react";
import { MONTHLY_TAKE_HOME_TARGET_CENTS, scenarioMonth } from "@/lib/finance";

const dollars = (cents: number) =>
  (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export function ScenarioTool() {
  const [students, setStudents] = useState(800);
  const [professionals, setProfessionals] = useState(1200);
  const [pageviews, setPageviews] = useState(40000);
  const [rpm, setRpm] = useState(5);
  const [sponsor, setSponsor] = useState(0);
  const [churn, setChurn] = useState(0);
  const [expenses, setExpenses] = useState(300);
  const [tax, setTax] = useState(0.35);
  const result = scenarioMonth({
    studentSubscribers: students,
    professionalSubscribers: professionals,
    monthlyChurn: churn,
    processingRate: 0.029,
    billingRate: 0.007,
    fixedExpenseCents: expenses * 100,
    adPageviews: pageviews,
    adPageRpmCents: rpm * 100,
    sponsorRevenueCents: sponsor * 100,
    taxReserveRate: tax,
  });
  return (
    <section className="card" aria-labelledby="scenario-heading">
      <h2 id="scenario-heading">Subscription and advertising planner</h2>
      <p>
        Hypothetical next-month equivalents, not recorded sales, ad earnings,
        available cash, or guaranteed take-home income. Annual renewals do not
        arrive evenly each month.
      </p>
      <label className="field">
        Student Plus subscribers ($45/year)
        <input
          min="0"
          step="1"
          type="number"
          value={students}
          onChange={(event) => setStudents(Number(event.target.value))}
        />
      </label>
      <label className="field">
        Professional Plus subscribers ($20/year)
        <input
          min="0"
          step="1"
          type="number"
          value={professionals}
          onChange={(event) => setProfessionals(Number(event.target.value))}
        />
      </label>
      <label className="field">
        Monthly ad-supported pageviews
        <input
          min="0"
          step="1000"
          type="number"
          value={pageviews}
          onChange={(event) => setPageviews(Number(event.target.value))}
        />
      </label>
      <label className="field">
        Assumed page RPM in dollars, per 1,000 pageviews
        <input
          min="0"
          step="0.5"
          type="number"
          value={rpm}
          onChange={(event) => setRpm(Number(event.target.value))}
        />
      </label>
      <label className="field">
        Monthly sponsorship revenue in dollars
        <input
          min="0"
          step="25"
          type="number"
          value={sponsor}
          onChange={(event) => setSponsor(Number(event.target.value))}
        />
      </label>
      <label className="field">
        Monthly subscriber churn assumption (0–1)
        <input
          min="0"
          max="1"
          step="0.01"
          type="number"
          value={churn}
          onChange={(event) => setChurn(Number(event.target.value))}
        />
      </label>
      <label className="field">
        Monthly fixed business expenses in dollars
        <input
          min="0"
          step="25"
          type="number"
          value={expenses}
          onChange={(event) => setExpenses(Number(event.target.value))}
        />
      </label>
      <label className="field">
        Effective tax reserve assumption (0–1)
        <input
          min="0"
          max="1"
          step="0.01"
          type="number"
          value={tax}
          onChange={(event) => setTax(Number(event.target.value))}
        />
      </label>
      <p role="status">
        Modeled monthly revenue: {dollars(result.revenueCents)}. Ad share:{" "}
        {dollars(result.advertisingRevenueCents)}. Estimated Stripe card and
        Billing fees: {dollars(result.processingCents)}. Pre-tax operating
        profit: {dollars(result.profitCents)}.
      </p>
      <p>
        <strong>
          Estimated after-tax take-home: {dollars(result.takeHomeCents)}
        </strong>{" "}
        against the {dollars(MONTHLY_TAKE_HOME_TARGET_CENTS)} planning goal.
      </p>
      <p>
        Assumes domestic card transactions and 2.9% + 30 cents plus 0.7%
        subscription Billing fees. Real tax rates, refunds, content review,
        advertising revenue, variable infrastructure usage, and time costs may
        differ.
      </p>
    </section>
  );
}
