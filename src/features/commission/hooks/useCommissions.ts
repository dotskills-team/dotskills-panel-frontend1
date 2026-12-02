"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { dashboardOverviewKeys } from "@/features/dashboard/hooks/useDashboardOverview";
import { financialAccountKeys } from "@/features/financial-account/hooks/use-financial-account";
import { projectKeys } from "@/features/project/api/project.keys";
import type { PayCommissionPayload } from "@/types/commission.types";

import { commissionApi } from "../api/commission.api";

export const commissionKeys = {
  all: ["commissions"] as const,
};

export const useCommissions = (enabled = true) =>
  useQuery({
    queryKey: commissionKeys.all,
    queryFn: commissionApi.getCommissions,
    enabled,
  });

export const useCommissionMutations = () => {
  const queryClient = useQueryClient();

  // A payment or reversal moves money, so balances and dashboards change too.
  // Runs on failure as well: a rejected payment usually means the figures on screen are old.
  const refresh = () =>
    Promise.all(
      [
        commissionKeys.all,
        [...projectKeys.all, "my-commissions"],
        financialAccountKeys.all,
        // Account transaction history
        ["transactions"],
        dashboardOverviewKeys.all,
      ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    );

  const payCommission = useMutation({
    mutationFn: ({ projectId, payload }: { projectId: string; payload: PayCommissionPayload }) =>
      commissionApi.pay(projectId, payload),
    onSettled: refresh,
  });

  const reversePayment = useMutation({
    mutationFn: commissionApi.reversePayment,
    onSettled: refresh,
  });

  return { payCommission, reversePayment };
};
