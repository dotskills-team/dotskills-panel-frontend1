"use client";

import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, RefreshCw, Search, StickyNote, Trash2 } from "lucide-react";

import TablePagination from "@/components/shared/TablePagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useServiceRecords } from "@/features/domain-hosting/hooks/use-domain-hosting";
import { personName } from "@/features/domain-hosting/utils/domain-hosting.payload";
import { formatDate } from "@/lib/format";
import type { DomainHostingFilters, ServiceRow } from "@/types/domain-hosting.types";

import { ExpiryBadge } from "./status-badges";

interface RecordsListProps {
  canWrite: boolean;
  onView: (row: ServiceRow) => void;
  onEdit: (row: ServiceRow) => void;
  /** Opens `row` with the section for the other kind ready to fill in. */
  onAddOther: (row: ServiceRow) => void;
  onRenew: (row: ServiceRow) => void;
  onNote: (row: ServiceRow) => void;
  onDelete: (row: ServiceRow) => void;
}

const INITIAL: DomainHostingFilters = {
  page: 1,
  limit: 15,
  searchTerm: "",
  type: "",
  status: "",
  accountOwner: "",
  expiryFrom: "",
  expiryTo: "",
};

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
] as const;

export const rowName = (row: ServiceRow) =>
  row.targetType === "domain" ? row.domainName || "Domain" : row.provider || "Hosting";

/** One row per project or customer, with its domain and hosting side by side. */
export function RecordsList({ canWrite, onView, onEdit, onAddOther, onRenew, onNote, onDelete }: RecordsListProps) {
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
  const rows = data?.data ?? [];
  const meta = data?.meta;
  const filtered = Boolean(
    filters.searchTerm || filters.type || filters.status || filters.accountOwner || filters.expiryFrom || filters.expiryTo,
  );
  const update = (patch: Partial<DomainHostingFilters>) => setFilters((prev) => ({ ...prev, ...patch, page: 1 }));

  const action = (label: string, Icon: typeof Eye, run: () => void) => (
    <Button variant="ghost" size="icon-sm" aria-label={label} title={label} onClick={run}>
      <Icon />
    </Button>
  );

  const record = (row: ServiceRow) => (
    <div key={row._id} className="space-y-1.5">
      <div>
        <p className="break-all font-medium">
          {rowName(row)}
          {row.status === "cancelled" && <span className="text-xs text-muted-foreground"> (Cancelled)</span>}
        </p>
        <p className="text-xs text-muted-foreground">
          {row.targetType === "domain" && row.registrar ? `${row.registrar} · ` : ""}
          {row.accountOwner === "client" ? "Client's account" : "Our account"}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span>{row.expiryDate ? formatDate(row.expiryDate) : "—"}</span>
        <ExpiryBadge daysLeft={row.daysLeft} />
      </div>
      <p className="text-xs text-muted-foreground">
        Renewal: {row.currency} {(row.renewalPrice ?? 0).toLocaleString()}
      </p>
      {row.latestNote && (
        <button type="button" className="block max-w-72 text-left" onClick={() => onView(row)}>
          <span className="block truncate text-sm">{row.latestNote.note}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {personName(row.latestNote.createdBy)} · {formatDate(row.latestNote.createdAt, "dd MMM")}
            {row.noteCount > 1 ? ` · +${row.noteCount - 1} more` : ""}
          </span>
        </button>
      )}
      <div className="flex flex-wrap items-center gap-1">
        {canWrite && row.status !== "cancelled" && (
          <Button size="sm" variant="outline" onClick={() => onRenew(row)}>
            <RefreshCw /> Renew
          </Button>
        )}
        {canWrite && action("Add note", StickyNote, () => onNote(row))}
        {action("View", Eye, () => onView(row))}
        {canWrite && action("Edit", Pencil, () => onEdit(row))}
        {canWrite && action("Delete", Trash2, () => onDelete(row))}
      </div>
    </div>
  );

  const cell = (items: ServiceRow[], kind: "domain" | "hosting") => {
    const own = items.filter((item) => item.targetType === kind);
    if (own.length) return <div className="space-y-3 divide-y [&>*+*]:pt-3">{own.map(record)}</div>;
    // While one kind is filtered out, an empty cell does not mean there is none.
    if (!canWrite || filters.type) return <span className="text-xs text-muted-foreground">—</span>;
    return (
      <Button size="sm" variant="ghost" onClick={() => onAddOther(items[0])}>
        <Plus /> Add {kind}
      </Button>
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search"
            placeholder="Search domain, provider, client"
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
              <TableHead>Customer</TableHead>
              <TableHead>Domain</TableHead>
              <TableHead>Hosting</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className={isFetching && !isLoading ? "opacity-60" : undefined}>
            {isLoading || isError || rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="py-10 text-center text-sm text-muted-foreground">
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
              rows.map(({ key, items }) => (
                <TableRow key={key} className="align-top">
                  <TableCell className="w-1/5 min-w-40 align-top">
                    <p className="font-medium">{items[0].clientName || "—"}</p>
                    <p className="text-xs text-muted-foreground">
                      {items[0].project ? items[0].projectName : items[0].customer?.phone || "Domain / hosting only"}
                    </p>
                  </TableCell>
                  <TableCell className="w-2/5 min-w-64 whitespace-normal align-top">{cell(items, "domain")}</TableCell>
                  <TableCell className="w-2/5 min-w-64 whitespace-normal align-top">{cell(items, "hosting")}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {meta && meta.totalPage > 1 && (
        <TablePagination
          currentPage={meta.page}
          totalPages={meta.totalPage}
          isPending={isFetching}
          onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
        />
      )}
    </div>
  );
}
