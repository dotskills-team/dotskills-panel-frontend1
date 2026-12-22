"use client";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { userService } from "@/services/user.service";
import { useAuthStore } from "@/stores";

/**
 * The signed-in user with the permissions of their role. The sidebar and every
 * `useCan` check read it, so it is kept fresh: it refetches when the tab gets
 * focus and once a minute while visible. A role or permission change made on
 * the Roles page then reaches an already open session within about a minute
 * (the server caches role permissions for up to 60s) without a reload.
 */
export const useCurrentUser = () => {
  const initialize = useAuthStore((state) => state.initialize);
  const reset = useAuthStore((state) => state.reset);

  return useQuery({
    queryKey: queryKeys.auth.me,

    retry: false,

    staleTime: 1000 * 30,

    gcTime: 1000 * 60 * 30,

    refetchOnWindowFocus: true,

    refetchInterval: 1000 * 60,

    queryFn: async () => {
      try {
        const user = await userService.me();

        initialize(user);

        return user;
      } catch (error) {
        // A background refresh that fails on a network blip must not sign the
        // user out of the UI; only a real auth failure (or no user yet) resets.
        const status = (error as { status?: number })?.status;
        const hasUser = Boolean(useAuthStore.getState().user);
        if (!hasUser || status === 401 || status === 403) {
          reset();
        }
        throw error;
      }
    },
  });
};
