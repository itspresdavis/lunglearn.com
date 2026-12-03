export async function postJson(url: string, body: unknown) {
  try {
    const response = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(20_000),
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => ({}))) as {
      error?: string;
      url?: string;
      ok?: boolean;
      mfaRequired?: boolean;
      challenge?: string;
      receipt?: string;
      added?: number;
      skipped?: number;
      card?: { dueOn: string };
    };
    return {
      ok: response.ok,
      confirmed: data.ok === true,
      status: response.status,
      card: data.card,
      url: data.url,
      error: data.error,
      mfaRequired: data.mfaRequired,
      challenge: data.challenge,
      receipt: data.receipt,
      added: data.added,
      skipped: data.skipped,
    };
  } catch {
    return {
      ok: false,
      error: "Unable to connect. Check your connection and try again.",
    };
  }
}
