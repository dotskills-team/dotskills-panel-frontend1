"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { roleApi } from "../api/role.api";
import { roleKeys } from "../api/role.keys";

interface QueryOptions {
  enabled?: boolean;
}

export const useRoles = (options?: QueryOptions) => {
  return useQuery({
    queryKey: roleKeys.list(),
    queryFn: () => roleApi.getRoles(),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 2,
    enabled: options?.enabled !== false,
  });
};

export const useRoleCatalog = (options?: QueryOptions) => {
  return useQuery({
    queryKey: roleKeys.catalog(),
    queryFn: () => roleApi.getCatalog(),
    staleTime: 1000 * 60 * 30, // the catalog changes only with deploys
    enabled: options?.enabled !== false,
  });
};

export const useRoleOptions = (options?: QueryOptions) => {
  return useQuery({
    queryKey: roleKeys.options(),
    queryFn: () => roleApi.getOptions(),
    staleTime: 1000 * 60 * 5,
    enabled: options?.enabled !== false,
  });
};
