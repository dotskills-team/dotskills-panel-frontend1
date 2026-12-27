"use client";

import { useEffect, useState } from "react";
import { Check, Eye, Pencil, Plus, Search, StickyNote } from "lucide-react";
import { toast } from "sonner";

import TablePagination from "@/components/shared/TablePagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDaysLeft, getExpiryTone } from "@/features/domain-hosting/constants/domain-hosting.constant";
import { useServiceRecords, useSetContacted } from "@/features/domain-hosting/hooks/use-domain-hosting";
import { personName } from "@/features/domain-hosting/utils/domain-hosting.payload";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DomainHostingFilters, ServiceGroup, ServiceRow, TargetType } from "@/types/domain-hosting.types";
import { getErrorMessage } from "@/utils/getErrorMessage";

interface RecordsListProps {
  canWrite: boolean;
  onView: (group: ServiceGroup) => void;
  /** `add` opens the form with a blank section of that kind switched on. */
  onEdit: (group: ServiceGroup, add?: TargetType) => void;
  onNote: (group: ServiceGroup) => void;
}

const INITIAL: DomainHostingFilters = {
  page: 1,
  limit: 15,
  searchTerm: "",
  type: "",
  status: "",
  accountOwner: "",
  contacted: "",
  expiryFrom: "",
  expiryTo: "",
};

const PAGE_SIZES = [10, 15, 30, 50];

const FILTERS = [
  {
    key: "type",
    all: "Domain & hosting",
    options: [
      ["domain", "Domain only"],
      ["hosting", "Hosting only"],
    ],
  },
  {
    key: "status",
    all: "All statuses",
    options: [
      ["expired", "Expired"],
      ["expiring_soon", "Expiring in 30 days"],
      ["active", "Active"],
      ["cancelled", "Cancelled"],
    ],
  },
  {
    key: "accountOwner",
    all: "All accounts",
    options: [
      ["company", "Our account"],
      ["client", "Client's account"],
    ],
  },
  {
    key: "contacted",
    all: "Contacted or not",
    options: [
      ["no", "Not contacted"],
      ["yes", "Contacted"],
    ],
  },
] as const;

export const rowName = (row: ServiceRow) =>
  row.targetType === "domain" ? row.domainName || "Domain" : row.provider || "Hosting";

const DATE_TONE = {
  expired: "text-destructive",
  critical: "text-orange-600 dark:text-orange-300",
  warning: "text-yellow-700 dark:text-yellow-300",
  ok: "text-muted-foreground",
} as const;

/** The name, with the renew date and whose account it is underneath. */
function ServiceCell({ items }: { items: ServiceRow[] }) {
  // Items arrive nearest expiry first, so the most urgent running one is shown.
  const item = items.find((row) => row.status !== "cancelled") ?? items[0];
  const { daysLeft } = item;
  const tone = daysLeft === null ? "ok" : getExpiryTone(daysLeft);

  return (
    <div className="max-w-56">
      <p className="truncate font-medium" title={items.map(rowName).join(", ")}>
        {rowName(item)}
        {items.length > 1 && <span className="text-xs text-muted-foreground"> +{items.length - 1}</span>}
      </p>
      <p className="whitespace-nowrap text-xs text-muted-foreground">
        <span className={DATE_TONE[tone]} title={daysLeft === null ? undefined : formatDaysLeft(daysLeft)}>
          {item.status === "cancelled" ? "Cancelled" : item.expiryDate ? formatDate(item.expiryDate) : "No renew date"}
          {item.status !== "cancelled" && daysLeft !== null && daysLeft <= 30 && ` (${daysLeft < 0 ? "expired" : `${daysLeft}d`})`}
        </span>
        {" · "}
        {item.accountOwner === "client" ? "Client's account" : "Our account"}
      </p>
    </div>
  );
}

