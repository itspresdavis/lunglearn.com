import { NextResponse } from "next/server";
import { z } from "zod";

/** Enforce a byte limit even when Content-Length is absent or inaccurate. */
export async function limitedBody(request: Request, limit: number) {
  const length = Number(request.headers.get("content-length"));
  if (Number.isFinite(length) && length > limit) throw new Error("body_limit");
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        throw new Error("body_limit");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const result = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}

export async function readBody<T extends z.ZodType>(
  request: Request,
  schema: T,
) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return {
      response: NextResponse.json(
        { error: "Use application/json." },
        { status: 415 },
      ),
    };
  }
  try {
    const bytes = await limitedBody(request, 128_000);
    const parsed = schema.safeParse(
      JSON.parse(new TextDecoder().decode(bytes)),
    );
    if (!parsed.success)
      return {
        response: NextResponse.json(
          {
            error: "Check the submitted fields.",
            fields: parsed.error.issues.map((issue) => ({
              field: issue.path.join("."),
              message: issue.message,
            })),
          },
          { status: 400 },
        ),
      };
    return { data: parsed.data };
  } catch (error) {
    const tooLarge = error instanceof Error && error.message === "body_limit";
    return {
      response: NextResponse.json(
        { error: tooLarge ? "The request is too large." : "Send valid JSON." },
        { status: tooLarge ? 413 : 400 },
      ),
    };
  }
}
