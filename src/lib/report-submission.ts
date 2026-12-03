import { postJson } from "@/lib/client-api";
import type { CorrectionCategory } from "@/lib/corrections";

/** The draft ID confirms which report was saved, including an acknowledged retry. */
export async function submitCorrection(draft: {
  id: string;
  href: string;
  category: CorrectionCategory;
  message: string;
}) {
  const result = await postJson("/api/reports", draft);
  if (result.ok && result.confirmed && result.receipt === draft.id)
    return { ok: true as const, receipt: result.receipt };
  return {
    ok: false as const,
    error: result.error || "The report was not confirmed. Please try again.",
  };
}
