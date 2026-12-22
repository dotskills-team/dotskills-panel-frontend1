"use client";

import { useMemo } from "react";
import { USER_ROLES } from "@/features/users/constants/user.constant";
import { useRoleOptions } from "./useRoles";

export interface RoleChoice {
  /** role name stored on the user, e.g. CONTENT_EDITOR */
  value: string;
  /** display label, e.g. Content Editor */
  label: string;
}

/**
 * Role dropdown entries, driven by the roles in the database (system roles
 * plus any custom role created on the Roles page). Falls back to the static
 * system-role list while loading or if the request fails, so a form never
 * renders with an empty role select.
 */
export const useRoleChoices = (): RoleChoice[] => {
  const { data } = useRoleOptions();

  return useMemo(() => {
    const fromApi = data?.data;
    if (!fromApi || fromApi.length === 0) {
      return USER_ROLES.map(({ value, label }) => ({ value, label }));
    }
    return fromApi.map((role) => ({ value: role.name, label: role.label }));
  }, [data]);
};
