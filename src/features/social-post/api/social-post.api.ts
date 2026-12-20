import { apiClient } from "@/lib/axios";
import type { ApiResponse } from "@/types";
import type {
  ISocialPost,
  ISocialPostCalendar,
  ISocialPostReport,
  ISpecialDay,
  AssetKind,
  PostStatus,
  SocialPlatform,
} from "@/types/social-post.types";

const BASE_URL = "/social-posts";

const buildQuery = (params: object = {}) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") sp.append(k, String(v));
  });
  const q = sp.toString();
  return q ? `?${q}` : "";
};

export interface SocialPostListQuery {
  from?: string;
  to?: string;
  platform?: SocialPlatform;
  status?: PostStatus;
  searchTerm?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

export interface SocialPostPayload {
  date: string;
  title?: string;
  imageLink?: string;
  videoLink?: string;
  contentLink?: string;
  note?: string;
}

export const socialPostApi = {
  calendar: (from: string, to: string) =>
    apiClient.get<ApiResponse<ISocialPostCalendar>>(`${BASE_URL}/calendar${buildQuery({ from, to })}`),

  list: (q: SocialPostListQuery = {}) =>
    apiClient.get<ApiResponse<ISocialPost[]>>(`${BASE_URL}${buildQuery(q)}`),

  getById: (id: string) => apiClient.get<ApiResponse<ISocialPost>>(`${BASE_URL}/${id}`),

  create: (payload: SocialPostPayload) =>
    apiClient.post<ApiResponse<ISocialPost>>(BASE_URL, payload),

  update: (id: string, payload: Partial<SocialPostPayload>) =>
    apiClient.patch<ApiResponse<ISocialPost>>(`${BASE_URL}/${id}`, payload),

  toggleAsset: (id: string, asset: AssetKind, ready: boolean) =>
    apiClient.patch<ApiResponse<ISocialPost>>(`${BASE_URL}/${id}/toggle-asset`, { asset, ready }),

  /** Tick / untick the platforms the post has gone out on (the publish act). */
  postedTo: (id: string, platforms: SocialPlatform[]) =>
    apiClient.patch<ApiResponse<ISocialPost>>(`${BASE_URL}/${id}/posted-to`, { platforms }),

  remove: (id: string) => apiClient.delete<ApiResponse<null>>(`${BASE_URL}/${id}`),

  report: (q: { from: string; to: string; groupBy?: string; platform?: SocialPlatform; status?: PostStatus }) =>
    apiClient.get<ApiResponse<ISocialPostReport>>(`${BASE_URL}/reports${buildQuery(q)}`),

  listSpecialDays: () => apiClient.get<ApiResponse<ISpecialDay[]>>(`${BASE_URL}/special-days`),

  createSpecialDay: (payload: { date: string; name: string }) =>
    apiClient.post<ApiResponse<ISpecialDay>>(`${BASE_URL}/special-days`, payload),

  updateSpecialDay: (id: string, payload: { date: string; name: string }) =>
    apiClient.patch<ApiResponse<ISpecialDay>>(`${BASE_URL}/special-days/${id}`, payload),

  removeSpecialDay: (id: string) =>
    apiClient.delete<ApiResponse<null>>(`${BASE_URL}/special-days/${id}`),
};

export default socialPostApi;
