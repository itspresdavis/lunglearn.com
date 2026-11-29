import { apiHandler } from "@/server/api-handler";
import { NextResponse } from "next/server";
import { queryCatalog } from "@/lib/catalog";

export const GET = apiHandler(async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? "";
  return NextResponse.json(
    { results: queryCatalog(query).slice(0, 20) },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
});
