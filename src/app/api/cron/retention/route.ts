import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { apiHandler } from "@/server/api-handler";
import { getStore } from "@/server/runtime-store";

/** Disabled until retention policy and operational scheduling are approved. */
export const GET = apiHandler(async function retention(request: Request) {
  const secret = process.env.CRON_SECRET;
  const supplied = request.headers.get("authorization") ?? "";
  const hash = (value: string) => createHash("sha256").update(value).digest();
  if (
    !secret ||
    secret.length < 32 ||
    !timingSafeEqual(hash(supplied), hash(`Bearer ${secret}`))
  )
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (process.env.RETENTION_ENABLED !== "true")
    return NextResponse.json(
      { error: "Retention is disabled pending operator approval." },
      { status: 503 },
    );
  const result = await getStore().purgeVerificationFiles();
  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
});
