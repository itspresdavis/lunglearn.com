import { apiHandler } from "@/server/api-handler";
import { readBody } from "@/server/request-body";
import { schemas } from "@/server/request-schemas";
import { NextResponse } from "next/server";
import { queryCatalog } from "@/lib/catalog";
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
    return NextResponse.json(
      { error: "Sign in to use the tutor." },
      { status: 401 },
    );
  const parsed = await readBody(request, schemas.tutor);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  const question = body?.question?.trim() ?? "";
  if (question.length < 8)
    return NextResponse.json(
      { error: "Ask a longer question." },
      { status: 400 },
    );
  const store = getStore();
  if (
    !(await store.consumeRate(`tutor:${session.user.id}`, 20, 60 * 60 * 1000))
  ) {
    return NextResponse.json(
      { error: "Tutor limit reached for this hour." },
      { status: 429 },
    );
  }
  const hits = queryCatalog(question).slice(0, 5);
  const passages = hits.map((hit) => ({
    title: hit.title,
    href: hit.href,
    type: hit.type,
  }));
  // Do not send learner text to third parties or generate clinical answers from
  // titles alone. A reviewed passage corpus is required before enabling generation.
  return NextResponse.json({
    mode: "retrieval",
    answer:
      "These are matching LungLearn resources, not a clinical answer. Check each resource’s review status and official sources. Do not enter personal medical information.",
    passages,
  });
});
