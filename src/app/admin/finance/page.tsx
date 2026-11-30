import { notFound } from "next/navigation";
import { ExpenseForm } from "@/components/admin-forms";
import { ScenarioTool } from "@/components/scenario-tool";
import {
  MONTHLY_PROFIT_TARGET_CENTS,
  operatingProfitCents,
} from "@/lib/finance";
import { currentSession } from "@/lib/session";
import { getFinanceSummary, getStore } from "@/server/runtime-store";

export default async function FinancePage() {
  const session = await currentSession();
  if (!session || session.user.role !== "admin") notFound();
  const [summary, expenses] = await Promise.all([
    getFinanceSummary(),
    getStore().expenses(),
  ]);
  const {
    recurringCents: mrr,
    actualExpenseCents: actualExpense,
    estimatedFeeCents: feeProjection,
    activeStudents,
    activeProfessionals,
    activeStandard,
  } = summary;
  const profit = operatingProfitCents({
    collectedCents: 0,
    refundedCents: 0,
    processingFeesCents: 0,
    expenseCents: actualExpense,
  });
  return (
    <div>
      <h1>Finance</h1>
      <p>
        Monthly equivalent recurring revenue from active non-test subscriptions:
        ${(mrr / 100).toFixed(2)}. Annualized, that is $
        {((mrr * 12) / 100).toFixed(2)}. Recurring revenue is not cash collected
        and it is not profit.
      </p>
      <p>
        Active Student Plus and legacy student subscriptions: {activeStudents}.
        Active Professional Plus subscriptions: {activeProfessionals}. Legacy
        standard subscriptions: {activeStandard}. Institutional revenue
        recorded: $0.
      </p>
      <p>
        Monthly equivalent card-processing estimate at 2.9% plus $0.30 per
        charge (excludes Stripe Billing and other fees): $
        {(feeProjection / 100).toFixed(2)}.
      </p>
      <p>
        Operating profit from recorded cash, refunds, and actual expenses: $
        {(profit / 100).toFixed(2)}. Collected cash in this ledger: $0. The
        target is ${(MONTHLY_PROFIT_TARGET_CENTS / 100).toLocaleString("en-US")}{" "}
        of operating profit per month. This build has not reached it.
      </p>
      <h2>Recent expenses</h2>
      <p className="muted">
        Showing up to 1,000 recent entries. Totals above include every recorded
        entry.
      </p>
      <ul>
        {expenses.map((expense) => (
          <li key={expense.id}>
            {expense.category}: ${(expense.cents / 100).toFixed(2)} ·{" "}
            {expense.actual ? "actual" : "not actual"} · {expense.note}
          </li>
        ))}
      </ul>
      <ExpenseForm />
      <ScenarioTool />
    </div>
  );
}
