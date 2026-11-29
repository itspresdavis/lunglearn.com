"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { safeNext } from "@/lib/http";
import { postJson } from "@/lib/client-api";

export function AuthForm({
  mode,
  next,
}: {
  mode: "sign-in" | "sign-up";
  next?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const destination = safeNext(mode === "sign-in" ? next : "/learn");
  if (challenge) {
    return (
      <form
        className="card"
        onSubmit={async (event) => {
          event.preventDefault();
          const result = await postJson("/api/auth/login", { challenge, code });
          if (!result.ok) {
            setError(result.error || "That code was not accepted.");
            return;
          }
          router.push(destination);
          router.refresh();
        }}
      >
        <label className="field">
          Authenticator code
          <input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            required
          />
        </label>
        {error ? <p className="banner">{error}</p> : null}
        <button className="btn" type="submit">
          Confirm code
        </button>
      </form>
    );
  }
  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        const result = await postJson(
          mode === "sign-in" ? "/api/auth/login" : "/api/auth/register",
          { email, password },
        );
        if (result.mfaRequired && result.challenge) {
          setChallenge(result.challenge);
          setError("");
          return;
        }
        if (!result.ok) {
          setError(result.error || "The request failed.");
          return;
        }
        router.push(destination);
        router.refresh();
      }}
    >
      <label className="field">
        Email
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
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
          required
        />
      </label>
      {error ? <p className="banner">{error}</p> : null}
      <button className="btn" type="submit">
        {mode === "sign-in" ? "Sign in" : "Create account"}
      </button>
    </form>
  );
}
