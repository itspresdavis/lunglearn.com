import {
  productionAccountsConfigured,
  productionAccountsEnabled,
} from "@/lib/account-configuration";
import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  // Existing operational endpoints have their own signature/secret and feature
  // checks. Keep them independent of the public account release gate so a
  // future account pause does not silently stop configured reconciliation or
  // an explicitly approved retention job.
  const operationalEndpoint =
    pathname === "/api/stripe/webhook" || pathname === "/api/cron/retention";
  if (
    pathname.startsWith("/api/") &&
    pathname !== "/api/search" &&
    pathname !== "/api/features" &&
    // Reviewed video metadata uses only the public editorial catalog.
    pathname !== "/api/lesson-video" &&
    // Correction endpoints enforce their own database, monitoring and intake gates.
    pathname !== "/api/reports" &&
    pathname !== "/api/ops/corrections" &&
    // Closed launch endpoints return their own 410 without account/database work.
    pathname !== "/api/billing/checkout" &&
    pathname !== "/api/verification" &&
    (process.env.VERCEL || process.env.NODE_ENV === "production") &&
    !(operationalEndpoint
      ? productionAccountsConfigured()
      : productionAccountsEnabled())
  ) {
    return NextResponse.json(
      {
        error:
          "Accounts and saved work are not available yet. The public library is open.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (
    request.nextUrl.pathname.startsWith("/admin") &&
    !request.cookies.get("ll_session")?.value
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  const response = NextResponse.next();
  if (pathname.startsWith("/api/") && pathname !== "/api/search")
    response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/admin/:path*", "/api/:path*"] };
