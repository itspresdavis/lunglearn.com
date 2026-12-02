import { accountsAvailable } from "@/server/runtime-store";
import { AccountsUnavailable } from "@/components/accounts-unavailable";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/account/auth-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; notice?: string }>;
}) {
  const { next, notice } = await searchParams;
  return (
    <section className="section wrap schema">
      <h1>Sign in</h1>
      {accountsAvailable() &&
        (notice === "password-changed" || notice === "sessions-ended") && (
          <p role="status" className="banner">
            {notice === "password-changed"
              ? "Password changed. Sign in with your new password."
              : "Existing sessions ended. Sign in to continue."}
          </p>
        )}
      {accountsAvailable() ? (
        <AuthForm mode="sign-in" next={next} />
      ) : (
        <AccountsUnavailable />
      )}
      {accountsAvailable() && (
        <p>
          <Link href="/sign-up">Create an account</Link>
        </p>
      )}
    </section>
  );
}
