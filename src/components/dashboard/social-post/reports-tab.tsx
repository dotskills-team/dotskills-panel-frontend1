"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, CircleCheck, Clock, Percent, Send, Shapes } from "lucide-react";

import { FinanceStatCard } from "@/components/dashboard/my-finance/FinanceStatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PLATFORM_LABEL,
  STATUS_CONFIG,
} from "@/features/social-post/constants/social-post.constant";
import { useSocialPostReport } from "@/features/social-post/hooks/use-social-post";
import { formatShortDay } from "@/features/social-post/utils/social-post.utils";
import type { PostStatus, SocialPlatform } from "@/types/social-post.types";

const tooltipStyle = {
  background: "var(--popover)",
  color: "var(--popover-foreground)",
  border: "1px solid var(--border)",
  borderRadius: 12,
};

const firstOfMonth = () => {
  const d = new Date();
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), 1)).toISOString().slice(0, 10);
};

const today = () => new Date().toISOString().slice(0, 10);

const addDays = (day: string, days: number) =>
  new Date(new Date(`${day}T00:00:00Z`).getTime() + days * 86400000).toISOString().slice(0, 10);

/** Row label for each groupBy mode. */
const rowLabel = (id: string, groupBy: string) => {
  if (groupBy === "day") return formatShortDay(id);
  if (groupBy === "month") {
    const [y, m] = id.split("-");
    return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-GB", {
      month: "short",
      year: "numeric",
    });
  }
  if (groupBy === "platform") return PLATFORM_LABEL[id as SocialPlatform] ?? id;
  return STATUS_CONFIG[id as PostStatus]?.label ?? id;
};

const GROUP_OPTIONS = [
  { value: "day", label: "By day" },
  { value: "month", label: "By month" },
  { value: "platform", label: "By platform" },
  { value: "status", label: "By status" },
];

