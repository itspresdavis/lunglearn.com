import { productionDatabaseConfigured } from "@/lib/account-configuration";

export function correctionReviewSecret(): string | null {
  const secret = process.env.CORRECTION_REVIEW_SECRET;
  if (!secret || !/^[A-Za-z0-9_-]{43}$/.test(secret)) return null;
  const localFileStore =
    !process.env.DATABASE_URL &&
    !process.env.VERCEL &&
    process.env.NODE_ENV !== "production";
  return localFileStore || productionDatabaseConfigured() ? secret : null;
}

/** Configured owner review can remain available when public intake is paused. */
export function correctionIntakeSecret() {
  return process.env.CORRECTION_INTAKE_ENABLED === "true"
    ? correctionReviewSecret()
    : null;
}

export function correctionsAvailable() {
  return correctionIntakeSecret() !== null;
}
