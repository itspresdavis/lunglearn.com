import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/admin/verification/route";
import { GET } from "@/app/api/cron/retention/route";

const fixture = vi.hoisted(() => ({
  session: vi.fn(),
  decide: vi.fn(),
  purge: vi.fn(),
}));
vi.mock("@/lib/session", () => ({ currentSession: fixture.session }));
vi.mock("@/server/runtime-store", () => ({
  getStore: () => ({
    decideVerification: fixture.decide,
    purgeVerificationFiles: fixture.purge,
  }),
}));

beforeEach(() => {
  vi.resetAllMocks();
  vi.unstubAllEnvs();
  fixture.session.mockResolvedValue({
    user: { id: "reviewer", role: "reviewer" },
  });
  fixture.decide.mockResolvedValue({ ok: true });
  fixture.purge.mockResolvedValue({ removed: 0 });
});

const decision = () =>
  new Request("https://lunglearn.com/api/admin/verification", {
    method: "POST",
    headers: {
      origin: "https://lunglearn.com",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      verificationId: "fixture",
      decision: "rejected",
      evidenceHasDates: false,
    }),
  });

describe("retention execution boundary", () => {
  it("records a review without triggering any file deletion", async () => {
    expect((await POST(decision())).status).toBe(200);
    expect(fixture.decide).toHaveBeenCalledOnce();
    expect(fixture.purge).not.toHaveBeenCalled();
  });
  it("rejects a learner before making a review decision", async () => {
    fixture.session.mockResolvedValue({
      user: { id: "learner", role: "learner" },
    });
    expect((await POST(decision())).status).toBe(403);
    expect(fixture.decide).not.toHaveBeenCalled();
    expect(fixture.purge).not.toHaveBeenCalled();
  });
  it("requires both a valid cron credential and operator enablement", async () => {
    const secret = "synthetic-retention-credential-32-characters";
    vi.stubEnv("CRON_SECRET", secret);
    const request = (credential: string) =>
      new Request("https://lunglearn.com/api/cron/retention", {
        headers: { authorization: `Bearer ${credential}` },
      });
    expect((await GET(request("wrong"))).status).toBe(401);
    vi.stubEnv("RETENTION_ENABLED", "false");
    expect((await GET(request(secret))).status).toBe(503);
    expect(fixture.purge).not.toHaveBeenCalled();
    vi.stubEnv("RETENTION_ENABLED", "true");
    expect((await GET(request(secret))).status).toBe(200);
    expect(fixture.purge).toHaveBeenCalledOnce();
    vi.unstubAllEnvs();
  });
});
