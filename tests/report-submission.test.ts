import { afterEach, describe, expect, it, vi } from "vitest";
import { submitCorrection } from "@/lib/report-submission";

afterEach(() => vi.unstubAllGlobals());

const draft = {
  id: "639fb64d-85fb-446b-a064-278178c27a41",
  href: "/atlas",
  category: "accuracy",
  message: "Please check this section.",
} as const;

describe("correction submission confirmation", () => {
  it("requires the saved receipt for the original draft and sends it again on retry", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("service page", { status: 200 }))
      .mockResolvedValueOnce(Response.json({ ok: false }))
      .mockResolvedValueOnce(Response.json({ ok: true, receipt: "different" }))
      .mockResolvedValueOnce(Response.json({ ok: true, receipt: draft.id }));
    vi.stubGlobal("fetch", fetch);
    for (let attempt = 0; attempt < 3; attempt += 1)
      expect(await submitCorrection(draft)).toMatchObject({ ok: false });
    expect(await submitCorrection(draft)).toEqual({
      ok: true,
      receipt: draft.id,
    });
    expect(
      fetch.mock.calls.map(([, options]) => JSON.parse(options.body)),
    ).toEqual(Array.from({ length: 4 }, () => draft));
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
    expect(await submitCorrection(draft)).toEqual({
      ok: false,
      error: "Try later.",
    });
  });
});
