"use client";

import { useState } from "react";

export function InquiryForm() {
  const [message, setMessage] = useState("");
  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const response = await fetch("/api/educators", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            action: "inquiry",
            organization: form.get("organization"),
            email: form.get("email"),
            seats: form.get("seats"),
            note: form.get("note"),
          }),
        });
        setMessage(
          response.ok
            ? "The inquiry is saved. It is not a quote and it does not start a subscription."
            : "The inquiry was not saved.",
        );
      }}
    >
      <h2>Institutional licensing</h2>
      <p>
        Pricing is arranged per organization. There is no self-serve
        institutional checkout.
      </p>
      <label className="field">
        Organization
        <input name="organization" required />
      </label>
      <label className="field">
        Email
        <input name="email" type="email" required />
      </label>
      <label className="field">
        Seats
        <input name="seats" type="number" min={1} defaultValue={25} />
      </label>
      <label className="field">
        Note
        <textarea name="note" />
      </label>
      <button className="btn" type="submit">
        Send inquiry
      </button>
      {message ? <p>{message}</p> : null}
    </form>
  );
}
