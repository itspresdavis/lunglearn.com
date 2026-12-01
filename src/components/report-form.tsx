"use client";

import { useRef, useState } from "react";
import { submitCorrection } from "@/lib/report-submission";

export function ReportForm({ href }: { href: string }) {
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        if (submitting.current || done) return;
        submitting.current = true;
        setPending(true);
        setError("");
        try {
          const result = await submitCorrection(href, message);
          if (!result.ok) setError(result.error);
          else setDone(true);
        } finally {
          submitting.current = false;
          setPending(false);
        }
      }}
    >
      <label className="field">
        Page
        <input value={href} readOnly />
      </label>
      <label className="field">
        What looks wrong?
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
          minLength={12}
          maxLength={4000}
          rows={5}
          aria-describedby="report-privacy"
        />
      </label>
      <p id="report-privacy">
        Include the section or figure and what should be checked. Do not include
        patient or other personal information.
      </p>
      {error ? (
        <p className="banner" role="alert">
          {error}
        </p>
      ) : null}
      {done ? (
        <p role="status">The report is in the correction queue.</p>
      ) : (
        <button className="btn" disabled={pending}>
          {pending ? "Sending report…" : "Send report"}
        </button>
      )}
    </form>
  );
}
