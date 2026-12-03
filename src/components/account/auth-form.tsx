"use client";

import { useRef, useState } from "react";
import { safeNext } from "@/lib/http";
import { postJson } from "@/lib/client-api";

export function AuthForm({
  mode,
  next,
}: {
  mode: "sign-in" | "sign-up";
  next?: string | string[];
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const destination = safeNext(mode === "sign-in" ? next : "/learn");
  const endpoint =
    mode === "sign-in" ? "/api/auth/login" : "/api/auth/register";
  const status = challenge
    ? "Confirming code…"
    : mode === "sign-in"
      ? "Signing in…"
      : "Creating account…";
  const submitLabel = challenge
    ? "Confirm code"
    : mode === "sign-in"
      ? "Sign in"
      : "Create account";
  return (
    <form
      className="card"
      aria-busy={busy}
      onSubmit={async (event) => {
        event.preventDefault();
        if (inFlight.current) return;
        inFlight.current = true;
        setBusy(true);
        setError("");
        const result = await postJson(
          endpoint,
          challenge ? { challenge, code } : { email, password },
        );
        if (result.ok && result.confirmed) {
          window.location.assign(destination);
          return;
        }
        inFlight.current = false;
        setBusy(false);
        if (result.ok && result.mfaRequired && result.challenge && !challenge) {
          setChallenge(result.challenge);
          setPassword("");
        } else {
          setError(
            result.error ||
              (challenge
                ? "That code was not accepted."
                : "The request failed."),
          );
        }
      }}
    >
      {challenge ? (
        <label className="field">
          Authenticator code
          <input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            disabled={busy}
            required
          />
        </label>
      ) : (
        <>
          <label className="field">
            Email
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={busy}
              required
            />
          </label>
          <label className="field">
            Password
            <input
              type="password"
              autoComplete={
                mode === "sign-in" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={busy}
              required
            />
          </label>
        </>
      )}
      {error ? (
        <p className="banner" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn" type="submit" disabled={busy}>
        {busy ? status : submitLabel}
      </button>
      {challenge ? (
        <button
          className="btn-quiet"
          type="button"
          disabled={busy}
          onClick={() => {
            setChallenge("");
            setCode("");
            setError("");
          }}
        >
          Start sign-in again
        </button>
      ) : null}
    </form>
  );
}
