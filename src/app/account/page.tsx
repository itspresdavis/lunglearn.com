import type { Metadata } from "next";
import Link from "next/link";
import { MfaPanel } from "@/components/account/mfa-panel";
import { SignOutButton } from "@/components/account/sign-out-button";
import { currentSession } from "@/lib/session";
import { accountsAvailable } from "@/server/runtime-store";
import { AccountsUnavailable } from "@/components/accounts-unavailable";
import { SecurityControls } from "@/components/account/security-controls";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const session = await currentSession();
  if (!session) {
    return (
      <section className="section wrap">
        <h1>Account</h1>
        {accountsAvailable() ? (
          <p>
            <Link href="/sign-in?next=/account">
              Sign in to manage your account
            </Link>
          </p>
        ) : (
          <AccountsUnavailable />
        )}
      </section>
    );
  }
  return (
    <section className="section wrap account-page">
      <p className="reference-eyebrow">Your learning account</p>
      <h1>Account & security</h1>
      <p>
        Manage access to your account. Security changes do not delete your saved
        learning or change your membership.
      </p>
      <dl className="facts">
        <div>
          <dt>Email</dt>
          <dd>{session.user.email}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{session.user.role}</dd>
        </div>
        <div>
          <dt>Authenticator</dt>
          <dd>{session.user.mfaEnabled ? "On" : "Off"}</dd>
        </div>
      </dl>
      <SignOutButton />
      <p>
        <Link href="/professionals/organizer">
          Continuing education organizer
        </Link>{" "}
        · <Link href="/account/billing">Billing</Link> ·{" "}
        <Link href="/account/verification">Student verification</Link>
      </p>
      <SecurityControls mfaEnabled={session.user.mfaEnabled} />
      <MfaPanel />
    </section>
  );
}