export function ReportsTab() {
  const [from, setFrom] = useState(firstOfMonth);
  const [to, setTo] = useState(today);
  const [groupBy, setGroupBy] = useState("day");

  const { data, isLoading, isError, error } = useSocialPostReport({ from, to, groupBy });
  const report = data?.data;

  const rows = (report?.rows ?? []).map((r) => ({
    ...r,
    label: rowLabel(r._id, report?.groupBy ?? groupBy),
  }));

  const chartData = useMemo(
    () =>
      rows.map((r) => ({
        name: r.label.length > 12 ? `${r.label.slice(0, 12)}…` : r.label,
        Published: r.published,
        "Ready for publish": r.ready,
        "In progress": r.inProgress,
        Draft: r.draft,
      })),
    [rows],
  );

  const totals = report?.totals;
  const preset = (days: number | "month") => {
    if (days === "month") {
      setFrom(firstOfMonth());
      setTo(today());
      return;
    }
    setFrom(addDays(today(), -days));
    setTo(today());
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Filters */}
      <Card>
        <CardContent className="flex flex-wrap items-end gap-3 p-4">
          <div className="space-y-1.5">
            <label htmlFor="rep-from" className="text-xs font-medium text-muted-foreground">
              From
            </label>
            <Input id="rep-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-40" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="rep-to" className="text-xs font-medium text-muted-foreground">
              To
            </label>
            <Input id="rep-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-40" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="rep-group" className="text-xs font-medium text-muted-foreground">
              Group
            </label>
            <Select value={groupBy} onValueChange={setGroupBy}>
              <SelectTrigger id="rep-group" className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {GROUP_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => preset("month")}>
              This month
            </Button>
            <Button variant="outline" size="sm" onClick={() => preset(30)}>
              Last 30 days
            </Button>
            <Button variant="outline" size="sm" onClick={() => preset(90)}>
              Last 90 days
            </Button>
          </div>
        </CardContent>
      </Card>

      {isError ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error instanceof Error ? error.message : "Unable to load the report."}
        </div>
      ) : isLoading || !report ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <FinanceStatCard
              title="Total posts"
              value={String(totals?.total ?? 0)}
              caption={`${formatShortDay(from)} → ${formatShortDay(to)}`}
              icon={Shapes}
              tone="text-blue-100"
              gradient="from-blue-500 via-blue-600 to-blue-700"
            />
            <FinanceStatCard
              title="Published"
              value={String(totals?.published ?? 0)}
              caption="Marked as published"
              icon={Send}
              tone="text-emerald-100"
              gradient="from-emerald-500 via-emerald-600 to-emerald-700"
            />
            <FinanceStatCard
              title="Ready for publish"
              value={String(totals?.ready ?? 0)}
              caption="Any 2 of 3 assets ready"
              icon={CircleCheck}
              tone="text-teal-100"
              gradient="from-teal-500 via-teal-600 to-teal-700"
            />
            <FinanceStatCard
              title="In progress"
              value={String(totals?.inProgress ?? 0)}
              caption="1–2 assets ready"
              icon={Clock}
              tone="text-violet-100"
              gradient="from-violet-500 via-violet-600 to-violet-700"
            />
            <FinanceStatCard
              title="Draft"
              value={String(totals?.draft ?? 0)}
              caption="Nothing ready yet"
              icon={BarChart3}
              tone="text-slate-100"
              gradient="from-slate-500 via-slate-600 to-slate-700"
            />
            <FinanceStatCard
              title="Publish rate"
              value={`${totals?.publishRate ?? 0}%`}
              caption="Published / total"
              icon={Percent}
              tone="text-amber-100"
              gradient="from-amber-500 via-amber-600 to-amber-700"
            />
          </div>

          {/* Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Posts over time</CardTitle>
            </CardHeader>
            <CardContent className="h-72 pr-4">
              {rows.length === 0 ? (
                <p className="py-16 text-center text-sm text-muted-foreground">
                  No posts in this range.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid stroke="currentColor" strokeOpacity={0.15} vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "currentColor", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "currentColor", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="Published" stackId="a" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Ready for publish" stackId="a" fill="var(--chart-1)" />
                    <Bar dataKey="In progress" stackId="a" fill="var(--chart-4)" />
                    <Bar dataKey="Draft" stackId="a" fill="var(--chart-5)" radius={[0, 0, 4, 4]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Table */}
          <Card className="overflow-hidden p-0">
            <CardHeader className="px-4 pt-4">
              <CardTitle className="text-sm font-semibold">Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {rows.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">No data for this range.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-primary text-left text-xs text-white">
                        <th className="p-3 font-medium">{GROUP_OPTIONS.find((g) => g.value === report.groupBy)?.label.replace("By ", "") || "Group"}</th>
                        <th className="p-3 text-right font-medium">Total</th>
                        <th className="p-3 text-right font-medium">Published</th>
                        <th className="p-3 text-right font-medium">Ready</th>
                        <th className="p-3 text-right font-medium">In progress</th>
                        <th className="p-3 text-right font-medium">Draft</th>
                        <th className="p-3 text-right font-medium">Published %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r._id} className="border-b last:border-0 hover:bg-muted/40">
                          <td className="p-3 font-medium">{r.label}</td>
                          <td className="p-3 text-right tabular-nums">{r.total}</td>
                          <td className="p-3 text-right tabular-nums text-success">{r.published}</td>
                          <td className="p-3 text-right tabular-nums">{r.ready}</td>
                          <td className="p-3 text-right tabular-nums">{r.inProgress}</td>
                          <td className="p-3 text-right tabular-nums">{r.draft}</td>
                          <td className="p-3 text-right tabular-nums">
                            {r.total ? Math.round((r.published / r.total) * 100) : 0}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t bg-muted/60 font-semibold">
                        <td className="p-3">Total</td>
                        <td className="p-3 text-right tabular-nums">{totals?.total ?? 0}</td>
                        <td className="p-3 text-right tabular-nums">{totals?.published ?? 0}</td>
                        <td className="p-3 text-right tabular-nums">{totals?.ready ?? 0}</td>
                        <td className="p-3 text-right tabular-nums">{totals?.inProgress ?? 0}</td>
                        <td className="p-3 text-right tabular-nums">{totals?.draft ?? 0}</td>
                        <td className="p-3 text-right tabular-nums">{totals?.publishRate ?? 0}%</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
