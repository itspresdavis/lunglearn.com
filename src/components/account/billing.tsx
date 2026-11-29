"use client";

import { useState } from "react";

export function CheckoutButtons() {
  const [message, setMessage] = useState("");
  async function start(plan: "student" | "standard") {
    const response = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = (await response.json()) as { url?: string; error?: string };
    if (data.url) {
      window.location.href = data.url;
      return;
    }
    setMessage(data.error || "Checkout did not start.");
  }
  return (
    <div>
      <div className="toolbar">
        <button type="button" className="btn" onClick={() => start("student")}>
          Student checkout
        </button>
        <button type="button" className="btn" onClick={() => start("standard")}>
          Standard checkout
        </button>
      </div>
      {message ? <p className="banner">{message}</p> : null}
    </div>
  );
}

export function PortalButton() {
  const [message, setMessage] = useState("");
  return (
    <div>
      <button
        type="button"
        className="btn-quiet"
        onClick={async () => {
          const response = await fetch("/api/billing/portal", {
            method: "POST",
          });
          const data = (await response.json()) as {
            url?: string;
            error?: string;
          };
          if (data.url) window.location.href = data.url;
          else setMessage(data.error || "The billing portal is not available.");
        }}
      >
        Open billing portal
      </button>
      {message ? <p className="banner">{message}</p> : null}
    </div>
  );
}

export function ConsentButton() {
  const [message, setMessage] = useState("");
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        const response = await fetch("/api/billing/consent", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ consent: true }),
        });
        const data = (await response.json()) as { error?: string };
        setMessage(
          response.ok
            ? "Consent recorded. A future renewal may use the standard price after verification ends."
            : data.error || "Consent was not saved.",
        );
      }}
    >
      <label>
        <input type="checkbox" required /> I agree that, after student
        verification lapses, a renewal may be charged at $9.99 per month instead
        of ending.
      </label>
      <div className="toolbar">
        <button className="btn" type="submit">
          Record consent
        </button>
      </div>
      {message ? <p>{message}</p> : null}
    </form>
  );
}
