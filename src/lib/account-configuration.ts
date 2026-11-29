/** Shared by edge middleware and server rendering; never returns secret values. */
export function productionAccountsConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URL &&
    (process.env.SESSION_SECRET?.length ?? 0) >= 32 &&
    /^[A-Za-z0-9+/]{43}=$/.test(process.env.APP_ENCRYPTION_KEY ?? ""),
  );
}
