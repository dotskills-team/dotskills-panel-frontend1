import { format } from "date-fns";

/* -------------------------------------------------------------------------- */
/* Form value <-> API value conversion                                        */
/* -------------------------------------------------------------------------- */

/** "2026-11-03" (local date) -> ISO string at local midnight. Empty -> null. */
export const toIsoDate = (value: string): string | null => {
  if (!value) return null;
  return new Date(`${value}T00:00:00`).toISOString();
};

/** ISO date from the API -> "yyyy-MM-dd" for <input type="date">. */
export const toDateInput = (iso?: string | null): string => {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return format(parsed, "yyyy-MM-dd");
};

/** Empty string -> undefined (field left out of the request), otherwise a number. */
export const toAmount = (value: string): number | undefined => {
  if (value.trim() === "") return undefined;
  return Number(value);
};

export const personName = (
  person?: { firstName?: string; lastName?: string; fullName?: string; email?: string } | null,
): string =>
  person?.fullName || [person?.firstName, person?.lastName].filter(Boolean).join(" ") || person?.email || "Unknown user";
