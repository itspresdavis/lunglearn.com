"use client";

import { useState } from "react";

export function MfaPanel() {
  const [otpauth, setOtpauth] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  return (
    <section className="card">
      <h2>Authenticator</h2>
      <p>
        Reviewers need an authenticator before they can open a verification
        file. This is a code from an app, not a face scan and not a government
        ID.
      </p>
      <button
        type="button"
        className="btn-quiet"
        onClick={async () => {
          const response = await fetch("/api/mfa", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ action: "begin" }),
          });
          const data = (await response.json()) as {
            otpauth?: string;
            error?: string;
          };
          if (data.otpauth) setOtpauth(data.otpauth);
          else setMessage(data.error || "Setup did not start.");
        }}
      >
        Start setup
      </button>
      {otpauth ? (
        <p>
          Add this address to an authenticator app: <code>{otpauth}</code>
        </p>
      ) : null}
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const response = await fetch("/api/mfa", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ action: "confirm", code }),
          });
          const data = (await response.json()) as { error?: string };
          setMessage(
            response.ok
              ? "Authenticator confirmed for this session."
              : data.error || "That code was not accepted.",
          );
        }}
      >
        <label className="field">
          Six-digit code
          <input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            inputMode="numeric"
            pattern="[0-9]{6}"
            required
          />
        </label>
        <button className="btn" type="submit">
          Confirm
        </button>
      </form>
      {message ? <p>{message}</p> : null}
    </section>
  );
}
