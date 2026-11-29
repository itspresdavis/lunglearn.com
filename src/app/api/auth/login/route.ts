import { apiHandler } from "@/server/api-handler";
import { readBody } from "@/server/request-body";
import { schemas } from "@/server/request-schemas";
import { NextResponse } from "next/server";
import { clientIp, sameOrigin } from "@/lib/http";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { getStore } from "@/server/runtime-store";

export const POST = apiHandler(async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-site request rejected." },
      { status: 403 },
    );
  const parsed = await readBody(request, schemas.login);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  const store = getStore();
  const ip = clientIp(request);
  if (
    typeof body?.challenge === "string" &&
    typeof body.code === "string" &&
    body.challenge.length <= 128 &&
    body.code.length === 6
  ) {
    const result = await store.completeMfaLogin({
      challenge: body.challenge,
      code: body.code,
      ip,
    });
    if ("error" in result)
      return NextResponse.json(
        { error: result.error },
        { status: "status" in result ? result.status : 401 },
      );
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, result.token, sessionCookieOptions());
    return response;
  }
  if (
    typeof body?.email !== "string" ||
    typeof body.password !== "string" ||
    body.email.length > 254 ||
    body.password.length > 256 ||
    !body.email ||
    !body.password
  )
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 },
    );
  const result = await store.login({
    email: body.email,
    password: body.password,
    ip,
  });
  if ("error" in result)
    return NextResponse.json(
      { error: result.error },
      { status: "status" in result ? result.status : 401 },
    );
  if ("mfaRequired" in result)
    return NextResponse.json({
      mfaRequired: true,
      challenge: result.challenge,
    });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, result.token, sessionCookieOptions());
  return response;
});
