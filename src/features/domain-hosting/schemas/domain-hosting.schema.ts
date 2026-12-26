import { z } from "zod";

/*
 * Form schemas. Numeric inputs are kept as strings in the forms and converted to
 * numbers when the request is built (see utils/domain-hosting.payload.ts), so the
 * resolver types stay simple.
 */

const optionalAmount = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0),
    "Enter a valid amount (0 or more)",
  );

/* -------------------------------------------------------------------------- */
/* Renew and contact log                                                      */
/* -------------------------------------------------------------------------- */

export const renewFormSchema = z.object({
  newExpiryDate: z.string().min(1, "New expiry date is required"),
  status: z.enum(["active", "renewed"]),
  amountPaid: optionalAmount,
  contactMethod: z.string(),
  note: z.string().max(1000),
});

export type RenewFormValues = z.infer<typeof renewFormSchema>;

export const logFormSchema = z.object({
  action: z.enum(["client_contacted", "reminder_sent", "note"]),
  contactMethod: z.string(),
  note: z.string().trim().max(1000),
});

export type LogFormValues = z.infer<typeof logFormSchema>;
