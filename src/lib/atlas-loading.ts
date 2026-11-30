/** Abort network work on unmount or timeout; parsing remains owned by the scene. */
export async function loadAtlasBytes(
  url: string,
  signal: AbortSignal,
  timeoutMs = 45_000,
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
    return await response.arrayBuffer();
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
