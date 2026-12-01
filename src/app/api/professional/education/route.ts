import { NextResponse } from "next/server";
import { ceActionSchema, ceCsv } from "@/lib/continuing-education";
import { currentSession } from "@/lib/session";
import { sameOrigin } from "@/lib/http";
import { apiHandler } from "@/server/api-handler";
import { readBody } from "@/server/request-body";
import { getStore } from "@/server/runtime-store";
import { professionalOrganizerAvailable } from "@/server/professional-availability";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
const error = (message: string, status: number) =>
  NextResponse.json({ error: message }, { status, headers });
export const GET = apiHandler(async function GET(request: Request) {
  if (!professionalOrganizerAvailable())
    return error(
      "The organizer is not available in this environment yet.",
      503,
    );
  const session = await currentSession();
  if (!session) return error("Sign in to view your learning records.", 401);
  const store = getStore();
  if (!(await store.consumeRate(`ceu-read:${session.user.id}`, 60, 60_000)))
    return error("Please wait a minute before requesting more records.", 429);
  const records = await store.continuingEducationFor(session.user.id);
  const format = new URL(request.url).searchParams.get("format");
  // Read and export only the signed-in user’s records.
  if (format === "csv")
    return new Response("\uFEFF" + ceCsv(records.entries), {
      headers: {
        ...headers,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          'attachment; filename="lunglearn-continuing-education.csv"',
      },
    });
  if (format === "json")
    return NextResponse.json(
      { ...records, exportedAt: new Date().toISOString(), schemaVersion: 1 },
      {
        headers: {
          ...headers,
          "Content-Disposition":
            'attachment; filename="lunglearn-continuing-education.json"',
        },
      },
    );
  return NextResponse.json(records, { headers });
});
export const POST = apiHandler(async function POST(request: Request) {
  if (!sameOrigin(request)) return error("Cross-site request rejected.", 403);
  if (!professionalOrganizerAvailable())
    return error(
      "The organizer is not available in this environment yet.",
      503,
    );
  const session = await currentSession();
  if (!session) return error("Sign in to manage your learning records.", 401);
  const parsed = await readBody(request, ceActionSchema);
  if (parsed.response) return parsed.response;
  const action = parsed.data;
  // All signed-in users can manage their own records. Payment is never required.
  const store = getStore();
  if (!(await store.consumeRate(`ceu-write:${session.user.id}`, 60, 60_000)))
    return error("Save limit reached. Please wait a minute.", 429);
  const result = await store.changeContinuingEducation(session.user.id, action);
  if ("error" in result) return error(result.error, result.status);
  return NextResponse.json(result, { headers });
});
