import { accountsAvailable } from "@/server/runtime-store";
import { AccountsUnavailable } from "@/components/accounts-unavailable";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/account/auth-form";

export const metadata: Metadata = {
  title: "Create an account",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <section className="section wrap schema">
      <h1>Create an account</h1>
      {accountsAvailable() && (
        <p>
          Use at least 10 characters. Essential education stays free. Optional
          memberships are separate.
        </p>
      )}
      {accountsAvailable() ? (
        <AuthForm mode="sign-up" />
      ) : (
        <AccountsUnavailable />
      )}
      {accountsAvailable() && (
        <p>
          <Link href="/sign-in">Already have an account</Link>
        </p>
      )}
    </section>
  );
}
