"use client";

import { useState } from "react";
import { freeAccessScenario } from "@/lib/finance";

const dollars = (cents: number) =>
  (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });

const milestones = [100_000, 250_000, 500_000, 600_000, 1_000_000, 1_100_000];

export function ScenarioTool() {
  const [pageviews, setPageviews] = useState("1000000");
  const [eligiblePercent, setEligiblePercent] = useState("60");
  const [rpm, setRpm] = useState("5");
  const [sponsor, setSponsor] = useState("0");
  const [expenses, setExpenses] = useState("500");
  const number = (value: string) => (value.trim() === "" ? NaN : Number(value));
  const assumptions = {
    monthlyPageviews: number(pageviews),
    eligiblePercent: number(eligiblePercent),
    eligiblePageRpmCents: Math.round(number(rpm) * 100),
    sponsorshipCents: Math.round(number(sponsor) * 100),
    monthlyExpenseCents: Math.round(number(expenses) * 100),
  };
  const rawInputs = [pageviews, eligiblePercent, rpm, sponsor, expenses].map(
    number,
  );
  const result = rawInputs.some((value) => !Number.isFinite(value) || value < 0)
    ? null
    : freeAccessScenario(assumptions);

  return (
    <section className="card" aria-labelledby="scenario-heading">
      <h2 id="scenario-heading">Free-access revenue planner</h2>
      <p>
        Explore hypothetical monthly scenarios. These numbers are assumptions,
        not measured traffic, advertising earnings, or a forecast of results.
        Education remains free; this planner does not enable advertising.
      </p>
      <label className="field">
        Total monthly pageviews
        <input
          min="0"
          max="100000000"
          step="1"
          type="number"
          value={pageviews}
          onChange={(event) => setPageviews(event.target.value)}
        />
      </label>
      <label className="field">
        Pageviews eligible for advertising (%)
        <input
          min="0"
          max="100"
          step="1"
          type="number"
          value={eligiblePercent}
          onChange={(event) => setEligiblePercent(event.target.value)}
        />
      </label>
      <label className="field">
        Advertising RPM per 1,000 eligible pageviews ($)
        <input
          min="0"
          max="1000000"
          step="0.01"
          type="number"
          value={rpm}
          onChange={(event) => setRpm(event.target.value)}
        />
      </label>
      <label className="field">
        Other monthly sponsorship revenue ($)
        <input
          min="0"
          max="1000000"
          step="0.01"
          type="number"
          value={sponsor}
          onChange={(event) => setSponsor(event.target.value)}
        />
      </label>
      <label className="field">
        Total monthly expenses ($)
        <input
          min="0"
          max="1000000"
          step="0.01"
          type="number"
          value={expenses}
          onChange={(event) => setExpenses(event.target.value)}
        />
      </label>
      {result ? (
        <div>
          <p>
            Eligible pageviews:{" "}
            {result.eligiblePageviews.toLocaleString("en-US", {
              maximumFractionDigits: 0,
            })}
            . Estimated advertising revenue: {dollars(result.advertisingCents)}.
            Effective sitewide advertising RPM:{" "}
            {result.sitewideRpmCents === null
              ? "not available without pageviews"
              : dollars(result.sitewideRpmCents)}
            .
          </p>
          <p>
            <strong>
              Estimated monthly operating profit before tax:{" "}
              {dollars(result.operatingProfitCents)}
            </strong>
            . The operating-profit goals are $2,500 minimum and $5,000 target
            per month.
          </p>
          <p>
            Using the same eligibility, RPM, sponsorship and expense
            assumptions:
          </p>
          <table>
            <caption>Illustrative monthly pageview scenarios</caption>
            <thead>
              <tr>
                <th scope="col">Pageviews</th>
                <th scope="col">Advertising revenue</th>
                <th scope="col">Operating profit before tax</th>
              </tr>
            </thead>
            <tbody>
              {milestones.map((count) => {
                const row = freeAccessScenario({
                  ...assumptions,
                  monthlyPageviews: count,
                });
                if (!row) return null;
                return (
                  <tr key={count}>
                    <th scope="row">{count.toLocaleString("en-US")}</th>
                    <td>{dollars(row.advertisingCents)}</td>
                    <td>{dollars(row.operatingProfitCents)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p>
            Operating profit excludes taxes and owner compensation. Include
            clinical review, infrastructure and other operating costs in
            expenses; actual rates and eligible inventory can vary.
          </p>
        </div>
      ) : (
        <p role="alert">
          Enter non-negative numbers within the displayed limits, and an
          eligibility percentage from 0 to 100.
        </p>
      )}
    </section>
  );
}
