import { postJson } from "@/lib/client-api";

/** A successful HTTP status alone does not confirm that a report was saved. */
export async function submitCorrection(href: string, message: string) {
  const result = await postJson("/api/reports", { href, message });
  if (result.ok && result.confirmed) return { ok: true as const };
  return {
    ok: false as const,
    error: result.error || "The report was not confirmed. Please try again.",
  };
}
