import { afterEach, describe, expect, it, vi } from "vitest";
import { submitCorrection } from "@/lib/report-submission";

afterEach(() => vi.unstubAllGlobals());

describe("correction submission confirmation", () => {
  it("only confirms a report when the service explicitly acknowledges it", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response("service page", { status: 200 }))
        .mockResolvedValueOnce(Response.json({ ok: false }))
        .mockResolvedValueOnce(Response.json({ ok: true })),
    );
    expect(
      await submitCorrection("/atlas", "Please check this section"),
    ).toMatchObject({ ok: false });
    expect(
      await submitCorrection("/atlas", "Please check this section"),
    ).toMatchObject({ ok: false });
    expect(
      await submitCorrection("/atlas", "Please check this section"),
    ).toEqual({ ok: true });
  });

  it("keeps a useful service error when the report was not saved", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json({ error: "Try later." }, { status: 503 }),
        ),
    );
    expect(
      await submitCorrection("/atlas", "Please check this section"),
    ).toEqual({ ok: false, error: "Try later." });
  });
});
