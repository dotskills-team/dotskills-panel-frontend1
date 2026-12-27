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
  StickyNote,
  Trash2,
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
import { priceTotals } from "@/features/domain-hosting/utils/service-form";
import {
  CONTACT_METHOD_OPTIONS,
  LOG_ACTION_LABEL,
  TARGET_LABEL,
} from "@/features/domain-hosting/constants/domain-hosting.constant";
import { useRecordDetails, useRecordLogs } from "@/features/domain-hosting/hooks/use-domain-hosting";
import type {
  ContactMethod,
  DomainRecord,
  HostingRecord,
  RecordRef,
  RenewalLogRecord,
  ServiceItem,
  TargetRecord,
  TargetType,
} from "@/types/domain-hosting.types";

interface RecordDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Everything belonging to one customer. */
  records: RecordRef[];
  canWrite: boolean;
  canSeeCredentials: boolean;
  onEdit: (items: ServiceItem[]) => void;
  onRenew: (type: TargetType, record: TargetRecord) => void;
  onDelete: (item: ServiceItem) => void;
  onNote: (name: string) => void;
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

/** The fields of one domain or hosting section of the form. */
function RecordDetails({ type, record, canSeeCredentials }: { type: TargetType; record: TargetRecord; canSeeCredentials: boolean }) {
  const domain = type === "domain" ? (record as DomainRecord) : null;
  const hosting = type === "hosting" ? (record as HostingRecord) : null;
  // The form holds one login per record.
  const access = domain ? domain.credentials : hosting?.credentials?.[0];
  const panelLink = access?.loginUrl || hosting?.controlPanelUrl;

  return (
    <>
      <dl className="grid grid-cols-2 gap-4">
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
  records,
  canWrite,
  canSeeCredentials,
  onEdit,
  onRenew,
  onDelete,
  onNote,
}: RecordDetailSheetProps) {
  const details = useRecordDetails(records);
  const histories = useRecordLogs(records);

  const items = details.flatMap((query, index) =>
    query.data ? [{ ...query.data, targetType: records[index].type } as ServiceItem] : [],
  );
  const loading = details.some((query) => query.isLoading);
  const owner = items[0];
  const name = owner?.customerName || "Domain & hosting";
  const logs = histories
    .flatMap((query) => query.data ?? [])
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const title = (item: ServiceItem) =>
    item.targetType === "domain" ? item.domainName || "Domain" : item.provider || "Hosting";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto p-0 sm:max-w-xl">
        <div className="space-y-6 p-6">
          <SheetHeader className="p-0">
            <SheetTitle className="break-words text-lg">{loading ? "Loading..." : name}</SheetTitle>
            <SheetDescription>
              {[owner?.contactName, owner?.contactPhone, owner?.contactEmail].filter(Boolean).join(" · ") ||
                "No contact details"}
            </SheetDescription>
          </SheetHeader>

          {details.some((query) => query.isError) && (
            <p className="text-sm text-destructive">Unable to load the record. Close and try again.</p>
          )}
          {loading && <Skeleton className="h-32 w-full" />}

          {!loading && items.length > 0 && (
            <>
              {canWrite && (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => onEdit(items)}>
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => onNote(name)}>
                    <StickyNote className="h-4 w-4" />
                    Add note
                  </Button>
                </div>
              )}

              {priceTotals(items).map(([currency, sum]) => (
                <dl key={currency} className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/40 p-4">
                  <InfoRow label="Total price" value={formatMoney(sum.price, currency)} />
                  <InfoRow label="Total VAT" value={formatMoney(sum.vat, currency)} />
                  <InfoRow label="Total with VAT" value={formatMoney(sum.price + sum.vat, currency)} />
                  <InfoRow label="Total renewal price" value={formatMoney(sum.renewal, currency)} />
                </dl>
              ))}

              {items.map((item) => (
                <section key={item._id} className="space-y-4 rounded-xl border p-4">
                  <div className="space-y-2">
                    <p className="text-xs uppercase text-muted-foreground">{TARGET_LABEL[item.targetType]}</p>
                    <h3 className="break-all font-semibold">{title(item)}</h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={item.status} />
                      <ExpiryBadge daysLeft={item.daysLeft} />
                    </div>
                  </div>

                  <RecordDetails type={item.targetType} record={item} canSeeCredentials={canSeeCredentials} />

                  {canWrite && (
                    <div className="flex flex-wrap gap-2">
                      {item.status !== "cancelled" && (
                        <Button size="sm" variant="outline" onClick={() => onRenew(item.targetType, item)}>
                          <RefreshCw className="h-4 w-4" />
                          Renew
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => onDelete(item)}>
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  )}
                </section>
              ))}
            </>
          )}

          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <CalendarClock className="h-4 w-4" />
              Notes, contact & renewal history
            </h3>

            {histories.some((query) => query.isLoading) && <Skeleton className="h-10 w-full" />}

            {histories.some((query) => query.isError) && (
              <p className="text-sm text-destructive">Unable to load the history.</p>
            )}

            {histories.every((query) => query.isSuccess) && logs.length === 0 && (
              <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>
            )}

            {logs.length > 0 && (
              <ol className="relative space-y-0 border-l pl-0">
                {logs.map((log) => (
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
