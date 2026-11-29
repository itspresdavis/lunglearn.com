import { readBody } from "@/server/request-body";
import { schemas } from "@/server/request-schemas";
import { apiHandler } from "@/server/api-handler";
import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/http";
import { currentSession } from "@/lib/session";
import { sniffUpload } from "@/server/crypto";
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
  const parsed = await readBody(request, schemas.verificationFile);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  if (!body?.verificationId)
    return NextResponse.json(
      { error: "A verification record is required." },
      { status: 400 },
    );
  const issued = await getStore().issueFileToken({
    reviewerId: session.user.id,
    verificationId: body.verificationId,
    mfa: session.mfa,
  });
  if ("error" in issued)
    return NextResponse.json({ error: issued.error }, { status: 403 });
  return NextResponse.json({
    url: `/api/verification/file?token=${issued.token}`,
    expiresAt: issued.expiresAt,
  });
});

export const GET = apiHandler(async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const file = await getStore().readVerificationFile(token);
  if ("error" in file)
    return NextResponse.json({ error: file.error }, { status: 403 });
  const sniffed = sniffUpload(file.bytes);
  if (!sniffed)
    return NextResponse.json(
      { error: "The file is not a JPEG, PNG, or PDF." },
      { status: 403 },
    );
  const type =
    sniffed === "pdf"
      ? "application/pdf"
      : sniffed === "png"
        ? "image/png"
        : "image/jpeg";
  return new NextResponse(Buffer.from(file.bytes), {
    headers: {
      "content-type": type,
      "cache-control": "no-store",
      "content-disposition": `attachment; filename="verification.${sniffed === "jpeg" ? "jpg" : sniffed}"`,
      "x-content-type-options": "nosniff",
    },
  });
});
