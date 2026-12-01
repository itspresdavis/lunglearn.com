"use client";

import { useState } from "react";
import { postJson } from "@/lib/client-api";
import { serializeInquiry } from "@/lib/inquiry-payload";
import Link from "next/link";

export function InquiryForm() {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [signInRequired, setSignInRequired] = useState(false);
  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending) return;
        const form = new FormData(event.currentTarget);
        setMessage("");
        setPending(true);
        const result = await postJson("/api/educators", serializeInquiry(form));
        setPending(false);
        setSignInRequired(result.status === 401);
        setMessage(
          result.ok
            ? "Your program inquiry is saved for the site team to review."
            : result.status === 401
              ? "Your session has ended. Sign in again in a new tab, then return here and retry. Your entries remain on this page."
              : (result.error ??
                "The inquiry was not saved. Please try again."),
        );
      }}
    >
      <h3>Program inquiry</h3>
      <p>
        Ask about using Lung Learn with your school or program. All available
        learning resources are free. This form stores an inquiry for the site
        team; it does not send an email or arrange an institutional service.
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
        Estimated number of learners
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
        {pending ? "Saving…" : "Save inquiry"}
      </button>
      <p role="status" aria-live="polite">
        {message}
      </p>
      {signInRequired && (
        <p>
          <Link href="/sign-in?next=/educators" target="_blank" rel="noopener">
            Sign in again in a new tab
          </Link>
        </p>
      )}
    </form>
  );
}
