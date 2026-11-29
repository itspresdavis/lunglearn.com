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
  if (!session || session.user.role !== "admin")
    return NextResponse.json(
      { error: "Admin access required." },
      { status: 403 },
    );
  const parsed = await readBody(request, schemas.expense);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  if (
    !body?.category ||
    typeof body.cents !== "number" ||
    !Number.isFinite(body.cents) ||
    body.cents < 0 ||
    body.cents > 100_000_000_00
  ) {
    return NextResponse.json(
      { error: "Category and a real amount in cents are required." },
      { status: 400 },
    );
  }
  await getStore().setExpense(
    body.category.slice(0, 80),
    Math.round(body.cents),
    (body.note ?? "").slice(0, 300),
    Boolean(body.actual),
  );
  return NextResponse.json({ ok: true });
});
