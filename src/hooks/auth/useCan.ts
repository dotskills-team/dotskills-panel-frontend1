"use client";

import { useCurrentUser } from "@/stores/auth.selectors";

/**
 * True when the logged-in user's role holds `permission` (the role-resolved
 * snapshot from `GET /user/me`, hydrated into the auth store). Super Admin
 * holds every permission, so no special case is needed. Fails closed while
 * the user is not loaded — pass `undefined` to only require authentication.
 *
 * The backend still enforces the same check on every endpoint; this is for
 * hiding UI, not for security.
 */
export const useCan = (permission?: string): boolean => {
  const user = useCurrentUser();

  if (!user) return false;
  if (!permission) return true;

  return Boolean(user.permissions?.includes(permission));
};
