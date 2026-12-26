"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useDeleteTarget, useProjectOptions } from "@/features/domain-hosting/hooks/use-domain-hosting";
import { useCan } from "@/hooks/auth/useCan";
import type { ServiceRow, TargetRecord, TargetType } from "@/types/domain-hosting.types";
import { getErrorMessage } from "@/utils/getErrorMessage";

import { LogContactDialog } from "./log-contact-dialog";
import { RecordDetailSheet } from "./record-detail-sheet";
import { RecordsList, rowName } from "./records-list";
import { RemindersCard } from "./reminders-card";
import { RenewDialog } from "./renew-dialog";
import { ServiceFormDialog } from "./service-form-dialog";
import { SummaryCards } from "./summary-cards";

const nameOf = (record: TargetRecord) => ("domainName" in record ? record.domainName || "Domain" : record.provider || "Hosting");

interface Action {
  type: TargetType;
  record: TargetRecord;
}

export function DomainHostingPageClient() {
  const canWrite = useCan("domain-hosting:create");
  const canSeeCredentials = useCan("domain-hosting:reveal");
  // Without project:view (e.g. developers) the dropdown reads /projects/my-projects.
  const canViewAllProjects = useCan("project:view");

  const [form, setForm] = useState<{ record: ServiceRow | null; addOther?: boolean } | null>(null);
  const [renew, setRenew] = useState<Action | null>(null);
  const [log, setLog] = useState<(Action & { action: "note" | "client_contacted" }) | null>(null);
  const [remove, setRemove] = useState<ServiceRow | null>(null);
  // `row` is missing when the sheet is opened from a reminder.
  const [view, setView] = useState<{ type: TargetType; id: string; row?: ServiceRow } | null>(null);

  const projects = useProjectOptions(canWrite, canViewAllProjects);
  const deleteMutation = useDeleteTarget();

  const handleDelete = async () => {
    if (!remove) return;
    try {
      await deleteMutation.mutateAsync({ type: remove.targetType, id: remove._id });
      toast.success(`${rowName(remove)} deleted.`);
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
          <Button onClick={() => setForm({ record: null })}>
            <Plus /> Add domain & hosting
          </Button>
        )}
      </div>

      <SummaryCards />
      {canWrite && <RemindersCard onOpen={(type, id) => setView({ type, id })} />}

      <RecordsList
        canWrite={canWrite}
        onView={(row) => setView({ type: row.targetType, id: row._id, row })}
        onEdit={(row) => setForm({ record: row })}
        onAddOther={(row) => setForm({ record: row, addOther: true })}
        onRenew={(row) => setRenew({ type: row.targetType, record: row })}
        onNote={(row) => setLog({ type: row.targetType, record: row, action: "note" })}
        onDelete={setRemove}
      />

      {canWrite && form && (
        <ServiceFormDialog
          onClose={() => setForm(null)}
          record={form.record}
          addOther={form.addOther}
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
          type={log.type}
          recordId={log.record._id}
          recordName={nameOf(log.record)}
          defaultAction={log.action}
        />
      )}

      {view && (
        <RecordDetailSheet
          open
          onOpenChange={(open) => !open && setView(null)}
          type={view.type}
          recordId={view.id}
          canWrite={canWrite}
          canSeeCredentials={canSeeCredentials}
          onEdit={(record) => {
            // The detail record is the freshest; the list row only adds its extras.
            const row = { ...view.row, ...record, targetType: view.type } as ServiceRow;
            setView(null);
            setForm({ record: row });
          }}
          onRenew={(record) => {
            setView(null);
            setRenew({ type: view.type, record });
          }}
          onLogContact={(record) => {
            setView(null);
            setLog({ type: view.type, record, action: "client_contacted" });
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(remove)}
        onOpenChange={(open) => !open && setRemove(null)}
        title="Delete this record?"
        description={remove ? `${rowName(remove)} will be removed from the list. Its history is kept.` : ""}
        confirmText="Delete"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
