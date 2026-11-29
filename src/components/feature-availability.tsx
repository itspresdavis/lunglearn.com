"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const AccountAvailability = createContext(false);
export function FeatureAvailability({
  accounts,
  children,
}: {
  accounts: boolean;
  children: ReactNode;
}) {
  const [available, setAvailable] = useState(accounts);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    // Static lessons may have been built before runtime account configuration changed.
    fetch("/api/features", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const data: unknown = await response.json();
        if (
          data &&
          typeof data === "object" &&
          "accounts" in data &&
          typeof data.accounts === "boolean"
        )
          setAvailable(data.accounts);
      })
      .catch(() => {
        /* Preserve the server-rendered configuration if refresh is unavailable. */
      })
      .finally(() => window.clearTimeout(timeout));
    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, []);
  return (
    <AccountAvailability.Provider value={available}>
      {children}
    </AccountAvailability.Provider>
  );
}
export function useAccountAvailability() {
  return useContext(AccountAvailability);
}
