import { createHmac } from "node:crypto";
import { apiHandler } from "@/server/api-handler";
import { readBody } from "@/server/request-body";
import { schemas } from "@/server/request-schemas";
import { NextResponse } from "next/server";
import { clientIp, sameOrigin } from "@/lib/http";
import { correctionSource, hasContactDetails } from "@/lib/corrections";
import { correctionIntakeSecret } from "@/server/correction-configuration";
import { getStore } from "@/server/runtime-store";

export const POST = apiHandler(async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-site request rejected." },
      { status: 403 },
    );
  const secret = correctionIntakeSecret();
  if (!secret)
    return NextResponse.json(
      {
        error:
          "Online correction reporting is unavailable. Keep your description and try again later.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  const parsed = await readBody(request, schemas.reports);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  const source = correctionSource(body.href);
  if (!source) {
    return NextResponse.json(
      { error: "Use a LungLearn page path such as /atlas." },
      { status: 400 },
    );
  }
  if (hasContactDetails(body.message)) {
    return NextResponse.json(
      {
        error:
          "Remove email addresses and phone numbers before sending your report.",
      },
      { status: 400 },
    );
  }
  const networkKey = createHmac("sha256", secret)
    .update(clientIp(request))
    .digest("hex");
  const result = await getStore().submitReport({
    ...body,
    // Query strings and fragments can carry user-entered text.
    href: source,
    rateKey: `report:${networkKey}`,
  });
  if ("error" in result)
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  return NextResponse.json({ ok: true, receipt: result.receipt });
});
