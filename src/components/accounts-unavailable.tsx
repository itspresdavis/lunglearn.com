import Link from "next/link";

export function AccountsUnavailable() {
  return (
    <div className="banner" role="status">
      <p>
        Accounts and saved study work are not available yet. You can still
        explore the public learning library.
      </p>
      <Link href="/academy">Browse the academy</Link> ·{" "}
      <Link href="/atlas">Open the atlas</Link>
    </div>
  );
}
