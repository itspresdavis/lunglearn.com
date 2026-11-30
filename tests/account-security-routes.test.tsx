import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SecurityControls } from "@/components/account/security-controls";
const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  available: vi.fn(),
  secure: vi.fn(),
}));
vi.mock("@/lib/session", () => ({
  currentSession: mocks.session,
  SESSION_COOKIE: "ll_session",
  sessionCookieOptions: () => ({
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 1209600,
  }),
}));
vi.mock("@/server/runtime-store", () => ({
  accountsAvailable: mocks.available,
  getStore: () => ({ secureAccount: mocks.secure }),
}));
import { POST } from "@/app/api/account/security/route";
const action = {
  action: "password",
  currentPassword: "current-fixture-password",
  newPassword: "different-fixture-password",
};
const request = (body: unknown = action, origin = "https://lunglearn.com") =>
  new Request("https://lunglearn.com/api/account/security", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
beforeEach(() => {
  vi.clearAllMocks();
  mocks.available.mockReturnValue(true);
  mocks.session.mockResolvedValue({
    user: { id: "owner" },
    token: "server-session",
  });
  mocks.secure.mockResolvedValue({ ok: true });
});
afterEach(() => vi.restoreAllMocks());
describe("account security HTTP boundary", () => {
  it("fails closed for unconfigured, anonymous and cross-site requests", async () => {
    expect((await POST(request(action, "https://other.test"))).status).toBe(
      403,
    );
    mocks.available.mockReturnValue(false);
    expect((await POST(request())).status).toBe(503);
    mocks.available.mockReturnValue(true);
    mocks.session.mockResolvedValue(null);
    expect((await POST(request())).status).toBe(401);
    expect(mocks.secure).not.toHaveBeenCalled();
  });
  it("rejects client-owned identities, malformed actions and short replacement passwords", async () => {
    for (const body of [
      { ...action, userId: "another-user" },
      { ...action, token: "another-token" },
      { ...action, newPassword: "short" },
      { ...action, action: "delete" },
    ]) {
      const response = await POST(request(body));
      expect(response.status).toBe(400);
      expect(response.headers.get("cache-control")).toBe("private, no-store");
    }
    expect(mocks.secure).not.toHaveBeenCalled();
  });
  it("passes only the authenticated token and parsed action, then clears the session cookie", async () => {
    const response = await POST(request());
    expect(mocks.secure).toHaveBeenCalledWith("server-session", action);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("set-cookie")).toMatch(
      /ll_session=;.*Path=\/;.*Max-Age=0;.*Secure;.*HttpOnly;.*SameSite=lax/i,
    );
  });
  it.each([400, 401, 403, 429])(
    "preserves denial status %i without clearing the current cookie",
    async (status) => {
      mocks.secure.mockResolvedValue({ error: "Cannot confirm", status });
      const response = await POST(request());
      expect(response.status).toBe(status);
      expect(response.headers.get("set-cookie")).toBeNull();
    },
  );
  it("does not expose connection details or credentials on infrastructure failure", async () => {
    mocks.secure.mockRejectedValue(
      Object.assign(new Error("private database password"), {
        code: "ECONNREFUSED",
      }),
    );
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).not.toContain("private database");
    expect(JSON.stringify(log.mock.calls)).not.toContain(
      action.currentPassword,
    );
  });
  it("rejects oversized and non-JSON credential requests", async () => {
    expect(
      (await POST(request({ ...action, currentPassword: "a".repeat(128001) })))
        .status,
    ).toBe(413);
    const response = await POST(
      new Request("https://lunglearn.com/api/account/security", {
        method: "POST",
        headers: { "content-type": "text/plain" },
        body: "credentials",
      }),
    );
    expect(response.status).toBe(415);
  });
});
describe("account security form semantics", () => {
  it("uses named password controls, explicit consequences and no initial secret values", () => {
    const html = renderToStaticMarkup(<SecurityControls mfaEnabled={false} />);
    expect(html).toContain("Change password &amp; sign out");
    expect(html).toContain("Sign out all sessions");
    expect(html).toContain('autoComplete="current-password"');
    expect(html).toContain('autoComplete="new-password"');
    expect(html).toContain("including this browser");
    expect(html).not.toContain('autoComplete="one-time-code"');
  });
  it("asks MFA users for an unused code without claiming to disable their authenticator", () => {
    const html = renderToStaticMarkup(<SecurityControls mfaEnabled />);
    expect(html).toContain('autoComplete="one-time-code"');
    expect(html).toContain("Wait for it to change");
    expect(html).toContain('pattern="[0-9]{6}"');
  });
});
