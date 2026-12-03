import { randomUUID } from "node:crypto";
import type postgres from "postgres";
import { hashToken } from "@/server/crypto";
import { CORRECTION_QUEUE_LIMIT } from "@/lib/corrections";
import {
  emptyDatabase,
  type Database,
  type Store,
  type StorePersistence,
} from "@/server/store";

type Collection = keyof Database;
type RecordValue = Database[Collection][number];
type Transaction = postgres.TransactionSql;
type RecordRow = { id: string; collection: Collection; data: RecordValue };
type Index = "entity_id" | "owner_id" | "lookup_key" | "classroom_id";

/** Only records loaded for an operation can be changed or removed by it. */
export class RecordPersistence implements StorePersistence {
  private database = emptyDatabase();
  private readonly original = new Map<
    string,
    { collection: Collection; json: string }
  >();
  private readonly identities = new Map<RecordValue, string>();
  readonly writes = new Map<string, Buffer>();
  readonly removals = new Set<string>();
  readonly files = new Map<string, Buffer>();
  dirty = false;

  add(rows: RecordRow[]) {
    for (const row of rows) {
      if (this.original.has(row.id)) continue;
      this.original.set(row.id, {
        collection: row.collection,
        json: JSON.stringify(row.data),
      });
      this.identities.set(row.data, row.id);
      (this.database[row.collection] as RecordValue[]).push(row.data);
    }
  }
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

  async flush(sql: Transaction) {
    if (this.dirty) {
      const remaining = new Set(this.original.keys());
      for (const collection of Object.keys(this.database) as Collection[]) {
        for (const data of this.database[collection]) {
          const id = this.identities.get(data) ?? randomUUID();
          remaining.delete(id);
          if (this.original.get(id)?.json === JSON.stringify(data)) continue;
          await sql`INSERT INTO lung_learn.records (id, collection, data)
            VALUES (${id}, ${collection}, ${sql.json(data as postgres.JSONValue)})
            ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`;
        }
      }
      if (remaining.size)
        await sql`DELETE FROM lung_learn.records WHERE id = ANY(${[...remaining]})`;
    }
    for (const [id, ciphertext] of this.writes) {
      await sql`INSERT INTO lung_learn.verification_files (id, ciphertext) VALUES (${id}, ${ciphertext})`;
    }
    for (const id of this.removals)
      await sql`DELETE FROM lung_learn.verification_files WHERE id = ${id}`;
  }
}

