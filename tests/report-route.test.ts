import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  submit: vi.fn(),
  list: vi.fn(),
  resolve: vi.fn(),
}));
vi.mock("@/server/runtime-store", () => ({
  getStore: () => ({
    submitReport: mocks.submit,
    listReports: mocks.list,
    resolveReport: mocks.resolve,
  }),
}));
import { POST } from "@/app/api/reports/route";
import { GET as review, POST as close } from "@/app/api/ops/corrections/route";

const id = "639fb64d-85fb-446b-a064-278178c27a41";
const secret = "x".repeat(43);
const payload = {
  id,
  href: "/atlas",
  category: "accuracy",
  message: "Please check this resource.",
};

function request(overrides: Record<string, unknown> = {}) {
  return new Request("https://lunglearn.com/api/reports", {
    method: "POST",
    headers: {
      origin: "https://lunglearn.com",
      "content-type": "application/json",
    },
    body: JSON.stringify({ ...payload, ...overrides }),
  });
}

function operator(authorized = true, method = "GET") {
  return new Request("https://lunglearn.com/api/ops/corrections", {
    method,
    headers: {
      ...(authorized ? { authorization: `Bearer ${secret}` } : {}),
      "content-type": "application/json",
    },
    ...(method === "POST" ? { body: JSON.stringify({ id }) } : {}),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("CORRECTION_INTAKE_ENABLED", "true");
  vi.stubEnv("CORRECTION_REVIEW_SECRET", secret);
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("VERCEL", "");
  vi.stubEnv("ACCOUNTS_ENABLED", "false");
  mocks.submit.mockResolvedValue({ receipt: id });
});
afterEach(() => vi.unstubAllEnvs());

describe("correction report boundary", () => {
  it("drops query and fragment data and confirms the stored receipt", async () => {
    const response = await POST(request({ href: "/search?q=personal#detail" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, receipt: id });
    expect(mocks.submit).toHaveBeenCalledWith({
      ...payload,
      href: "/search",
      rateKey: expect.stringMatching(/^report:[a-f0-9]{64}$/),
    });
  });

  it.each([
    "//external.test",
    "https://external.test/page",
    "/\\external.test",
    "/page\nother",
    "/page\u007fother",
    "/admin",
    "/account/security",
    "/page%20other",
  ])("rejects an invalid page address %s", async (href) => {
    expect((await POST(request({ href }))).status).toBe(400);
    expect(mocks.submit).not.toHaveBeenCalled();
  });

  it("enforces path and description bounds", async () => {
    expect((await POST(request({ href: `/${"a".repeat(299)}` }))).status).toBe(
      200,
    );
    mocks.submit.mockClear();
    expect((await POST(request({ href: `/${"a".repeat(300)}` }))).status).toBe(
      400,
    );
    expect((await POST(request({ message: "a".repeat(1501) }))).status).toBe(
      400,
    );
    expect(mocks.submit).not.toHaveBeenCalled();
  });

  it("rejects recognizable contact details and unexpected fields", async () => {
    const privateInputs = [
      {
        message:
          "Please correct the chart and send a copy to learner@example.test.",
      },
      { message: "Please contact my office at 202-555-0100." },
      { attachment: "no file data belongs in this request" },
      { userId: "another actor" },
      { category: "unexpected" },
    ];
    for (const body of privateInputs)
      expect((await POST(request(body))).status).toBe(400);
    expect(mocks.submit).not.toHaveBeenCalled();
  });

  it("rejects multipart forms and fails closed when intake is paused", async () => {
    const form = new FormData();
    form.set("message", "Please check this resource.");
    const multipart = new Request("https://lunglearn.com/api/reports", {
      method: "POST",
      body: form,
    });
    expect((await POST(multipart)).status).toBe(415);
    vi.stubEnv("CORRECTION_INTAKE_ENABLED", "false");
    expect((await POST(request())).status).toBe(503);
    expect(mocks.submit).not.toHaveBeenCalled();
  });

  it.each([429, 409])(
    "preserves server rejection %i without acknowledging a receipt",
    async (status) => {
      mocks.submit.mockResolvedValue({
        status,
        error: "Report was not accepted.",
      });
      const response = await POST(request());
      expect(response.status).toBe(status);
      expect(await response.json()).toEqual({
        error: "Report was not accepted.",
      });
    },
  );

  it("does not acknowledge a report when persistence fails", async () => {
    mocks.submit.mockRejectedValue(
      Object.assign(new Error("database"), { code: "CONNECTION_CLOSED" }),
    );
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const response = await POST(request());
      expect(response.status).toBe(503);
      expect(await response.json()).not.toHaveProperty("ok", true);
    } finally {
      log.mockRestore();
    }
  });
});

describe("operator correction queue", () => {
  it("requires owner authorization and hosted database configuration", async () => {
    expect((await review(operator(false))).status).toBe(401);
    expect((await close(operator(false, "POST"))).status).toBe(401);
    vi.stubEnv("NODE_ENV", "production");
    expect((await review(operator())).status).toBe(503);
    expect(mocks.list).not.toHaveBeenCalled();
    expect(mocks.resolve).not.toHaveBeenCalled();
    vi.stubEnv("NODE_ENV", "test");
  });

  it("preserves open queue review while public intake is paused", async () => {
    vi.stubEnv("CORRECTION_INTAKE_ENABLED", "false");
    mocks.list.mockResolvedValue([
      {
        id,
        href: "/atlas",
        at: "2026-12-03T00:00:00.000Z",
        message: "Check this landmark.",
        userId: "legacy-private-owner",
      },
    ]);
    const response = await review(operator());
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(await response.json()).toEqual({
      reports: [
        {
          id,
          href: "/atlas",
          at: "2026-12-03T00:00:00.000Z",
          message: "Check this landmark.",
          category: "other",
        },
      ],
    });
    expect(mocks.list).toHaveBeenCalledWith("open");
    mocks.resolve.mockResolvedValue({ ok: true });
    expect((await close(operator(true, "POST"))).status).toBe(200);
    expect(mocks.resolve).toHaveBeenCalledWith(id, null);
  });
});
