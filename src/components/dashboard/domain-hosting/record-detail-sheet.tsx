"use client";

import {
  CalendarClock,
  History,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  RefreshCw,
  MessageSquare,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { CredentialPasswordField } from "./credential-password-field";
import { ExpiryBadge, StatusBadge } from "./status-badges";
import { personName } from "@/features/domain-hosting/utils/domain-hosting.payload";
import {
  CONTACT_METHOD_OPTIONS,
  LOG_ACTION_LABEL,
} from "@/features/domain-hosting/constants/domain-hosting.constant";
import { useDomainHostingDetail, useRenewalLogs } from "@/features/domain-hosting/hooks/use-domain-hosting";
import type {
  ContactMethod,
  DomainRecord,
  HostingRecord,
  RenewalLogRecord,
  TargetRecord,
  TargetType,
} from "@/types/domain-hosting.types";

interface RecordDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: TargetType;
  recordId: string | null;
  canWrite: boolean;
  canSeeCredentials: boolean;
  onEdit: (record: TargetRecord) => void;
  onRenew: (record: TargetRecord) => void;
  onLogContact: (record: TargetRecord) => void;
}

const formatMoney = (amount: number | undefined, currency: string) =>
  amount === undefined ? "—" : `${currency} ${amount.toLocaleString()}`;

const CONTACT_ICON: Record<ContactMethod, typeof Phone> = {
  phone: Phone,
  whatsapp: MessageCircle,
  email: Mail,
  other: MessageSquare,
};

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="break-words text-sm font-medium">{value || "—"}</dd>
    </div>
  );
}

/** One row of the renewal / contact timeline. */
function TimelineItem({ log }: { log: RenewalLogRecord }) {
  const Icon = log.action === "renewed" ? RefreshCw : log.contactMethod ? CONTACT_ICON[log.contactMethod] : History;
  const methodLabel = CONTACT_METHOD_OPTIONS.find((option) => option.value === log.contactMethod)?.label;

  return (
    <li className="relative pb-6 pl-8 last:pb-0">
      <span className="absolute left-0 top-0.5 flex h-6 w-6 items-center justify-center rounded-full border bg-background">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      </span>
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium">{LOG_ACTION_LABEL[log.action]}</span>
          {methodLabel && <Badge variant="secondary">{methodLabel}</Badge>}
          <span className="text-xs text-muted-foreground">{formatDate(log.createdAt, "dd MMM yyyy, hh:mm a")}</span>
        </div>

        {log.action === "renewed" && (
          <p className="text-xs text-muted-foreground">
            Expiry {log.oldExpiryDate ? formatDate(log.oldExpiryDate) : "—"} → {log.newExpiryDate ? formatDate(log.newExpiryDate) : "—"}
            {typeof log.amountPaid === "number" && log.amountPaid > 0 && ` · Paid ${log.amountPaid.toLocaleString()}`}
          </p>
        )}

        {log.note && <p className="whitespace-pre-wrap text-sm text-muted-foreground">{log.note}</p>}

        {log.createdBy && (
          <p className="text-xs text-muted-foreground">by {personName(log.createdBy)}</p>
        )}
      </div>
    </li>
  );
}

