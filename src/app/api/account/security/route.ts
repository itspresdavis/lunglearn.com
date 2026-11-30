import { NextResponse } from "next/server";
import { accountSecuritySchema } from "@/lib/account-security";
import { sameOrigin } from "@/lib/http";
import {
  currentSession,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/session";
import { apiHandler } from "@/server/api-handler";
import { readBody } from "@/server/request-body";
import { accountsAvailable, getStore } from "@/server/runtime-store";

const headers = { "Cache-Control": "private, no-store" };
export const POST = apiHandler(async function accountSecurity(
  request: Request,
) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-site request rejected." },
      { status: 403, headers },
    );
  if (!accountsAvailable())
    return NextResponse.json(
      {
        error: "Account security is unavailable until accounts are configured.",
      },
      { status: 503, headers },
    );
  const session = await currentSession();
  if (!session)
    return NextResponse.json(
      { error: "Sign in to manage account security." },
      { status: 401, headers },
    );
  const parsed = await readBody(request, accountSecuritySchema);
  if (parsed.response) {
    parsed.response.headers.set("Cache-Control", headers["Cache-Control"]);
    return parsed.response;
  }
  // The store revalidates the token under the same lock as the credential change.
  const result = await getStore().secureAccount(session.token, parsed.data);
  if ("error" in result)
    return NextResponse.json(
      { error: result.error },
      { status: result.status, headers },
    );
  const response = NextResponse.json({ ok: true }, { headers });
  response.cookies.set(SESSION_COOKIE, "", {
    ...sessionCookieOptions(),
    maxAge: 0,
  });
  return response;
});
