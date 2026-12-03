import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  productionAccountsConfigured,
  productionAccountsEnabled,
} from "@/lib/account-configuration";
import { accountsAvailable } from "@/server/runtime-store";
import { middleware } from "@/middleware";

afterEach(() => vi.unstubAllEnvs());

function validConfiguration() {
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("DATABASE_URL", "postgres://fixture:fixture@localhost/fixture");
  vi.stubEnv("SESSION_SECRET", "a".repeat(32));
  vi.stubEnv("APP_ENCRYPTION_KEY", `${"A".repeat(43)}=`);
}

describe("production account release gate", () => {
  it("keeps configured production accounts and write APIs closed by default", () => {
    validConfiguration();
    vi.stubEnv("ACCOUNTS_ENABLED", "");
    expect(productionAccountsConfigured()).toBe(true);
    expect(productionAccountsEnabled()).toBe(false);
    expect(accountsAvailable()).toBe(false);
    expect(
      middleware(new NextRequest("https://lunglearn.com/api/study")).status,
    ).toBe(503);
    expect(
      middleware(
        new NextRequest("https://lunglearn.com/api/features"),
      ).headers.get("x-middleware-next"),
    ).toBe("1");
  });

  it("preserves configured, separately protected operational endpoints when accounts are disabled", () => {
    validConfiguration();
    vi.stubEnv("ACCOUNTS_ENABLED", "false");
    for (const path of ["/api/stripe/webhook", "/api/cron/retention"]) {
      expect(
        middleware(new NextRequest(`https://lunglearn.com${path}`)).headers.get(
          "x-middleware-next",
        ),
      ).toBe("1");
    }
    vi.stubEnv("DATABASE_URL", "");
    for (const path of ["/api/stripe/webhook", "/api/cron/retention"]) {
      expect(
        middleware(new NextRequest(`https://lunglearn.com${path}`)).status,
      ).toBe(503);
    }
  });

  it("leaves correction availability and owner authorization to their own routes", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ACCOUNTS_ENABLED", "false");
    vi.stubEnv("DATABASE_URL", "");
    for (const path of ["/api/reports", "/api/ops/corrections"])
      expect(
        middleware(new NextRequest(`https://lunglearn.com${path}`)).headers.get(
          "x-middleware-next",
        ),
      ).toBe("1");
  });

  it("lets the editorial catalog check lesson video availability without accounts or a database", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ACCOUNTS_ENABLED", "false");
    vi.stubEnv("DATABASE_URL", "");
    const response = middleware(
      new NextRequest("https://lunglearn.com/api/lesson-video"),
    );
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("cache-control")).toContain("no-store");
  });

  it("requires both the exact enable flag and required configuration", () => {
    validConfiguration();
    for (const value of ["TRUE", "1", "false", ""]) {
      vi.stubEnv("ACCOUNTS_ENABLED", value);
      expect(productionAccountsEnabled()).toBe(false);
    }
    vi.stubEnv("ACCOUNTS_ENABLED", "true");
    expect(productionAccountsEnabled()).toBe(true);
    expect(accountsAvailable()).toBe(true);
    expect(
      middleware(
        new NextRequest("https://lunglearn.com/api/study"),
      ).headers.get("x-middleware-next"),
    ).toBe("1");
    vi.stubEnv("DATABASE_URL", "");
    expect(productionAccountsEnabled()).toBe(false);
    expect(accountsAvailable()).toBe(false);
  });

  it.each(["not-a-url", "https://example.test/db", "postgres:///database"])(
    "rejects malformed or non-PostgreSQL URLs without exposing configuration",
    (value) => {
      validConfiguration();
      vi.stubEnv("ACCOUNTS_ENABLED", "true");
      vi.stubEnv("DATABASE_URL", value);
      expect(productionAccountsConfigured()).toBe(false);
      expect(productionAccountsEnabled()).toBe(false);
      const response = middleware(
        new NextRequest("https://lunglearn.com/api/study"),
      );
      expect(response.status).toBe(503);
    },
  );

  it("retains the isolated local-development experience", () => {
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ACCOUNTS_ENABLED", "false");
    vi.stubEnv("DATABASE_URL", "");
    expect(accountsAvailable()).toBe(true);
  });
});
