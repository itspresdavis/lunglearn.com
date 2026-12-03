import path from "node:path";
import { productionAccountsEnabled } from "@/lib/account-configuration";
import postgres from "postgres";
import { Store } from "@/server/store";
import { loadOperation } from "@/server/record-store";

type AsyncStore = {
  [K in keyof Store]: Store[K] extends (...args: infer A) => infer R
    ? (...args: A) => Promise<Awaited<R>>
    : never;
};

let localQueue: Promise<unknown> = Promise.resolve();

let connection: ReturnType<typeof postgres> | undefined;

function databaseConnection() {
  if (!connection) {
    const url = process.env.DATABASE_URL;
    if (!url)
      throw new Error(
        "A durable database is required for production accounts.",
      );
    const target = new URL(url);
    const localDatabase =
      !process.env.VERCEL &&
      // The driver lets the query parameter override the URL authority.
      !target.searchParams.has("host") &&
      ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
    connection = postgres(url, {
      max: 3,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false,
      // Postgres.js's "require" mode encrypts without verifying the server.
      ssl: localDatabase ? false : { rejectUnauthorized: true },
    });
  }
  return connection;
}

async function runStoredOperation(method: keyof Store, args: unknown[]) {
  if (
    !process.env.DATABASE_URL &&
    !process.env.VERCEL &&
    process.env.NODE_ENV !== "production"
  ) {
    const local = new Store(
      process.env.DATA_DIR || path.join(process.cwd(), ".data"),
    );
    const operation = localQueue.then(() =>
      Reflect.apply(local[method], local, args),
    );
    localQueue = operation.catch(() => undefined);
    return operation;
  }

  const sql = databaseConnection();
  return sql.begin(async (transaction) => {
    await transaction`SET LOCAL statement_timeout = '10s'`;
    await transaction`SET LOCAL lock_timeout = '5s'`;
    const persistence = await loadOperation(transaction, method, args);
    const store = new Store(persistence);
    const result = await Reflect.apply(store[method], store, args);
    await persistence.flush(transaction);
    return result;
  });
}

/** All callers await operations, including the development file adapter. */
export function getStore(): AsyncStore {
  return new Proxy({} as AsyncStore, {
    get(_target, property) {
      if (
        typeof property !== "string" ||
        property === "constructor" ||
        typeof Store.prototype[property as keyof Store] !== "function"
      )
        return undefined;
      return (...args: unknown[]) =>
        runStoredOperation(property as keyof Store, args);
    },
  });
}

export function accountsAvailable() {
  return !process.env.VERCEL && process.env.NODE_ENV !== "production"
    ? true
    : productionAccountsEnabled();
}

/** Close pooled connections during orderly shutdown or isolated integration tests. */
export async function closeStore() {
  await connection?.end({ timeout: 5 });
  connection = undefined;
}

/** Aggregate in PostgreSQL so review-list limits never become financial totals. */
export async function getFinanceSummary(): Promise<
  import("@/lib/finance").FinanceSummary
> {
  if (
    !process.env.DATABASE_URL &&
    !process.env.VERCEL &&
    process.env.NODE_ENV !== "production"
  ) {
    const store = getStore();
    const [subscriptions, expenses] = await Promise.all([
      store.subscriptions(),
      store.expenses(),
    ]);
    const active = subscriptions.filter(
      (item) => item.status === "active" && item.billingMode !== "test",
    );
    const months = (item: (typeof active)[number]) =>
      item.billingInterval === "year" ||
      ["student_plus", "professional_plus"].includes(item.plan)
        ? 12
        : 1;
    return {
      recurringCents: active.reduce(
        (sum, item) => sum + item.priceCents / months(item),
        0,
      ),
      actualExpenseCents: expenses
        .filter((item) => item.actual)
        .reduce((sum, item) => sum + item.cents, 0),
      estimatedFeeCents: active.reduce(
        (sum, item) =>
          sum +
          (item.priceCents > 0
            ? (Math.round(item.priceCents * 0.029) + 30) / months(item)
            : 0),
        0,
      ),
      activeStudents: active.filter((item) =>
        ["student", "student_plus"].includes(item.plan),
      ).length,
      activeStandard: active.filter((item) => item.plan === "standard").length,
      activeProfessionals: active.filter(
        (item) => item.plan === "professional_plus",
      ).length,
    };
  }
  const sql = databaseConnection();
  const [row] = await sql`
    SELECT
      COALESCE(sum((data->>'priceCents')::numeric / CASE WHEN data->>'billingInterval' = 'year' OR data->>'plan' IN ('student_plus','professional_plus') THEN 12 ELSE 1 END) FILTER (WHERE collection = 'subscriptions' AND data->>'status' = 'active' AND COALESCE(data->>'billingMode','live') <> 'test'),0) AS recurring,
      COALESCE(sum((data->>'cents')::bigint) FILTER (WHERE collection = 'expenses' AND data->>'actual' = 'true'),0) AS expenses,
      COALESCE(sum(CASE WHEN (data->>'priceCents')::bigint > 0 THEN (round((data->>'priceCents')::numeric * 0.029) + 30) / CASE WHEN data->>'billingInterval' = 'year' OR data->>'plan' IN ('student_plus','professional_plus') THEN 12 ELSE 1 END ELSE 0 END) FILTER (WHERE collection = 'subscriptions' AND data->>'status' = 'active' AND COALESCE(data->>'billingMode','live') <> 'test'),0) AS fees,
      count(*) FILTER (WHERE collection = 'subscriptions' AND data->>'status' = 'active' AND COALESCE(data->>'billingMode','live') <> 'test' AND data->>'plan' IN ('student','student_plus')) AS students,
      count(*) FILTER (WHERE collection = 'subscriptions' AND data->>'status' = 'active' AND COALESCE(data->>'billingMode','live') <> 'test' AND data->>'plan' = 'standard') AS standard,
      count(*) FILTER (WHERE collection = 'subscriptions' AND data->>'status' = 'active' AND COALESCE(data->>'billingMode','live') <> 'test' AND data->>'plan' = 'professional_plus') AS professionals
    FROM lung_learn.records WHERE collection IN ('subscriptions','expenses')
  `;
  return {
    recurringCents: Number(row.recurring),
    actualExpenseCents: Number(row.expenses),
    estimatedFeeCents: Number(row.fees),
    activeStudents: Number(row.students),
    activeStandard: Number(row.standard),
    activeProfessionals: Number(row.professionals),
  };
}