/** One compact row per project or customer. */
export function RecordsList({ canWrite, onView, onEdit, onNote }: RecordsListProps) {
  const [filters, setFilters] = useState<DomainHostingFilters>(INITIAL);
  const [search, setSearch] = useState("");

  // Debounced so typing does not fire a request per key.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((prev) => (prev.searchTerm === search.trim() ? prev : { ...prev, searchTerm: search.trim(), page: 1 }));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  const { data, isLoading, isFetching, isError, refetch } = useServiceRecords(filters);
  const contactedMutation = useSetContacted();
  const rows = data?.data ?? [];
  const meta = data?.meta;
  const filtered = Object.entries(filters).some(([key, value]) => key !== "page" && key !== "limit" && value);
  const update = (patch: Partial<DomainHostingFilters>) => setFilters((prev) => ({ ...prev, ...patch, page: 1 }));

  // Deleting or re-marking the last row of the last page would otherwise leave an empty page.
  if (meta && !isFetching && meta.totalPage > 0 && (filters.page ?? 1) > meta.totalPage) {
    setFilters((prev) => ({ ...prev, page: meta.totalPage }));
  }

  const toggleContacted = async (items: ServiceRow[], contacted: boolean) => {
    try {
      await contactedMutation.mutateAsync({
        records: items.map((item) => ({ type: item.targetType, id: item._id })),
        contacted,
      });
      toast.success(contacted ? "Marked as contacted." : "Marked as not contacted.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to save."));
    }
  };

  const action = (label: string, Icon: typeof Eye, run: () => void) => (
    <Button variant="ghost" size="icon-sm" aria-label={label} title={label} onClick={run}>
      <Icon />
    </Button>
  );

  const row = (group: ServiceGroup) => {
    const { key, items } = group;
    const first = items[0];
    const live = items.filter((item) => item.status !== "cancelled");
    const contacted = live.length > 0 && live.every((item) => item.contacted);
    const contactedBy = live.find((item) => item.contacted);
    const noteCount = items.reduce((sum, item) => sum + item.noteCount, 0);
    const latest = items
      .flatMap((item) => (item.latestNote ? [item.latestNote] : []))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

    const service = (kind: TargetType) => {
      const own = items.filter((item) => item.targetType === kind);
      if (own.length) return <ServiceCell items={own} />;
      // While one kind is filtered out, an empty cell does not mean there is none.
      if (!canWrite || filters.type) return <span className="text-muted-foreground">—</span>;
      return (
        <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={() => onEdit(group, kind)}>
          <Plus /> Add
        </Button>
      );
    };

    return (
      <TableRow key={key} className={cn(contacted && "bg-emerald-500/10 hover:bg-emerald-500/15")}>
        <TableCell>
          <p className="max-w-44 truncate font-medium" title={first.customerName}>
            {first.customerName || "—"}
          </p>
          {!first.project && <p className="text-xs text-muted-foreground">Domain / hosting only</p>}
        </TableCell>
        <TableCell>
          <p className="max-w-36 truncate" title={first.contactName}>
            {first.contactName || "—"}
          </p>
        </TableCell>
        <TableCell className="text-xs">
          {first.contactPhone && (
            <a className="block hover:underline" href={`tel:${first.contactPhone}`}>
              {first.contactPhone}
            </a>
          )}
          {first.contactEmail && (
            <a className="block max-w-44 truncate text-muted-foreground hover:underline" href={`mailto:${first.contactEmail}`}>
              {first.contactEmail}
            </a>
          )}
          {!first.contactPhone && !first.contactEmail && <span className="text-muted-foreground">—</span>}
        </TableCell>
        <TableCell>{service("domain")}</TableCell>
        <TableCell>{service("hosting")}</TableCell>
        <TableCell>
          <Button
            size="sm"
            variant="outline"
            aria-pressed={contacted}
            disabled={!canWrite || !live.length || contactedMutation.isPending}
            title={
              contacted && contactedBy?.contactedAt
                ? `By ${contactedBy.contactedByName || "unknown"} on ${formatDate(contactedBy.contactedAt)}. Click to undo.`
                : "Click after contacting the client"
            }
            className={cn(
              "rounded-full",
              contacted
                ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 hover:text-white dark:bg-emerald-600"
                : "border-amber-500/60 text-amber-700 dark:text-amber-300",
            )}
            onClick={() => toggleContacted(items, !contacted)}
          >
            {contacted && <Check />}
            {contacted ? "Contacted" : "Not contacted"}
          </Button>
        </TableCell>
        <TableCell>
          <div className="flex justify-end gap-1">
            {action("View details", Eye, () => onView(group))}
            {canWrite && action("Edit", Pencil, () => onEdit(group))}
            {canWrite && (
              <Button
                variant="ghost"
                size="sm"
                aria-label="Add note"
                title={latest ? `${latest.note}\n— ${personName(latest.createdBy)}` : "Add note"}
                onClick={() => onNote(group)}
              >
                <StickyNote />
                {noteCount > 0 && <span className="text-xs">{noteCount}</span>}
              </Button>
            )}
          </div>
        </TableCell>
      </TableRow>
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search"
            placeholder="Search domain, provider, client, phone"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {FILTERS.map((filter) => (
          <Select
            key={filter.key}
            value={filters[filter.key] || "all"}
            onValueChange={(value) => update({ [filter.key]: value === "all" ? "" : value })}
          >
            <SelectTrigger aria-label={filter.all} className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{filter.all}</SelectItem>
              {filter.options.map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}
        {(["expiryFrom", "expiryTo"] as const).map((key) => (
          <Input
            key={key}
            type="date"
            className="w-40"
            aria-label={key === "expiryFrom" ? "Expiry from" : "Expiry to"}
            value={filters[key] ?? ""}
            onChange={(e) => update({ [key]: e.target.value })}
          />
        ))}
        {filtered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("");
              setFilters(INITIAL);
            }}
          >
            Clear
          </Button>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              {["Customer", "Client", "Contact", "Domain", "Hosting", "Follow-up"].map((title) => (
                <TableHead key={title}>{title}</TableHead>
              ))}
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className={isFetching && !isLoading ? "opacity-60" : undefined}>
            {isLoading || isError || rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                  {isLoading ? (
                    <Skeleton className="h-5 w-full" />
                  ) : isError ? (
                    <Button size="sm" onClick={() => refetch()}>
                      Failed to load. Try again
                    </Button>
                  ) : filtered ? (
                    "No records match these filters."
                  ) : (
                    "No domains or hosting yet."
                  )}
                </TableCell>
              </TableRow>
            ) : (
              rows.map(row)
            )}
          </TableBody>
        </Table>
      </div>

      {meta && meta.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Showing {Math.min((meta.page - 1) * meta.limit + 1, meta.total)}–{Math.min(meta.page * meta.limit, meta.total)} of{" "}
            {meta.total}
          </p>
          <TablePagination
            currentPage={meta.page}
            totalPages={meta.totalPage}
            isPending={isFetching}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
          />
          <Select value={String(filters.limit)} onValueChange={(value) => update({ limit: Number(value) })}>
            <SelectTrigger aria-label="Rows per page" className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size} / page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}
