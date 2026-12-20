"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SocialPlatform } from "@/types/social-post.types";
import { socialPostApi, type SocialPostListQuery, type SocialPostPayload } from "../api/social-post.api";
import { socialPostKeys } from "../api/social-post.keys";

/* --------------------------------- queries -------------------------------- */

export function useSocialPostCalendar(from: string, to: string) {
  return useQuery({
    queryKey: socialPostKeys.calendar(from, to),
    queryFn: () => socialPostApi.calendar(from, to),
    placeholderData: keepPreviousData,
  });
}

export function useSocialPosts(query: SocialPostListQuery = {}, enabled = true) {
  return useQuery({
    queryKey: socialPostKeys.list(query as Record<string, unknown>),
    queryFn: () => socialPostApi.list(query),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useSocialPost(id?: string) {
  return useQuery({
    queryKey: socialPostKeys.detail(id ?? ""),
    queryFn: () => socialPostApi.getById(id as string),
    enabled: Boolean(id),
  });
}

export function useSocialPostReport(
  q: { from: string; to: string; groupBy?: string },
  enabled = true,
) {
  return useQuery({
    queryKey: socialPostKeys.report(q as Record<string, unknown>),
    queryFn: () => socialPostApi.report(q),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useSpecialDays() {
  return useQuery({
    queryKey: socialPostKeys.specialDays(),
    queryFn: () => socialPostApi.listSpecialDays(),
    staleTime: 5 * 60 * 1000,
  });
}

/* -------------------------------- mutations ------------------------------- */

function useInvalidateSocialPosts() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: socialPostKeys.all });
}

export function useCreatePost() {
  const invalidate = useInvalidateSocialPosts();
  return useMutation({
    mutationFn: (payload: SocialPostPayload) => socialPostApi.create(payload),
    onSuccess: invalidate,
  });
}

export function useUpdatePost() {
  const invalidate = useInvalidateSocialPosts();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<SocialPostPayload> }) =>
      socialPostApi.update(id, payload),
    onSuccess: invalidate,
  });
}

export function useToggleAsset() {
  const invalidate = useInvalidateSocialPosts();
  return useMutation({
    mutationFn: ({ id, asset, ready }: { id: string; asset: "image" | "video" | "content"; ready: boolean }) =>
      socialPostApi.toggleAsset(id, asset, ready),
    onSuccess: invalidate,
  });
}

export function useSetPostedTo() {
  const invalidate = useInvalidateSocialPosts();
  return useMutation({
    mutationFn: ({ id, platforms }: { id: string; platforms: SocialPlatform[] }) =>
      socialPostApi.postedTo(id, platforms),
    onSuccess: invalidate,
  });
}

export function useDeletePost() {
  const invalidate = useInvalidateSocialPosts();
  return useMutation({
    mutationFn: (id: string) => socialPostApi.remove(id),
    onSuccess: invalidate,
  });
}

export function useCreateSpecialDay() {
  const invalidate = useInvalidateSocialPosts();
  return useMutation({
    mutationFn: (payload: { date: string; name: string }) => socialPostApi.createSpecialDay(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateSpecialDay() {
  const invalidate = useInvalidateSocialPosts();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { date: string; name: string } }) =>
      socialPostApi.updateSpecialDay(id, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteSpecialDay() {
  const invalidate = useInvalidateSocialPosts();
  return useMutation({
    mutationFn: (id: string) => socialPostApi.removeSpecialDay(id),
    onSuccess: invalidate,
  });
}
