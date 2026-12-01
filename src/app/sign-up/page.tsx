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
          Create a free account to save study work. Use a password of at least
          10 characters.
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
