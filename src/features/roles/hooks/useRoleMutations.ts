/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { roleApi } from "../api/role.api";
import { roleKeys } from "../api/role.keys";
import { userKeys } from "@/features/users/api/user.keys";
import { queryKeys } from "@/lib/query-keys";
import type { CreateRolePayload, UpdateRolePayload } from "../api/role.api";

const errorMessage = (error: any, fallback: string) =>
  error?.response?.data?.message || fallback;

export const useCreateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateRolePayload) => roleApi.createRole(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
      queryClient.invalidateQueries({ queryKey: roleKeys.options() });
      toast.success("Role created successfully");
    },
    onError: (error: any) => {
      toast.error(errorMessage(error, "Failed to create role"));
    },
  });
};

export const useUpdateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateRolePayload }) =>
      roleApi.updateRole(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
      queryClient.invalidateQueries({ queryKey: roleKeys.options() });
      // a rename moves the role's users to the new name
      queryClient.invalidateQueries({ queryKey: userKeys.all });
      // the editor may hold the role they just changed: refresh their own permissions
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
      toast.success("Role saved successfully");
    },
    onError: (error: any) => {
      toast.error(errorMessage(error, "Failed to save role"));
    },
  });
};

export const useDeleteRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => roleApi.deleteRole(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
      queryClient.invalidateQueries({ queryKey: roleKeys.options() });
      toast.success("Role deleted successfully");
    },
    onError: (error: any) => {
      toast.error(errorMessage(error, "Failed to delete role"));
    },
  });
};
