/** Abort network work on unmount or timeout; parsing remains owned by the scene. */
export async function loadAtlasBytes(
  url: string,
  signal: AbortSignal,
  timeoutMs = 45_000,
  onProgress?: (downloadedBytes: number, totalBytes?: number) => void,
): Promise<ArrayBuffer> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.addEventListener("abort", abort, { once: true });
  if (signal.aborted) controller.abort();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok)
      throw new Error("The anatomy model could not be downloaded.");
    if (!onProgress || !response.body) return await response.arrayBuffer();
    const declared = Number(response.headers.get("content-length"));
    const total =
      declared > 0 && !response.headers.get("content-encoding")
        ? declared
        : undefined;
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let downloaded = 0;
    try {
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        chunks.push(part.value);
        downloaded += part.value.byteLength;
        onProgress(downloaded, total);
      }
    } finally {
      reader.releaseLock();
    }
    const result = new Uint8Array(downloaded);
    let offset = 0;
    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return result.buffer;
  } catch (error) {
    if (timedOut)
      throw new Error(
        "The model download timed out. Check your connection and retry, or read the anatomy records.",
      );
    throw error;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", abort);
  }
}