/** Explicit query plans keep domain operations scoped. New methods fail closed. */
export async function loadOperation(
  sql: Transaction,
  method: keyof Store,
  args: unknown[],
) {
  const persistence = new RecordPersistence();
  const readOnly = new Set<keyof Store>([
    "continuingEducationFor",
    "subscriptionFor",
    "notesFor",
    "bookmarksFor",
    "flashcardsFor",
    "progressFor",
    "latestMiss",
    "classroomsFor",
    "assignmentsForClassroom",
    "enrollmentsFor",
  ]).has(method);
  const lock = async (keys: string[]) => {
    for (const key of [...new Set(keys)].sort()) {
      await sql`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`;
    }
  };
  const lookup = async (
    collection: Collection,
    field: Index,
    values: string[],
  ) => {
    if (!values.length) return [];
    return sql<RecordRow[]>`SELECT id, collection, data FROM lung_learn.records
      WHERE collection = ${collection} AND ${sql(field)} = ANY(${values}) ORDER BY created_at, id ${readOnly ? sql`` : sql`FOR UPDATE`}`;
  };
  const load = async (
    collection: Collection,
    field: Index,
    values: string[],
  ) => {
    const rows = await lookup(collection, field, values);
    persistence.add(rows);
    return rows;
  };
  const byUser = (collection: Collection, id: string) =>
    load(collection, "owner_id", [id]);
  const byId = (collection: Collection, id: string) =>
    load(collection, "entity_id", [id]);
  const rates = (key: string) => load("rates", "lookup_key", [key]);
  const first = String(args[0] ?? "");

  switch (method) {
    case "register":
    case "login": {
      const input = args[0] as { email: string; ip?: string };
      const email = input.email.trim().toLowerCase();
      const rateKey = `${method}:${input.ip}`;
      // The same email serializes registration and login; unrelated users do not.
      await lock([`email:${email}`, ...(input.ip ? [`rate:${rateKey}`] : [])]);
      await load("users", "lookup_key", [email]);
      if (input.ip) await rates(rateKey);
      break;
    }
    case "userForToken":
    case "logout":
    case "secureAccount":
    case "completeMfaLogin": {
      const input = args[0] as { challenge: string; ip: string };
      const hash = hashToken(
        method === "completeMfaLogin" ? input.challenge : first,
      );
      // Discover the owner without a row lock, then consistently lock user before
      // session. Re-read the session after locking; it may have been revoked.
      const rows = await sql<{ data: Database["sessions"][number] }[]>`
        SELECT data FROM lung_learn.records WHERE collection = 'sessions' AND lookup_key = ${hash}`;
      const ownerId = rows[0]?.data.userId;
      await lock([
        `token:${hash}`,
        ...(ownerId ? [`user:${ownerId}`] : []),
        ...(method === "completeMfaLogin" ? [`rate:login:${input.ip}`] : []),
      ]);
      if (ownerId && method !== "logout") await byId("users", ownerId);
      await load("sessions", "lookup_key", [hash]);
      if (method === "secureAccount" && ownerId)
        await rates(`security:${ownerId}`);
      if (method === "completeMfaLogin") {
        await rates(`login:${input.ip}`);
        if (ownerId) await rates(`mfa-login:${ownerId}`);
      }
      break;
    }
    case "beginMfa":
    case "confirmMfa":
      await lock([
        `user:${first}`,
        ...(method === "confirmMfa"
          ? [`token:${hashToken(String(args[2]))}`]
          : []),
      ]);
      await byId("users", first);
      if (method === "confirmMfa") {
        await load("sessions", "lookup_key", [hashToken(String(args[2]))]);
        await rates(`mfa:${first}`);
      }
      break;
    case "consumeRate":
      await lock([`rate:${first}`]);
      await rates(first);
      break;
    case "subscriptionFor":
      await byUser("subscriptions", first);
      break;
    case "consentToStandardPrice":
      await lock([`user:${first}`]);
      await byUser("subscriptions", first);
      break;
    case "applyStripeEvent": {
      const event = args[0] as { id: string; userId?: string };
      await lock([
        `event:${event.id}`,
        ...(event.userId ? [`user:${event.userId}`] : []),
      ]);
      await load("stripeEvents", "lookup_key", [event.id]);
      if (event.userId) await byUser("subscriptions", event.userId);
      break;
    }
    case "submitDocument":
    case "submitAttestation": {
      const { userId } = args[0] as { userId: string };
      await lock([`user:${userId}`]);
      await byUser("subscriptions", userId);
      if (method === "submitDocument") await rates(`upload:${userId}`);
      break;
    }
    case "decideVerification":
    case "issueFileToken": {
      const input = args[0] as { verificationId: string; reviewerId: string };
      const rows = await lookup("verifications", "entity_id", [
        input.verificationId,
      ]);
      const record = rows[0]?.data as
        Database["verifications"][number] | undefined;
      await lock([
        `verification:${input.verificationId}`,
        ...(record ? [`user:${record.userId}`] : []),
      ]);
      await byId("verifications", input.verificationId);
      await byId("users", input.reviewerId);
      if (record && method === "decideVerification")
        await byUser("subscriptions", record.userId);
      break;
    }
    case "readVerificationFile": {
      const hash = hashToken(first);
      await lock([`file-token:${hash}`]);
      await load("fileTokens", "lookup_key", [hash]);
      const token = persistence.read().fileTokens[0];
      if (token) {
        const files = await sql<
          { ciphertext: Buffer }[]
        >`SELECT ciphertext FROM lung_learn.verification_files WHERE id = ${token.verificationId}`;
        if (files[0])
          persistence.files.set(token.verificationId, files[0].ciphertext);
      }
      break;
    }
    case "purgeVerificationFiles": {
      // Row locks coordinate retention workers. Each invocation is a bounded batch.
      persistence.add(
        await sql<
          RecordRow[]
        >`SELECT id, collection, data FROM lung_learn.records
        WHERE collection = 'verifications' AND data->>'ciphertextRemoved' = 'false'
        AND COALESCE((data->>'deleteAfter')::timestamptz, (data->>'createdAt')::timestamptz + interval '30 days') <= ${new Date(Number(args[0] ?? Date.now())).toISOString()}::timestamptz
        ORDER BY data->>'deleteAfter' LIMIT 100 FOR UPDATE SKIP LOCKED`,
      );
      break;
    }
    case "submitReport": {
      const { id, rateKey } = args[0] as Parameters<Store["submitReport"]>[0];
      await lock([`report:${id}`, `rate:${rateKey}`]);
      await byId("reports", id);
      await rates(rateKey);
      break;
    }
    case "listReports":
      persistence.add(
        await sql<
          RecordRow[]
        >`SELECT id, collection, data FROM lung_learn.records
        WHERE collection = 'reports' AND data->>'status' = ${first}
        ORDER BY ${first === "open" ? sql`created_at ASC` : sql`COALESCE(data->>'resolvedAt', data->>'at') DESC`}, id
        LIMIT ${CORRECTION_QUEUE_LIMIT}`,
      );
      break;
    case "addInquiry":
    case "setExpense":
    case "addNote":
    case "addBookmark":
    case "createClassroom":
      // Append-only writes need no existing records or shared lock.
      break;
    case "resolveReport":
      await lock([`report:${first}`]);
      await byId("reports", first);
      break;
    case "continuingEducationFor":
    case "changeContinuingEducation":
      if (method === "changeContinuingEducation") await lock([`ceu:${first}`]);
      await byUser("ceEntries", first);
      await byUser("cePlans", first);
      break;
    case "notesFor":
      await byUser("notes", first);
      break;
    case "bookmarksFor":
      await byUser("bookmarks", first);
      break;
    case "flashcardsFor":
      await byUser("flashcards", first);
      break;
    case "progressFor":
      await byUser("progress", first);
      break;
    case "latestMiss":
      await byUser("practice", first);
      break;
    case "addFlashcards":
      await lock([`cards:${first}`]);
      await byUser("flashcards", first);
      break;
    case "reviewFlashcard":
      persistence.add(
        await sql<RecordRow[]>`
        SELECT id, collection, data FROM lung_learn.records
        WHERE collection = 'flashcards' AND owner_id = ${first} AND entity_id = ${String(args[1])}
        FOR UPDATE`,
      );
      break;
    case "completeLesson":
      await lock([`progress:${first}`]);
      await byUser("progress", first);
      break;
    case "recordPractice":
      await lock([`practice:${first}`]);
      await byUser("practice", first);
      break;
    case "joinClassroom":
      await lock([`enrollment:${first}`]);
      await load("classrooms", "lookup_key", [String(args[1])]);
      await byUser("enrollments", first);
      break;
    case "createAssignment":
      await byId("classrooms", String(args[1]));
      break;
    case "classroomsFor":
      await byUser("enrollments", first);
      await byUser("classrooms", first);
      await load(
        "classrooms",
        "entity_id",
        persistence.read().enrollments.map((row) => row.classroomId),
      );
      break;
    case "assignmentsForClassroom":
      await load("assignments", "classroom_id", [first]);
      break;
    case "enrollmentsFor":
      await load("enrollments", "classroom_id", [first]);
      break;
    case "listInquiries":
    case "expenses":
    case "audits":
    case "users":
    case "verifications":
    case "subscriptions": {
      const collection: Collection =
        method === "listInquiries" ? "inquiries" : method;
      // Administrative exports are deliberately bounded; cursor pagination is
      // required before using these views as a complete financial ledger.
      persistence.add(
        await sql<
          RecordRow[]
        >`SELECT id, collection, data FROM lung_learn.records WHERE collection = ${collection} ORDER BY created_at DESC, id LIMIT 1000`,
      );
      break;
    }
    default: {
      const exhaustive: never = method;
      throw new Error(`No persistence plan for ${exhaustive}`);
    }
  }
  return persistence;
}
