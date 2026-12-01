import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/http";

/** Free access needs no enrollment documents. Existing evidence is retained privately. */
export async function POST(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-site request rejected." },
      { status: 403, headers },
    );
  return NextResponse.json(
    {
      error:
        "Enrollment documents are not accepted or required for free access.",
    },
    { status: 410, headers },
  );
}
