"use client";

export function SignOutButton() {
  return (
    <button
      type="button"
      className="btn-quiet"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = "/";
      }}
    >
      Sign out
    </button>
  );
}
