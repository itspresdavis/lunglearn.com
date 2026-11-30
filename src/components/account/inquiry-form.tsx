"use client";

import { useState } from "react";
import { postJson } from "@/lib/client-api";
import { serializeInquiry } from "@/lib/inquiry-payload";
import Link from "next/link";

export function InquiryForm() {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending) return;
        const form = new FormData(event.currentTarget);
        setMessage("");
        setPending(true);
        const result = await postJson(
          "/api/educators",
          serializeInquiry(form),
        );
        setPending(false);
        setMessage(
          result.ok
            ? "Inquiry saved. This is not a quote and does not start a subscription."
            : result.status === 401
              ? "Sign in before submitting a school inquiry. If accounts are unavailable, institutional inquiries are not yet open."
              : (result.error ?? "The inquiry was not saved. Please try again."),
        );
      }}
    >
      <h2>Institutional licensing</h2>
      <p>
        Pricing is arranged per organization. There is no self-serve
        institutional checkout. An active account is required to submit an
        inquiry.
      </p>
      <label className="field">
        Organization
        <input name="organization" required maxLength={160} />
      </label>
      <label className="field">
        Email
        <input name="email" type="email" required maxLength={254} />
      </label>
      <label className="field">
        Seats
        <input
          name="seats"
          type="number"
          min={1}
          max={5000}
          step={1}
          defaultValue={25}
          required
        />
      </label>
      <label className="field">
        Note
        <textarea name="note" maxLength={2000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send inquiry"}
      </button>
      <p role="status" aria-live="polite">
        {message}
      </p>
      <p>
        <Link href="/sign-in">Sign in to submit an inquiry</Link>
      </p>
    </form>
  );
}