/** Shows exactly the fields of the add / edit form. */
function RecordDetails({ type, record, canSeeCredentials }: { type: TargetType; record: TargetRecord; canSeeCredentials: boolean }) {
  const domain = type === "domain" ? (record as DomainRecord) : null;
  const hosting = type === "hosting" ? (record as HostingRecord) : null;
  // The form holds one login per record.
  const access = domain ? domain.credentials : hosting?.credentials?.[0];
  const panelLink = access?.loginUrl || hosting?.controlPanelUrl;

  return (
    <>
      <dl className="grid grid-cols-2 gap-4">
        <InfoRow label="Customer type" value={record.project ? "Our project" : "Domain / hosting only"} />
        <InfoRow label="Customer" value={record.clientName} />
        {record.customer?.phone && <InfoRow label="Phone" value={record.customer.phone} />}
        {record.customer?.email && <InfoRow label="Email" value={record.customer.email} />}
        {domain && <InfoRow label="Domain name" value={domain.domainName} />}
        <InfoRow label={domain ? "Domain provider" : "Hosting provider"} value={domain ? domain.registrar : hosting?.provider} />
        <InfoRow label="Account" value={record.accountOwner === "client" ? "Client's account" : "Our account"} />
        <InfoRow label="Price" value={formatMoney(record.purchasePrice, record.currency)} />
        <InfoRow label="VAT amount" value={formatMoney(record.vat, record.currency)} />
        <InfoRow label="Renewal price" value={formatMoney(record.renewalPrice, record.currency)} />
        <InfoRow label="Start date" value={record.purchaseDate ? formatDate(record.purchaseDate) : ""} />
        <InfoRow label="Duration" value={record.termMonths ? `${record.termMonths} month(s)` : ""} />
        <InfoRow label="Renew date" value={record.expiryDate ? formatDate(record.expiryDate) : ""} />
      </dl>

      {canSeeCredentials && access && (
        <section className="space-y-3 rounded-lg border p-4">
          <h3 className="text-sm font-semibold">Account access</h3>
          <dl className="grid grid-cols-2 gap-4">
            <InfoRow label="Login email / username" value={access.username} />
            <InfoRow label="Panel link" value={panelLink} />
          </dl>
          <div className="space-y-1.5">
            <p className="text-xs text-muted-foreground">Password</p>
            <CredentialPasswordField
              type={type}
              recordId={record._id}
              credentialId={hosting?.credentials?.[0]?._id}
              hasPassword={Boolean(access.hasPassword)}
            />
          </div>
        </section>
      )}
    </>
  );
}

export function RecordDetailSheet({
  open,
  onOpenChange,
  type,
  recordId,
  canWrite,
  canSeeCredentials,
  onEdit,
  onRenew,
  onLogContact,
}: RecordDetailSheetProps) {
  const detailQuery = useDomainHostingDetail(type, open ? recordId : null);
  const logsQuery = useRenewalLogs(type, open ? recordId : null);

  const record = detailQuery.data;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto p-0 sm:max-w-xl">
        <div className="space-y-6 p-6">
          <SheetHeader className="p-0">
            {detailQuery.isLoading || !record ? (
              <>
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </>
            ) : (
              <>
                <SheetTitle className="break-all text-lg">
                  {type === "domain" ? (record as DomainRecord).domainName : (record as HostingRecord).provider || "Hosting"}
                </SheetTitle>
                <SheetDescription asChild>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={record.status} />
                    <ExpiryBadge daysLeft={record.daysLeft} />
                    <span className="text-xs text-muted-foreground">{record.expiryDate ? `Expires ${formatDate(record.expiryDate)}` : ""}</span>
                  </div>
                </SheetDescription>
              </>
            )}
          </SheetHeader>

          {detailQuery.isError && (
            <p className="text-sm text-destructive">Unable to load the record. Close and try again.</p>
          )}

          {record && (
            <>
              {canWrite && (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => onEdit(record)}>
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button size="sm" onClick={() => onRenew(record)}>
                    <RefreshCw className="h-4 w-4" />
                    Renew
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => onLogContact(record)}>
                    <Phone className="h-4 w-4" />
                    Log contact
                  </Button>
                </div>
              )}

              <RecordDetails type={type} record={record} canSeeCredentials={canSeeCredentials} />
            </>
          )}

          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <CalendarClock className="h-4 w-4" />
              Renewal & contact history
            </h3>

            {logsQuery.isLoading && (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-5/6" />
              </div>
            )}

            {logsQuery.isError && <p className="text-sm text-destructive">Unable to load the history.</p>}

            {logsQuery.data && logsQuery.data.length === 0 && (
              <p className="text-sm text-muted-foreground">No renewals or contacts recorded yet.</p>
            )}

            {logsQuery.data && logsQuery.data.length > 0 && (
              <ol className="relative space-y-0 border-l pl-0">
                {logsQuery.data.map((log) => (
                  <TimelineItem key={log._id} log={log} />
                ))}
              </ol>
            )}
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
