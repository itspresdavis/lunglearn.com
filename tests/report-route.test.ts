import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  rate: vi.fn(),
  add: vi.fn(),
  session: vi.fn(),
}));
vi.mock("@/lib/session", () => ({ currentSession: mocks.session }));
vi.mock("@/server/runtime-store", () => ({
  getStore: () => ({ consumeRate: mocks.rate, addReport: mocks.add }),
}));
import { POST } from "@/app/api/reports/route";

function request(href: string) {
  return new Request("https://lunglearn.com/api/reports", {
    method: "POST",
    headers: {
      origin: "https://lunglearn.com",
      "content-type": "application/json",
    },
    body: JSON.stringify({ href, message: "Please check this resource." }),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.rate.mockResolvedValue(true);
  mocks.session.mockResolvedValue(null);
  mocks.add.mockResolvedValue({});
});

describe("correction report boundary", () => {
  it("drops query and fragment data before storing an anonymous report", async () => {
    const response = await POST(request("/search?q=personal#detail"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mocks.add).toHaveBeenCalledWith({
      href: "/search",
      message: "Please check this resource.",
      userId: null,
    });
  });

  it.each([
    "//external.test",
    "https://external.test/page",
    "/\\external.test",
    "/page\nother",
    "/page\u007fother",
  ])("rejects an unsafe page address %s", async (href) => {
    expect((await POST(request(href))).status).toBe(400);
    expect(mocks.add).not.toHaveBeenCalled();
  });

  it("enforces the stored pathname length after URL encoding", async () => {
    expect((await POST(request(`/${"a".repeat(299)}`))).status).toBe(200);
    mocks.add.mockClear();
    expect((await POST(request(`/${"a".repeat(300)}`))).status).toBe(400);
    expect((await POST(request(`/${"é".repeat(60)}`))).status).toBe(400);
    expect(mocks.add).not.toHaveBeenCalled();
  });

  it("does not persist reports after a rate limit", async () => {
    mocks.rate.mockResolvedValue(false);
    expect((await POST(request("/patients/asthma"))).status).toBe(429);
    expect(mocks.add).not.toHaveBeenCalled();
  });

  it("does not acknowledge a report when persistence fails", async () => {
    mocks.add.mockRejectedValue(
      Object.assign(new Error("database"), { code: "CONNECTION_CLOSED" }),
    );
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await POST(request("/patients/asthma"));
    expect(response.status).toBe(503);
    expect(await response.json()).not.toHaveProperty("ok", true);
    log.mockRestore();
  });
});
