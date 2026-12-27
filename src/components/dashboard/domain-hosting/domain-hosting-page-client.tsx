"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useDeleteTarget, useProjectOptions } from "@/features/domain-hosting/hooks/use-domain-hosting";
import { useCan } from "@/hooks/auth/useCan";
import type { RecordRef, ServiceGroup, ServiceItem, TargetRecord, TargetType } from "@/types/domain-hosting.types";
import { getErrorMessage } from "@/utils/getErrorMessage";

import { LogContactDialog } from "./log-contact-dialog";
import { RecordDetailSheet } from "./record-detail-sheet";
import { RecordsList } from "./records-list";
import { RemindersCard } from "./reminders-card";
import { RenewDialog } from "./renew-dialog";
import { ServiceFormDialog } from "./service-form-dialog";
import { SummaryCards } from "./summary-cards";

const nameOf = (record: TargetRecord) => ("domainName" in record ? record.domainName || "Domain" : record.provider || "Hosting");

const refsOf = (group: ServiceGroup): RecordRef[] => group.items.map((item) => ({ type: item.targetType, id: item._id }));

export function DomainHostingPageClient() {
  const canWrite = useCan("domain-hosting:create");
  const canSeeCredentials = useCan("domain-hosting:reveal");
  // Without project:view (e.g. developers) the dropdown reads /projects/my-projects.
  const canViewAllProjects = useCan("project:view");

  const [form, setForm] = useState<{ items?: ServiceItem[]; add?: TargetType } | null>(null);
  const [renew, setRenew] = useState<{ type: TargetType; record: TargetRecord } | null>(null);
  const [log, setLog] = useState<{ records: RecordRef[]; name: string } | null>(null);
  const [remove, setRemove] = useState<ServiceItem | null>(null);
  const [view, setView] = useState<RecordRef[] | null>(null);

  const projects = useProjectOptions(canWrite, canViewAllProjects);
  const deleteMutation = useDeleteTarget();

  const handleDelete = async () => {
    if (!remove) return;
    try {
      await deleteMutation.mutateAsync({ type: remove.targetType, id: remove._id });
      toast.success(`${nameOf(remove)} deleted.`);
      setRemove(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete the record."));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Domain & Hosting</h1>
          <p className="text-sm text-muted-foreground">Everything that needs renewing, nearest first.</p>
        </div>
        {canWrite && (
          <Button onClick={() => setForm({})}>
            <Plus /> Add domain & hosting
          </Button>
        )}
      </div>

      <SummaryCards />
      {canWrite && <RemindersCard onOpen={(type, id) => setView([{ type, id }])} />}

      <RecordsList
        canWrite={canWrite}
        onView={(group) => setView(refsOf(group))}
        onEdit={(group, add) => setForm({ items: group.items, add })}
        onNote={(group) => setLog({ records: refsOf(group), name: group.items[0].customerName || "Domain & hosting" })}
      />

      {canWrite && form && (
        <ServiceFormDialog
          onClose={() => setForm(null)}
          items={form.items}
          add={form.add}
          projects={projects.data ?? []}
          projectsLoading={projects.isLoading}
          canSeeCredentials={canSeeCredentials}
        />
      )}

      {renew && (
        <RenewDialog
          open
          onOpenChange={(open) => !open && setRenew(null)}
          type={renew.type}
          recordId={renew.record._id}
          recordName={nameOf(renew.record)}
          currentExpiry={renew.record.expiryDate}
          termMonths={renew.record.termMonths}
        />
      )}

      {log && (
        <LogContactDialog
          open
          onOpenChange={(open) => !open && setLog(null)}
          records={log.records}
          recordName={log.name}
          defaultAction="note"
        />
      )}

      {view && (
        <RecordDetailSheet
          open
          onOpenChange={(open) => !open && setView(null)}
          records={view}
          canWrite={canWrite}
          canSeeCredentials={canSeeCredentials}
          onEdit={(items) => {
            setView(null);
            setForm({ items });
          }}
          onRenew={(type, record) => {
            setView(null);
            setRenew({ type, record });
          }}
          onDelete={(item) => {
            setView(null);
            setRemove(item);
          }}
          onNote={(name) => {
            setLog({ records: view, name });
            setView(null);
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(remove)}
        onOpenChange={(open) => !open && setRemove(null)}
        title="Delete this record?"
        description={remove ? `${nameOf(remove)} will be removed from the list. Its history is kept.` : ""}
        confirmText="Delete"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
