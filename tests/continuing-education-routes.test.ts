import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  available: vi.fn(),
  rate: vi.fn(),
  read: vi.fn(),
  change: vi.fn(),
}));
vi.mock("@/lib/session", () => ({ currentSession: mocks.session }));
vi.mock("@/server/professional-availability", () => ({
  professionalOrganizerAvailable: mocks.available,
}));
vi.mock("@/server/runtime-store", () => ({
  getStore: () => ({
    consumeRate: mocks.rate,
    continuingEducationFor: mocks.read,
    changeContinuingEducation: mocks.change,
  }),
}));
import { GET, POST } from "@/app/api/professional/education/route";
const id = "1466ca70-83e8-4d74-b79a-d1ac199e1e73";
const body = {
  action: "save",
  id,
  expectedRevision: 0,
  entry: {
    title: "Fixture",
    provider: "Provider",
    completedOn: "2026-01-01",
    credits: 1,
    category: "General",
    documentation: "",
    expiresOn: null,
    notes: "",
  },
};
const request = (data = body, origin = "https://lunglearn.com") =>
  new Request("https://lunglearn.com/api/professional/education", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(data),
  });
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://lunglearn.com");
  mocks.available.mockReturnValue(true);
  mocks.session.mockResolvedValue({
    user: { id: "u1" },
    entitlement: "professional_premium",
  });
  mocks.rate.mockResolvedValue(true);
  mocks.read.mockResolvedValue({ entries: [], plan: null });
  mocks.change.mockResolvedValue({ ok: true });
});
afterEach(() => vi.unstubAllEnvs());
describe("CE HTTP boundaries", () => {
  it("fails closed when disabled and rejects anonymous access", async () => {
    mocks.available.mockReturnValue(false);
    expect((await POST(request())).status).toBe(503);
    expect(mocks.session).not.toHaveBeenCalled();
    mocks.available.mockReturnValue(true);
    mocks.session.mockResolvedValue(null);
    expect((await POST(request())).status).toBe(401);
    expect(
      (
        await GET(
          new Request("https://lunglearn.com/api/professional/education"),
        )
      ).status,
    ).toBe(401);
  });
  it("rejects CSRF and user-controlled ownership", async () => {
    expect((await POST(request(body, "https://attacker.test"))).status).toBe(
      403,
    );
    expect(
      (await POST(request({ ...body, userId: "intruder" } as typeof body)))
        .status,
    ).toBe(400);
    expect(mocks.change).not.toHaveBeenCalled();
  });
  it.each([
    "free",
    "professional_premium",
    "individual_premium",
    "institutional",
  ])("allows %s to save using session ownership only", async (entitlement) => {
    mocks.session.mockResolvedValue({ user: { id: "u1" }, entitlement });
    expect((await POST(request())).status).toBe(200);
    expect(mocks.change).toHaveBeenCalledWith("u1", body);
  });
  it("allows free accounts to add, read, export and delete their own records", async () => {
    mocks.session.mockResolvedValue({
      user: { id: "u1" },
      entitlement: "free",
    });
    expect((await POST(request())).status).toBe(200);
    expect(
      (
        await POST(
          request({ action: "delete", id, expectedRevision: 1 } as typeof body),
        )
      ).status,
    ).toBe(200);
    const response = await GET(
      new Request(
        "https://lunglearn.com/api/professional/education?format=json&userId=intruder",
      ),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(mocks.read).toHaveBeenCalledWith("u1");
    expect(response.headers.get("content-disposition")).toContain("attachment");
  });
  it("exports a CSV attachment and applies rate limits before writes", async () => {
    const response = await GET(
      new Request(
        "https://lunglearn.com/api/professional/education?format=csv",
      ),
    );
    expect(response.headers.get("content-type")).toContain("text/csv");
    expect(await response.text()).toContain("Course title");
    mocks.rate.mockResolvedValue(false);
    expect((await POST(request())).status).toBe(429);
    expect(mocks.change).not.toHaveBeenCalled();
  });
  it("reports conflicts and safely handles disconnected databases", async () => {
    mocks.change.mockResolvedValue({ error: "Changed elsewhere", status: 409 });
    expect((await POST(request())).status).toBe(409);
    mocks.change.mockRejectedValue(
      Object.assign(new Error("secret internal connection string"), {
        code: "ECONNREFUSED",
      }),
    );
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const response = await POST(request());
      expect(response.status).toBe(503);
      expect(await response.text()).not.toContain("secret");
    } finally {
      log.mockRestore();
    }
  });
});
