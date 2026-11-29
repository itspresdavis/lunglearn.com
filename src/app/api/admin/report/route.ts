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
  if (
    !session ||
    !["admin", "editor", "reviewer"].includes(session.user.role)
  ) {
    return NextResponse.json(
      { error: "Editorial access required." },
      { status: 403 },
    );
  }
  const parsed = await readBody(request, schemas.report);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  if (!body?.id)
    return NextResponse.json(
      { error: "A report id is required." },
      { status: 400 },
    );
  const result = await getStore().resolveReport(body.id, session.user.id);
  if ("error" in result)
    return NextResponse.json({ error: result.error }, { status: 404 });
  return NextResponse.json({ ok: true });
});
