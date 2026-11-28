import path from "node:path";
import postgres from "postgres";
import { hashToken } from "@/server/crypto";
import {
  emptyDatabase,
  Store,
  type Database,
  type StorePersistence,
} from "@/server/store";

type AsyncStore = {
  [K in keyof Store]: Store[K] extends (...args: infer A) => infer R
    ? (...args: A) => Promise<R>
    : never;
};

/** A transaction-local snapshot. No user data is written to a serverless disk. */
class TransactionPersistence implements StorePersistence {
  dirty = false;
  readonly writes = new Map<string, Buffer>();
  readonly removals = new Set<string>();
  readonly files = new Map<string, Buffer>();

  constructor(private database: Database) {}
  read() {
    return this.database;
  }
  write(database: Database) {
    this.database = database;
    this.dirty = true;
  }
  readFile(id: string) {
    return this.files.get(id) ?? null;
  }
  writeFile(id: string, bytes: Buffer) {
    this.writes.set(id, bytes);
  }
  removeFile(id: string) {
    this.removals.add(id);
  }
}

let connection: ReturnType<typeof postgres> | undefined;

function databaseConnection() {
  if (!connection) {
    const url = process.env.DATABASE_URL;
    if (!url)
      throw new Error(
        "A durable database is required for production accounts.",
      );
    connection = postgres(url, {
      max: 3,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false,
      ssl: process.env.NODE_ENV === "production" ? "require" : undefined,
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
    return Reflect.apply(local[method], local, args);
  }

  const sql = databaseConnection();
  return sql.begin(async (transaction) => {
    // One lock covers reading, business rules, and writing. Concurrent functions
    // cannot overwrite each other's accounts, notes, rate limits, or sessions.
    const rows = await transaction<{ data: Database }[]>`
      SELECT data FROM lung_learn.application_state WHERE id = 1 FOR UPDATE
    `;
    if (rows.length !== 1)
      throw new Error("The Lung Learn database has not been initialized.");
    const persistence = new TransactionPersistence({
      ...emptyDatabase(),
      ...rows[0].data,
    });

    if (method === "readVerificationFile" && typeof args[0] === "string") {
      const token = persistence
        .read()
        .fileTokens.find(
          (item) => item.tokenHash === hashToken(args[0] as string),
        );
      if (token && Date.parse(token.expiresAt) >= Date.now()) {
        const files = await transaction<{ ciphertext: Buffer }[]>`
          SELECT ciphertext FROM lung_learn.verification_files WHERE id = ${token.verificationId}
        `;
        if (files[0])
          persistence.files.set(token.verificationId, files[0].ciphertext);
      }
    }

    const store = new Store(persistence);
    const result = Reflect.apply(store[method], store, args);
    if (persistence.dirty) {
      await transaction`
        UPDATE lung_learn.application_state
        SET data = ${transaction.json(persistence.read() as unknown as postgres.JSONValue)}, updated_at = now()
        WHERE id = 1
      `;
    }
    for (const [id, ciphertext] of persistence.writes) {
      await transaction`INSERT INTO lung_learn.verification_files (id, ciphertext) VALUES (${id}, ${ciphertext})`;
    }
    for (const id of persistence.removals) {
      await transaction`DELETE FROM lung_learn.verification_files WHERE id = ${id}`;
    }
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
  return (
    Boolean(process.env.DATABASE_URL) ||
    (!process.env.VERCEL && process.env.NODE_ENV !== "production")
  );
}

/** Close pooled connections during orderly shutdown or isolated integration tests. */
export async function closeStore() {
  await connection?.end({ timeout: 5 });
  connection = undefined;
}
