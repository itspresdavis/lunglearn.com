import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/http";

/** New subscriptions are closed during the free launch, including test checkout. */
export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-site request rejected." },
      { status: 403, headers },
    );
  return NextResponse.json(
    {
      error: "LungLearn is free. New subscriptions are not being offered.",
      code: "free_access",
    },
    { status: 410, headers },
  );
}
