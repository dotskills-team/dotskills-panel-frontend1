"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { commissionKeys } from "@/features/commission/hooks/useCommissions";
import { dashboardOverviewKeys } from "@/features/dashboard/hooks/useDashboardOverview";
import { financialAccountKeys } from "@/features/financial-account/hooks/use-financial-account";

import { projectApi } from "../api/project.api";
import { projectKeys } from "../api/project.keys";

/** Deletes one project payment. Balances, project totals and commissions all follow from it. */
export const useDeletePayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, paymentId }: { projectId: string; paymentId: string }) =>
      projectApi.deletePayment(projectId, paymentId),
    // Also after a failure: the payment may already have been deleted by someone else
    onSettled: () =>
      Promise.all(
        [
          projectKeys.all,
          financialAccountKeys.all,
          commissionKeys.all,
          dashboardOverviewKeys.all,
          ["transactions"],
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      ),
  });
};
