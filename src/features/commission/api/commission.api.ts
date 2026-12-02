import { apiClient } from "@/lib/axios";
import type { ApiResponse } from "@/types/api.types";
import type {
  ICommissionPayment,
  ICommissionRow,
  ICommissionStats,
  PayCommissionPayload,
} from "@/types/commission.types";

const BASE_URL = "/commissions";

export const commissionApi = {
  getCommissions: () =>
    apiClient.get<ApiResponse<ICommissionRow[], ICommissionStats>>(BASE_URL),

  pay: (projectId: string, payload: PayCommissionPayload) =>
    apiClient.post<ApiResponse<ICommissionPayment>>(
      `${BASE_URL}/project/${projectId}/pay`,
      payload,
    ),

  reversePayment: (paymentId: string) =>
    apiClient.patch<ApiResponse<ICommissionPayment>>(
      `${BASE_URL}/payments/${paymentId}/reverse`,
    ),
};
