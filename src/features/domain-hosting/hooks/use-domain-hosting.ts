"use client";

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  addTargetLog,
  createRecords,
  deleteTarget,
  getDashboardSummary,
  getNotifications,
  getProjectOptions,
  getTargetLogs,
  getRecords,
  getTarget,
  markNotificationRead,
  renewTarget,
  revealCredential,
  setContacted,
  updateDomain,
  updateHosting,
} from "../api/domain-hosting.api";
import { domainHostingKeys } from "../api/domain-hosting.keys";
import type {
  ContactedPayload,
  DomainHostingFilters,
  LogPayload,
  RecordRef,
  RenewPayload,
  TargetType,
} from "@/types/domain-hosting.types";

/* ---------------------------------- Queries -------------------------------- */

export function useDomainHostingSummary() {
  return useQuery({
    queryKey: domainHostingKeys.summary(),
    queryFn: getDashboardSummary,
    placeholderData: (previousData) => previousData,
  });
}

export function useServiceRecords(filters: DomainHostingFilters) {
  return useQuery({
    queryKey: domainHostingKeys.list(filters),
    queryFn: () => getRecords(filters),
    placeholderData: (previousData) => previousData,
  });
}

/** The details of every record shown together, in the order asked for. */
export function useRecordDetails(records: RecordRef[]) {
  return useQueries({
    queries: records.map(({ type, id }) => ({
      queryKey: domainHostingKeys.detail(type, id),
      queryFn: () => getTarget(type, id),
    })),
  });
}

export function useRecordLogs(records: RecordRef[]) {
  return useQueries({
    queries: records.map(({ type, id }) => ({
      queryKey: domainHostingKeys.logs(type, id),
      queryFn: () => getTargetLogs(type, id),
    })),
  });
}

export function useProjectOptions(enabled = true, canViewAllProjects = false) {
  return useQuery({
    queryKey: domainHostingKeys.projectOptions(),
    queryFn: () => getProjectOptions(canViewAllProjects),
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}

export function useReminderNotifications(enabled = true) {
  return useQuery({
    queryKey: domainHostingKeys.notifications(),
    queryFn: getNotifications,
    enabled,
    refetchInterval: 1000 * 60 * 5,
  });
}

/* -------------------------------- Mutations -------------------------------- */

/** Every write refreshes the whole module (summary, lists, detail, logs, reminders). */
function useInvalidateDomainHosting() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: domainHostingKeys.all });
}

export function useCreateRecords() {
  const invalidate = useInvalidateDomainHosting();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => createRecords(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateDomain() {
  const invalidate = useInvalidateDomainHosting();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      updateDomain(id, payload),
    onSuccess: invalidate,
  });
}

export function useUpdateHosting() {
  const invalidate = useInvalidateDomainHosting();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      updateHosting(id, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteTarget() {
  const invalidate = useInvalidateDomainHosting();
  return useMutation({
    mutationFn: ({ type, id }: { type: TargetType; id: string }) => deleteTarget(type, id),
    onSuccess: invalidate,
  });
}

export function useRenewTarget() {
  const invalidate = useInvalidateDomainHosting();
  return useMutation({
    mutationFn: ({ type, id, payload }: { type: TargetType; id: string; payload: RenewPayload }) =>
      renewTarget(type, id, payload),
    onSuccess: invalidate,
  });
}

export function useAddTargetLog() {
  const invalidate = useInvalidateDomainHosting();
  return useMutation({
    mutationFn: ({ type, id, payload }: { type: TargetType; id: string; payload: LogPayload }) =>
      addTargetLog(type, id, payload),
    onSuccess: invalidate,
  });
}

export function useSetContacted() {
  const invalidate = useInvalidateDomainHosting();
  return useMutation({
    mutationFn: (payload: ContactedPayload) => setContacted(payload),
    onSuccess: invalidate,
  });
}

/** Not cached on purpose: each reveal is a fresh, audited server call. */
export function useRevealCredential() {
  return useMutation({
    mutationFn: ({ type, id, credentialId }: { type: TargetType; id: string; credentialId?: string }) =>
      revealCredential(type, id, credentialId),
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: domainHostingKeys.notifications() });
    },
  });
}
