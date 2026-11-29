import { NextResponse } from "next/server";
/** Retired endpoint. Historical consent records are retained without changes. */
export async function POST() {
  return NextResponse.json(
    {
      error:
        "Legacy price-change consent is no longer offered. No billing changes were made.",
    },
    { status: 410 },
  );
}
