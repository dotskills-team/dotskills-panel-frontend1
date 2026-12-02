"use client";

import { useQuery } from "@tanstack/react-query";

import { useCurrentUser } from "@/stores/auth.selectors";

import { projectApi } from "../api/project.api";
import { projectKeys } from "../api/project.keys";

export const useMyCommissions = () => {
  const currentUser = useCurrentUser();

  return useQuery({
    // Keyed by user so a second login never sees the previous user's cache
    queryKey: projectKeys.myCommissions(currentUser?._id),
    queryFn: projectApi.getMyCommissions,
    enabled: Boolean(currentUser?._id),
  });
};
