"use client";

import { useState } from "react";

export function VerificationForms() {
  const [message, setMessage] = useState("");
  return (
    <div className="grid grid-2">
      <form
        className="card"
        onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const response = await fetch("/api/verification", {
            method: "POST",
            body: form,
          });
          const data = (await response.json()) as { error?: string };
          setMessage(
            response.ok
              ? "The document is in the review queue. Redact anything a reviewer does not need."
              : data.error || "Upload failed.",
          );
        }}
      >
        <h2>Document</h2>
        <p>
          JPEG, PNG, or PDF, up to 5 MB. An ID without enrollment dates cannot
          be approved.
        </p>
        <input
          name="file"
          type="file"
          accept="image/jpeg,image/png,application/pdf"
          required
        />
        <div className="toolbar">
          <button className="btn" type="submit">
            Upload
          </button>
        </div>
      </form>
      <form
        className="card"
        onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const response = await fetch("/api/verification", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              institution: form.get("institution"),
              email: form.get("email"),
              start: form.get("start"),
              end: form.get("end"),
            }),
          });
          const data = (await response.json()) as { error?: string };
          setMessage(
            response.ok
              ? "The attestation is waiting for a reviewer. It is not an approval."
              : data.error || "The attestation was not saved.",
          );
        }}
      >
        <h2>Enrollment attestation</h2>
        <p>
          Use this if you cannot upload a document. A reviewer still has to
          accept it.
        </p>
        <label className="field">
          School
          <input name="institution" required />
        </label>
        <label className="field">
          School email
          <input name="email" type="email" required />
        </label>
        <label className="field">
          Term starts
          <input name="start" type="date" required />
        </label>
        <label className="field">
          Term ends
          <input name="end" type="date" required />
        </label>
        <button className="btn" type="submit">
          Submit for review
        </button>
      </form>
      {message ? <p className="banner">{message}</p> : null}
    </div>
  );
}
