/** Shared by edge middleware and server rendering; never returns secret values. */
export function productionAccountsConfigured(): boolean {
  let databaseUrlValid = false;
  try {
    const url = new URL(process.env.DATABASE_URL ?? "");
    databaseUrlValid =
      (url.protocol === "postgres:" || url.protocol === "postgresql:") &&
      Boolean(url.hostname);
  } catch {
    // Invalid or absent configuration must not expose accounts.
  }
  return Boolean(
    databaseUrlValid &&
    (process.env.SESSION_SECRET?.length ?? 0) >= 32 &&
    /^[A-Za-z0-9+/]{43}=$/.test(process.env.APP_ENCRYPTION_KEY ?? ""),
  );
}

/** Explicit release gate, not a database or account-lifecycle health check. */
export function productionAccountsEnabled(): boolean {
  return (
    process.env.ACCOUNTS_ENABLED === "true" && productionAccountsConfigured()
  );
}
