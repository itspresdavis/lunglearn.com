import { apiHandler } from "@/server/api-handler";
import { readBody } from "@/server/request-body";
import { schemas } from "@/server/request-schemas";
import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/http";
import { currentSession } from "@/lib/session";
import { getStore } from "@/server/runtime-store";

export const POST = apiHandler(async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-site request rejected." },
      { status: 403 },
    );
  const session = await currentSession();
  if (!session)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (session.user.mfaEnabled && !session.mfa)
    return NextResponse.json(
      { error: "Sign in with your current authenticator before changing it." },
      { status: 403 },
    );
  const parsed = await readBody(request, schemas.mfa);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  const store = getStore();
  if (body?.action === "begin") {
    const started = await store.beginMfa(session.user.id);
    if ("error" in started)
      return NextResponse.json({ error: started.error }, { status: 400 });
    return NextResponse.json({ otpauth: started.otpauth });
  }
  if (body?.action === "confirm" && body.code) {
    const confirmed = await store.confirmMfa(
      session.user.id,
      body.code,
      session.token,
    );
    if ("error" in confirmed)
      return NextResponse.json({ error: confirmed.error }, { status: 400 });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json(
    { error: "Unknown authenticator action." },
    { status: 400 },
  );
});
