import { afterEach, describe, expect, it, vi } from "vitest";
import { loadAtlasBytes } from "@/lib/atlas-loading";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
describe("atlas download lifecycle", () => {
  it("returns the binary model and rejects non-success responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(new Uint8Array([1, 2, 3])))
        .mockResolvedValueOnce(new Response("missing", { status: 404 })),
    );
    expect(
      new Uint8Array(
        await loadAtlasBytes("/model.glb", new AbortController().signal),
      ),
    ).toEqual(new Uint8Array([1, 2, 3]));
    await expect(
      loadAtlasBytes("/missing.glb", new AbortController().signal),
    ).rejects.toThrow("could not be downloaded");
  });
  function hangingFetch() {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_url, options: RequestInit) =>
          new Promise((_resolve, reject) => {
            options.signal?.addEventListener("abort", () =>
              reject(new DOMException("Aborted", "AbortError")),
            );
          }),
      ),
    );
  }
  it("ends a stalled download with an actionable timeout", async () => {
    vi.useFakeTimers();
    hangingFetch();
    const result = expect(
      loadAtlasBytes("/model.glb", new AbortController().signal, 100),
    ).rejects.toThrow("timed out");
    await vi.advanceTimersByTimeAsync(100);
    await result;
    expect(vi.getTimerCount()).toBe(0);
  });
  it("cancels network work when the scene unmounts without misreporting a timeout", async () => {
    vi.useFakeTimers();
    hangingFetch();
    const owner = new AbortController();
    const result = expect(
      loadAtlasBytes("/model.glb", owner.signal),
    ).rejects.toMatchObject({ name: "AbortError" });
    owner.abort();
    await result;
    expect(vi.getTimerCount()).toBe(0);
  });
});
