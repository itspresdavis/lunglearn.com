"use client";

import { useState } from "react";
import { MONTHLY_PROFIT_TARGET_CENTS, scenarioMonth } from "@/lib/finance";

export function ScenarioTool() {
  const [students, setStudents] = useState(200);
  const [churn, setChurn] = useState(0.04);
  const [expense, setExpense] = useState(80000);
  const result = scenarioMonth({
    studentSubscribers: students,
    monthlyChurn: churn,
    processingRate: 0.029,
    fixedExpenseCents: expense,
  });
  return (
    <form className="card">
      <h2>Annual Student Plus projection</h2>
      <p>
        Monthly equivalents, not cash collected. Excludes taxes, Stripe Billing
        charges, international fees, and refunds.
      </p>
      <label className="field">
        Student Plus members ($45/year)
        <input
          min="0"
          type="number"
          value={students}
          onChange={(event) => setStudents(Number(event.target.value))}
        />
      </label>
      <label className="field">
        Monthly equivalent churn assumption (0–1)
        <input
          min="0"
          type="number"
          max="1"
          step="0.01"
          value={churn}
          onChange={(event) => setChurn(Number(event.target.value))}
        />
      </label>
      <label className="field">
        Fixed expense, cents
        <input
          min="0"
          type="number"
          value={expense}
          onChange={(event) => setExpense(Number(event.target.value))}
        />
      </label>
      <p>
        Projected revenue ${(result.revenueCents / 100).toFixed(2)}. Projected
        card fees ${(result.processingCents / 100).toFixed(2)}. Projected profit
        ${(result.profitCents / 100).toFixed(2)}. Label: {result.label}.
      </p>
      <p>
        Monthly operating-profit target $
        {(MONTHLY_PROFIT_TARGET_CENTS / 100).toLocaleString("en-US")}. A
        projection does not count toward that target.
      </p>
    </form>
  );
}
