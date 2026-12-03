import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/http";
import { apiHandler } from "@/server/api-handler";
import { correctionReviewSecret } from "@/server/correction-configuration";
import { readBody } from "@/server/request-body";
import { schemas } from "@/server/request-schemas";
import { getStore } from "@/server/runtime-store";

const headers = { "Cache-Control": "private, no-store" };

function authorize(request: Request) {
  const secret = correctionReviewSecret();
  if (!secret)
    return NextResponse.json(
      { error: "Correction review is unavailable." },
      { status: 503, headers },
    );
  const authorization = request.headers.get("authorization") ?? "";
  const digest = (value: string) => createHash("sha256").update(value).digest();
  if (!timingSafeEqual(digest(authorization), digest(`Bearer ${secret}`)))
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers },
    );
}

export const GET = apiHandler(async function correctionQueue(request: Request) {
  const denial = authorize(request);
  if (denial) return denial;
  const reports = await getStore().listReports("open");
  return NextResponse.json(
    {
      reports: reports.map(({ id, at, href, message, category }) => ({
        id,
        at,
        href,
        message,
        category: category ?? "other",
      })),
    },
    { headers },
  );
});

export const POST = apiHandler(async function closeCorrection(
  request: Request,
) {
  const denial = authorize(request);
  if (denial) return denial;
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-site request rejected." },
      { status: 403, headers },
    );
  const parsed = await readBody(request, schemas.report);
  if (parsed.response) return parsed.response;
  const result = await getStore().resolveReport(parsed.data.id, null);
  if ("error" in result)
    return NextResponse.json({ error: result.error }, { status: 404, headers });
  return NextResponse.json({ ok: true }, { headers });
});
