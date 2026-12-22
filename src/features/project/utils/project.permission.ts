/**
 * Project UI permissions derived from the role's permission snapshot
 * (the same strings the backend enforces):
 *   project:value:view = {SUPER_ADMIN, ADMIN}        (old FINANCIAL_ROLES)
 *   project:create     = {SUPER_ADMIN, ADMIN, MANAGER} (old EDIT_ROLES)
 *   project:update     = {SUPER_ADMIN, ADMIN, MANAGER} (old EDIT_ROLES)
 *   project:delete     = {SUPER_ADMIN, ADMIN}        (old DELETE_ROLES)
 *
 * Note: MANAGER can create/edit projects but never sees or changes money data.
 */
export interface ProjectPermissions {
  canViewFinancials: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export const getProjectPermissions = (
  permissions: string[] | undefined | null,
): ProjectPermissions => {
  const has = (permission: string) => Boolean(permissions?.includes(permission));
  return {
    canViewFinancials: has("project:value:view"),
    canCreate: has("project:create"),
    canEdit: has("project:update"),
    canDelete: has("project:delete"),
  };
};
