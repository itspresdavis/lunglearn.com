"use client";
import { useState } from "react";
import { postJson } from "@/lib/client-api";

function BillingButton({ portal = false }: { portal?: boolean }) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function start() {
    if (pending) return;
    setPending(true);
    setMessage("");
    const data = await postJson(
      portal ? "/api/billing/portal" : "/api/billing/checkout",
      portal ? {} : { plan: "student_plus" },
    );
    if (data.url) {
      try {
        const url = new URL(data.url);
        if (
          url.protocol === "https:" &&
          ["checkout.stripe.com", "billing.stripe.com"].includes(url.hostname)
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
        {pending
          ? "Opening…"
          : portal
            ? "Manage test subscription"
            : "Try Student Plus test checkout"}
      </button>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
export function CheckoutButtons() {
  return <BillingButton />;
}
export function PortalButton() {
  return <BillingButton portal />;
}
