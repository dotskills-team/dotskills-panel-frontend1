"use client";

import { useId } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { ArrowDownRight, ArrowUpRight, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardWithChartProps {
  title: string;
  value: number | string;
  trend?: number;
  trendLabel?: string;
  icon: LucideIcon;
  iconBgColor: string;
  iconColor: string;
  chartColor: string;
  chartData: Array<{ value: number }>;
  isLoading?: boolean;
  prefix?: string;
  suffix?: string;
}

export function StatCardWithChart({
  title,
  value,
  trend,
  trendLabel = "vs last 30 days",
  icon: Icon,
  iconBgColor,
  iconColor,
  chartColor,
  chartData,
  isLoading = false,
  prefix = "",
  suffix = "",
}: StatCardWithChartProps) {
  const gradientId = useId();
  const isTrendPositive = trend !== undefined && trend >= 0;

  return (
    <Card className="hover-lift relative overflow-hidden">
      {/* Soft brand wash behind the content */}
      <div
        aria-hidden="true"
        className="gradient-brand-soft pointer-events-none absolute inset-0"
      />

      <CardHeader className="relative flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="space-y-1.5">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          {isLoading ? (
            <div className="shimmer h-8 w-24 rounded bg-muted" />
          ) : (
            <div className="num text-2xl font-bold tracking-tight">
              {prefix}
              {typeof value === "number" ? value.toLocaleString() : value}
              {suffix}
            </div>
          )}
        </div>
        <div className={cn("rounded-xl p-2.5 shadow-card", iconBgColor)}>
          <Icon className={cn("h-5 w-5", iconColor)} />
        </div>
      </CardHeader>

      <CardContent className="relative space-y-2">
        {trend !== undefined && (
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "num inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold",
                isTrendPositive
                  ? "bg-success-soft text-success"
                  : "bg-destructive-soft text-destructive",
              )}
            >
              {isTrendPositive ? (
                <ArrowUpRight className="size-3" />
              ) : (
                <ArrowDownRight className="size-3" />
              )}
              {Math.abs(trend)}%
            </span>
            <span className="text-xs text-muted-foreground">{trendLabel}</span>
          </div>
        )}
        {chartData && chartData.length > 0 && !isLoading && (
          <div className="mt-3 h-14 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartColor} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={chartColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={chartColor}
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  dot={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
