import { apiClient } from "@/lib/axios";
import type { ApiResponse } from "@/types";

/** A role document as returned by `GET /role`. */
export interface RoleRecord {
  _id: string;
  /** unique slug, e.g. SUPER_ADMIN, CONTENT_EDITOR */
  name: string;
  /** display name, e.g. Super Admin */
  label: string;
  description?: string;
  /** system roles cannot be renamed or deleted (permissions stay editable) */
  isSystem: boolean;
  /** permission strings from the backend catalog, e.g. "lead:create" */
  permissions: string[];
  isDeleted: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** One action inside a catalog resource, e.g. { action: "create", label: "Create" }. */
export interface CatalogAction {
  action: string;
  label: string;
}

/** One row of the permission grid, e.g. { resource: "lead", label: "Lead", actions: [...] }. */
export interface CatalogResource {
  resource: string;
  label: string;
  actions: CatalogAction[];
}

/** `GET /role/catalog` payload — the source of truth for the grid. */
export interface PermissionCatalog {
  resources: CatalogResource[];
  permissions: string[];
}

export interface CreateRolePayload {
  name: string;
  label: string;
  description?: string;
  permissions?: string[];
}

export type UpdateRolePayload = Partial<CreateRolePayload>;

const BASE_URL = "/role";

export const roleApi = {
  getRoles: () => apiClient.get<ApiResponse<RoleRecord[]>>(BASE_URL),

  getCatalog: () =>
    apiClient.get<ApiResponse<PermissionCatalog>>(`${BASE_URL}/catalog`),

  getOptions: () =>
    apiClient.get<
      ApiResponse<Array<{ _id?: string; name: string; label: string; isSystem: boolean }>>
    >(`${BASE_URL}/options`),

  createRole: (payload: CreateRolePayload) =>
    apiClient.post<ApiResponse<RoleRecord>>(BASE_URL, payload),

  updateRole: (id: string, payload: UpdateRolePayload) =>
    apiClient.patch<ApiResponse<RoleRecord>>(`${BASE_URL}/${id}`, payload),

  deleteRole: (id: string) =>
    apiClient.delete<ApiResponse<null>>(`${BASE_URL}/${id}`),
};
