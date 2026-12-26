"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CalendarX, Download, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { useAttendanceList, useExportReports } from "@/features/attendance/hooks/use-attendance";
import { formatDay, toDhakaDay, userName } from "@/features/attendance/utils/attendance.utils";
import { useAssignableUsers } from "@/features/users/hooks/useAssignableUsers";

import { ReportView } from "./report-view";

const todayInDhaka = () => toDhakaDay(new Date().toISOString());

/** Manager view of daily tasks, filtered by date range and staff, with CSV export. */
export function AttendanceReportsTab() {
  const [today] = useState(todayInDhaka);
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [staff, setStaff] = useState("all");
  const [page, setPage] = useState(1);

  const users = useAssignableUsers();
  const people = users.data?.data ?? [];
  const selected = people.find((p) => p._id === staff);
  const filters = {
    from: from || undefined,
    to: to || undefined,
    userId: staff === "all" ? undefined : staff,
  };

  const { data, isLoading, isError, error } = useAttendanceList({ ...filters, page, limit: 15 });
  const rows = data?.data ?? [];
  const meta = data?.meta;

  // Checked in today but nothing submitted yet, whatever the filters above say.
  const todayList = useAttendanceList({ from: today, to: today, page: 1, limit: 100 });
  const pending = (todayList.data?.data ?? []).filter((r) => !r.workReport);

  const exportCsv = useExportReports();
  const download = async () => {
    try {
      const { data: file } = await exportCsv.mutateAsync(filters);
      // The BOM makes Excel read Bangla text as UTF-8.
      const url = URL.createObjectURL(new Blob(["\uFEFF", file.csv], { type: "text/csv;charset=utf-8;" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = file.filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to export");
    }
  };

  const dateInput = (id: string, label: string, value: string, set: (v: string) => void) => (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </label>
      <Input
        id={id}
        type="date"
        className="w-40"
        value={value}
        onChange={(e) => {
          set(e.target.value);
          setPage(1);
        }}
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        {dateInput("report-from", "From", from, setFrom)}
        {dateInput("report-to", "To", to, setTo)}
        <div className="grid gap-1.5">
          <span className="text-xs text-muted-foreground">Staff</span>
          <Select
            value={staff}
            onValueChange={(v) => {
              setStaff(v ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="w-52" aria-label="Staff">
              <SelectValue>
                {selected ? `${selected.firstName} ${selected.lastName}`.trim() : "All staff"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All staff</SelectItem>
              {people.map((p) => (
                <SelectItem key={p._id} value={p._id}>
                  {`${p.firstName} ${p.lastName}`.trim()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="ml-auto" onClick={download} disabled={exportCsv.isPending || rows.length === 0}>
          {exportCsv.isPending ? <Loader2 className="animate-spin" /> : <Download />}
          Export CSV
        </Button>
      </div>

      {pending.length > 0 && (
        <p className="rounded-lg border border-warning/30 bg-warning-soft p-3 text-sm">
          <span className="font-medium">Not submitted today ({pending.length}):</span>{" "}
          {pending.map((r) => userName(r.user)).join(", ")}
        </p>
      )}

      {isError ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error instanceof Error ? error.message : "Unable to load daily tasks."}
        </div>
      ) : isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-10 text-center">
          <CalendarX className="text-muted-foreground" />
          <p className="font-medium">No records for these filters</p>
        </div>
      ) : (
        rows.map((r) => (
          <Card key={r._id}>
            <CardContent className="flex flex-col gap-2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{userName(r.user)}</p>
                <p className="text-xs text-muted-foreground">{formatDay(r.date)}</p>
              </div>
              {r.workReport ? (
                <ReportView content={r.workReport.content} />
              ) : (
                <p className="text-sm text-muted-foreground">No report</p>
              )}
            </CardContent>
          </Card>
        ))
      )}

      {meta && meta.totalPage > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Page {meta.page} of {meta.totalPage}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= meta.totalPage} onClick={() => setPage(page + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
