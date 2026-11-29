import { apiHandler } from "@/server/api-handler";
import { readBody } from "@/server/request-body";
import { schemas } from "@/server/request-schemas";
import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/http";
import { currentSession } from "@/lib/session";
import { getStore } from "@/server/runtime-store";

export const GET = apiHandler(async function GET() {
  const session = await currentSession();
  if (!session)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const store = getStore();
  const classrooms = await store.classroomsFor(session.user.id);
  return NextResponse.json({
    classrooms: await Promise.all(
      classrooms.map(async (room) => ({
        id: room.id,
        name: room.name,
        code: room.ownerId === session.user.id ? room.code : undefined,
        assignments: await store.assignmentsForClassroom(room.id),
        enrollments: (await store.enrollmentsFor(room.id)).length,
      })),
    ),
  });
});

export const POST = apiHandler(async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-site request rejected." },
      { status: 403 },
    );
  const session = await currentSession();
  if (!session)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const parsed = await readBody(request, schemas.educators);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  const store = getStore();
  if (body?.action === "create" && body.name) {
    const room = await store.createClassroom(
      session.user.id,
      body.name.slice(0, 120),
    );
    return NextResponse.json({ ok: true, room });
  }
  if (body?.action === "join" && body.code) {
    const result = await store.joinClassroom(session.user.id, body.code);
    if ("error" in result)
      return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true });
  }
  if (
    body?.action === "assign" &&
    body.classroomId &&
    body.title &&
    body.href?.startsWith("/")
  ) {
    const result = await store.createAssignment(
      session.user.id,
      body.classroomId,
      body.title.slice(0, 160),
      body.href,
      body.dueOn || null,
    );
    if ("error" in result)
      return NextResponse.json({ error: result.error }, { status: 403 });
    return NextResponse.json({ ok: true });
  }
  if (body?.action === "inquiry" && body.organization && body.email) {
    await store.addInquiry({
      organization: body.organization.slice(0, 160),
      email: body.email.slice(0, 160),
      seats: Math.max(1, Math.min(5000, Number(body.seats) || 1)),
      note: (body.note ?? "").slice(0, 2000),
    });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json(
    { error: "Unknown educator action." },
    { status: 400 },
  );
});
