"use client";

import { useEffect, useState } from "react";
import { Eye, Pencil, RefreshCw, Search, StickyNote, Trash2 } from "lucide-react";

import TablePagination from "@/components/shared/TablePagination";
import { Badge } from "@/components/ui/badge";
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

/** Every domain and hosting record in one table, nearest expiry first. */
export function RecordsList({ canWrite, onView, onEdit, onRenew, onNote, onDelete }: RecordsListProps) {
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
              <TableHead>Domain / Hosting</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Renew date</TableHead>
              <TableHead className="text-right">Renewal price</TableHead>
              <TableHead>Latest note</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className={isFetching && !isLoading ? "opacity-60" : undefined}>
            {isLoading || isError || rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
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
              rows.map((row) => (
                <TableRow key={row._id}>
                  <TableCell className="max-w-60">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-[10px] uppercase">
                        {row.targetType}
                      </Badge>
                      <span className="truncate font-medium">{rowName(row)}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {row.targetType === "domain" && row.registrar ? `${row.registrar} · ` : ""}
                      {row.accountOwner === "client" ? "Client's account" : "Our account"}
                      {row.status === "cancelled" ? " · Cancelled" : ""}
                    </p>
                  </TableCell>
                  <TableCell className="max-w-52">
                    <p className="truncate">{row.clientName || "—"}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {row.project ? row.projectName : row.customer?.phone || "Domain / hosting only"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1">
                      <span className="text-sm">{row.expiryDate ? formatDate(row.expiryDate) : "—"}</span>
                      <ExpiryBadge daysLeft={row.daysLeft} />
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right text-sm">
                    {row.currency} {(row.renewalPrice ?? 0).toLocaleString()}
                  </TableCell>
                  <TableCell className="max-w-56">
                    {row.latestNote ? (
                      <button type="button" className="block w-full text-left" onClick={() => onView(row)}>
                        <span className="block truncate text-sm">{row.latestNote.note}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {personName(row.latestNote.createdBy)} · {formatDate(row.latestNote.createdAt, "dd MMM")}
                          {row.noteCount > 1 ? ` · +${row.noteCount - 1} more` : ""}
                        </span>
                      </button>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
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
                  </TableCell>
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
