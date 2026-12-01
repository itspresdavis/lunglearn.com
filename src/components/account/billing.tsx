"use client";
import { useState } from "react";
import { postJson } from "@/lib/client-api";

export function PortalButton() {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function start() {
    if (pending) return;
    setPending(true);
    setMessage("");
    const data = await postJson("/api/billing/portal", {});
    if (data.url) {
      try {
        const url = new URL(data.url);
        if (
          url.protocol === "https:" &&
          url.hostname === "billing.stripe.com"
        ) {
          window.location.assign(url.href);
          return;
        }
      } catch {
        /* A malformed redirect is treated as a failed checkout. */
      }
    }
    setMessage(data.error || "Billing did not open. No change was made.");
    setPending(false);
  }
  return (
    <div>
      <button type="button" className="btn" disabled={pending} onClick={start}>
        {pending ? "Opening…" : "Manage previous test billing record"}
      </button>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
