"use client";

import { useState } from "react";
import { postJson } from "@/lib/client-api";

export function ReportForm({ href }: { href: string }) {
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        const result = await postJson("/api/reports", { href, message });
        if (!result.ok) setError(result.error || "The report was not saved.");
        else setDone(true);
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
          rows={5}
        />
      </label>
      {error ? <p className="banner">{error}</p> : null}
      {done ? (
        <p>The report is in the correction queue.</p>
      ) : (
        <button className="btn">Send report</button>
      )}
    </form>
  );
}
