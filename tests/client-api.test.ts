import { afterEach, describe, expect, it, vi } from "vitest";
import { postJson } from "@/lib/client-api";
afterEach(() => vi.unstubAllGlobals());
describe("client save responses", () => {
  it("requires an explicit server acknowledgement for security actions", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response("HTML instead of JSON", { status: 200 }),
        )
        .mockResolvedValueOnce(Response.json({ ok: true })),
    );
    expect(await postJson("/api/auth/logout", {})).toMatchObject({
      ok: true,
      confirmed: false,
    });
    expect(await postJson("/api/auth/logout", {})).toMatchObject({
      ok: true,
      confirmed: true,
    });
  });
  it("preserves an HTTP error for recovery instead of reporting success", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json({ error: "Sign in required." }, { status: 401 }),
        ),
    );
    expect(await postJson("/api/study", { action: "note" })).toMatchObject({
      ok: false,
      status: 401,
      error: "Sign in required.",
    });
  });
  it("turns a network rejection into a recoverable result", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    expect(await postJson("/api/study", { action: "note" })).toMatchObject({
      ok: false,
      error: expect.stringContaining("Unable to connect"),
    });
  });
  it("handles a non-JSON service failure and returns the saved schedule on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response("Unavailable", { status: 503 }))
        .mockResolvedValueOnce(
          Response.json({ card: { dueOn: "2026-12-01" } }),
        ),
    );
    expect(await postJson("/api/study", {})).toMatchObject({
      ok: false,
      status: 503,
    });
    expect(await postJson("/api/study", {})).toMatchObject({
      ok: true,
      card: { dueOn: "2026-12-01" },
    });
  });
});
