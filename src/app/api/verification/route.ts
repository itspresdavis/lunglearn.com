import { apiHandler } from "@/server/api-handler";
import { readBody, limitedBody } from "@/server/request-body";
import { schemas } from "@/server/request-schemas";
import { NextResponse } from "next/server";
import { clientIp, sameOrigin } from "@/lib/http";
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
  if (session.subscription?.plan !== "student")
    return NextResponse.json(
      {
        error:
          "Enrollment documents are not required for free access or Student Plus.",
      },
      { status: 410 },
    );
  const type = request.headers.get("content-type") ?? "";
  const store = getStore();
  if (type.includes("application/json")) {
    const parsed = await readBody(request, schemas.attestation);
    if (parsed.response) return parsed.response;
    const body = parsed.data;
    if (!body)
      return NextResponse.json(
        { error: "The attestation was empty." },
        { status: 400 },
      );
    const result = await store.submitAttestation({
      userId: session.user.id,
      institution: body.institution ?? "",
      email: body.email ?? "",
      start: body.start ?? "",
      end: body.end ?? "",
    });
    if ("error" in result)
      return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true, id: result.id });
  }
  let form: FormData;
  try {
    const bytes = await limitedBody(request, 5_100_000);
    form = await new Response(bytes, {
      headers: { "content-type": type },
    }).formData();
  } catch {
    return NextResponse.json(
      { error: "Upload a valid file smaller than 5 MB." },
      { status: 400 },
    );
  }
  const file = form.get("file");
  if (!(file instanceof File))
    return NextResponse.json(
      { error: "Choose a JPEG, PNG, or PDF." },
      { status: 400 },
    );
  if (file.size > 5_000_000)
    return NextResponse.json(
      { error: "The file is larger than 5 MB." },
      { status: 400 },
    );
  const bytes = new Uint8Array(await file.arrayBuffer());
  const result = await store.submitDocument({
    userId: session.user.id,
    bytes,
    ip: clientIp(request),
  });
  if ("error" in result)
    return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true, id: result.id });
});
