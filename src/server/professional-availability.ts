import { accountsAvailable } from "@/server/runtime-store";
/** Opt in only after migration 003 and isolated/provider verification. */
export function professionalOrganizerAvailable() {
  return process.env.CEU_ORGANIZER_ENABLED === "true" && accountsAvailable();
}
