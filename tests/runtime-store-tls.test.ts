import { afterEach, describe, expect, it, vi } from "vitest";
import { closeStore, getStore } from "@/server/runtime-store";

const postgres = vi.hoisted(() =>
  vi.fn(() => ({
    begin: vi.fn().mockResolvedValue([]),
    end: vi.fn().mockResolvedValue(undefined),
  })),
);
vi.mock("postgres", () => ({ default: postgres }));

afterEach(async () => {
  await closeStore();
  postgres.mockClear();
  vi.unstubAllEnvs();
});

describe("database transport configuration", () => {
  it.each([
    ["a remote database", "", "db.example.test/fixture?sslmode=require"],
    ["a hosted loopback connection", "1", "127.0.0.1/fixture"],
    [
      "an overridden database host",
      "",
      "127.0.0.1/fixture?host=db.example.test",
    ],
  ])("requires trusted TLS for %s", async (_, vercel, target) => {
    // URL-level sslmode cannot weaken the application option.
    const url = `postgres://fixture@${target}`;
    vi.stubEnv("DATABASE_URL", url);
    vi.stubEnv("VERCEL", vercel);
    await getStore().notesFor("fixture");
    expect(postgres).toHaveBeenCalledWith(
      url,
      expect.objectContaining({ ssl: { rejectUnauthorized: true } }),
    );
  });

  it("retains plain SQL for an isolated local fixture", async () => {
    const url = "postgres://fixture@127.0.0.1:55439/fixture";
    vi.stubEnv("DATABASE_URL", url);
    vi.stubEnv("VERCEL", "");
    await getStore().notesFor("fixture");
    expect(postgres).toHaveBeenCalledWith(
      url,
      expect.objectContaining({ ssl: false }),
    );
  });
});
