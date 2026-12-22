import { z } from "zod";

/** Matches the backend `createRoleValidationSchema` (role.validation.ts). */
export const createRoleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Role name must be at least 2 characters")
    .max(50, "Role name must be at most 50 characters")
    .regex(
      /^[A-Z][A-Z0-9_]*$/,
      "Use uppercase letters, numbers and underscores (e.g. CONTENT_EDITOR)",
    ),

  label: z
    .string()
    .trim()
    .min(2, "Label must be at least 2 characters")
    .max(60, "Label must be at most 60 characters"),

  description: z
    .string()
    .trim()
    .max(200, "Description must be at most 200 characters")
    .optional(),
});

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
