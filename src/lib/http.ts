export function sameOrigin(request: Request): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const source = new URL(origin);
    const target = new URL(request.url);
    // Next.js may normalize its internal URL to localhost behind a proxy.
    // Browsers control neither Host nor the deployment's HTTPS scheme.
    const host = request.headers.get("host") ?? target.host;
    const protocol =
      process.env.VERCEL && process.env.NODE_ENV === "production"
        ? "https:"
        : target.protocol;
    return source.host === host && source.protocol === protocol;
  } catch {
    return false;
  }
}

export function safeNext(value: string | string[] | null | undefined): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\x00-\x20]/.test(value) ||
    value.includes("://")
  )
    return "/learn";
  return value;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim().slice(0, 64);
  return "local";
}
