import { apiHandler } from "@/server/api-handler";
import { readBody } from "@/server/request-body";
import { schemas } from "@/server/request-schemas";
import { NextResponse } from "next/server";
import { clientIp, sameOrigin } from "@/lib/http";
import { internalLearningUrl } from "@/lib/topic-navigation";
import { currentSession } from "@/lib/session";
import { getStore } from "@/server/runtime-store";

export const POST = apiHandler(async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-site request rejected." },
      { status: 403 },
    );
  const parsed = await readBody(request, schemas.reports);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  const source = internalLearningUrl(body.href);
  if (
    !source ||
    source.pathname.length > 300 ||
    !body.message ||
    body.message.trim().length < 12
  ) {
    return NextResponse.json(
      { error: "Name the page and describe the problem in a sentence." },
      { status: 400 },
    );
  }
  const session = await currentSession();
  const store = getStore();
  if (
    !(await store.consumeRate(`report:${clientIp(request)}`, 8, 60 * 60 * 1000))
  ) {
    return NextResponse.json(
      { error: "Too many reports from this network. Wait and try again." },
      { status: 429 },
    );
  }
  await store.addReport({
    // Strip query strings and fragments even for requests that bypass the UI.
    href: source.pathname,
    message: body.message.slice(0, 4000),
    userId: session?.user.id ?? null,
  });
  return NextResponse.json({ ok: true });
});
