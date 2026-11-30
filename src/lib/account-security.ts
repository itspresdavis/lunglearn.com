import { z } from "zod";

const credentials = {
  currentPassword: z.string().min(1).max(256),
  code: z
    .string()
    .regex(/^\d{6}$/)
    .optional(),
};

// Never trim passwords or accept a client-selected account/session identity.
export const accountSecuritySchema = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("password"),
      ...credentials,
      newPassword: z.string().min(10).max(256),
    })
    .strict(),
  z.object({ action: z.literal("revoke"), ...credentials }).strict(),
]);
export type AccountSecurityAction = z.infer<typeof accountSecuritySchema>;
