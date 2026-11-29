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
  const parsed = await readBody(request, schemas.consent);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  if (!body?.consent)
    return NextResponse.json(
      { error: "Consent has to be explicit." },
      { status: 400 },
    );
  const result = await getStore().consentToStandardPrice(
    session.user.id,
    new Date().toISOString(),
  );
  if ("error" in result)
    return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
});
