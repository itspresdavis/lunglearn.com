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
    (session.user.role !== "admin" && session.user.role !== "reviewer")
  ) {
    return NextResponse.json(
      { error: "Reviewer access required." },
      { status: 403 },
    );
  }
  const parsed = await readBody(request, schemas.verificationDecision);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  if (
    !body?.verificationId ||
    (body.decision !== "approved" && body.decision !== "rejected")
  ) {
    return NextResponse.json(
      { error: "A decision is required." },
      { status: 400 },
    );
  }
  const result = await getStore().decideVerification({
    reviewerId: session.user.id,
    verificationId: body.verificationId,
    decision: body.decision,
    enrollmentStart: body.enrollmentStart,
    enrollmentEnd: body.enrollmentEnd,
    evidenceHasDates: Boolean(body.evidenceHasDates),
  });
  if ("error" in result)
    return NextResponse.json({ error: result.error }, { status: 400 });
  await getStore().purgeVerificationFiles();
  return NextResponse.json({ ok: true });
});
