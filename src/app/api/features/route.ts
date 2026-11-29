import { accountsAvailable } from "@/server/runtime-store";

export const dynamic = "force-dynamic";
/** Public configuration only. This is not a database health check or a session endpoint. */
export function GET() {
  return Response.json(
    { accounts: accountsAvailable() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
