"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { postJson } from "@/lib/client-api";

function SecurityForm({
  action,
  mfaEnabled,
}: {
  action: "password" | "revoke";
  mfaEnabled: boolean;
}) {
  const id = useId();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [recovery, setRecovery] = useState<"sign-in" | "uncertain" | null>(
    null,
  );
  const inFlight = useRef(false);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);
  const passwordChange = action === "password";
  return (
    <section
      className="account-security-section"
      aria-labelledby={`${id}-title`}
    >
      <h2 id={`${id}-title`}>
        {passwordChange ? "Change password" : "Sign out everywhere"}
      </h2>
      <p id={`${id}-effect`}>
        {passwordChange
          ? "Choose a unique password of 10–256 characters. A longer passphrase is easier to remember."
          : "End every existing session, including this browser and any sign-in awaiting an authenticator code. This does not prevent a new sign-in with your password."}
        {passwordChange &&
          " Changing it signs you out of every browser. Your saved learning stays in your account."}
      </p>
      <form
        aria-describedby={`${id}-effect`}
        aria-busy={busy}
        onSubmit={async (event) => {
          event.preventDefault();
          if (inFlight.current) return;
          setError("");
          setRecovery(null);
          if (passwordChange && newPassword !== confirmation) {
            setError("The new passwords do not match.");
            return;
          }
          inFlight.current = true;
          setBusy(true);
          const result = await postJson("/api/account/security", {
            action,
            currentPassword,
            ...(passwordChange ? { newPassword } : {}),
            ...(mfaEnabled ? { code } : {}),
          });
          setCurrentPassword("");
          setCode("");
          if (result.ok && result.confirmed) {
            // A full navigation drops private router state after server revocation.
            window.location.assign(
              `/sign-in?next=/account&notice=${passwordChange ? "password-changed" : "sessions-ended"}`,
            );
            return;
          }
          setError(
            result.error ||
              "The server did not confirm this change. Sign in again to check before retrying.",
          );
          setRecovery(
            !result.status || (result.ok && !result.confirmed)
              ? "uncertain"
              : result.status === 401
                ? "sign-in"
                : null,
          );
          setBusy(false);
          inFlight.current = false;
        }}
      >
        <fieldset disabled={busy} className="account-security-fields">
          <legend className="sr-only">
            {passwordChange ? "Password change" : "Confirm session revocation"}
          </legend>
          <label className="field">
            Current password
            <input
              type="password"
              autoComplete="current-password"
              required
              maxLength={256}
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
            />
          </label>
          {passwordChange && (
            <>
              <label className="field">
                New password
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={10}
                  maxLength={256}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </label>
              <label className="field">
                Confirm new password
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={10}
                  maxLength={256}
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                />
              </label>
            </>
          )}
          {mfaEnabled && (
            <label className="field">
              Current authenticator code
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(event) => setCode(event.target.value)}
                aria-describedby={`${id}-mfa`}
              />
              <span id={`${id}-mfa`}>
                Use a new six-digit code. Wait for it to change if you just used
                one to sign in.
              </span>
            </label>
          )}
          <button className="btn" type="submit">
            {busy
              ? "Confirming…"
              : passwordChange
                ? "Change password & sign out"
                : "Sign out all sessions"}
          </button>
        </fieldset>
        {error && (
          <p role="alert" tabIndex={-1} ref={errorRef} className="banner">
            {error}
          </p>
        )}
        {recovery && (
          <p>
            <Link href="/sign-in?next=/account">Sign in again</Link>
            {recovery === "uncertain"
              ? ". If the connection was interrupted, the change may already have completed."
              : " to continue managing account security."}
          </p>
        )}
      </form>
    </section>
  );
}

export function SecurityControls({ mfaEnabled }: { mfaEnabled: boolean }) {
  return (
    <div className="account-security">
      <SecurityForm action="password" mfaEnabled={mfaEnabled} />
      <SecurityForm action="revoke" mfaEnabled={mfaEnabled} />
    </div>
  );
}
