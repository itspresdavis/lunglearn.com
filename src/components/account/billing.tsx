"use client";
import { useState } from "react";
import { postJson } from "@/lib/client-api";
import type { PaidPlanId } from "@/lib/entitlements";

function BillingButton({
  portal = false,
  plan = "student_plus",
}: {
  portal?: boolean;
  plan?: PaidPlanId;
}) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function start() {
    if (pending) return;
    setPending(true);
    setMessage("");
    const data = await postJson(
      portal ? "/api/billing/portal" : "/api/billing/checkout",
      portal ? {} : { plan },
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
            : `Try ${plan === "student_plus" ? "Student Plus" : "Professional Plus"} test checkout`}
      </button>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
export function CheckoutButtons({
  plan = "student_plus",
}: {
  plan?: PaidPlanId;
}) {
  return <BillingButton plan={plan} />;
}
export function PortalButton() {
  return <BillingButton portal />;
}
