"use client";

import { useRef, useState } from "react";
import { postJson } from "@/lib/client-api";

export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  return (
    <div>
      <button
        type="button"
        className="btn-quiet"
        disabled={busy}
        onClick={async () => {
          if (inFlight.current) return;
          inFlight.current = true;
          setBusy(true);
          setError("");
          const result = await postJson("/api/auth/logout", {});
          if (result.ok && result.confirmed) {
            window.location.assign("/");
            return;
          }
          setError(
            result.error ||
              "Sign-out was not confirmed. Try again before leaving a shared device.",
          );
          inFlight.current = false;
          setBusy(false);
        }}
      >
        {busy ? "Signing out…" : "Sign out"}
      </button>
      {error && (
        <p role="alert" className="banner">
          {error}
        </p>
      )}
    </div>
  );
}
