"use client";

import { CheckCircle2, Clock, HandCoins, Wallet } from "lucide-react";

import type { IMyCommissionStats } from "@/types/project.types";
import { formatCurrency } from "@/features/project/utils/project.utils";
import { FinanceStatCard } from "./FinanceStatCard";

/** The four commission totals, shared by the dashboard widget and the commissions page. */
export function CommissionSummary({
    stats,
    loading,
}: {
    stats?: IMyCommissionStats;
    loading?: boolean;
}) {
    return (
        <div className="grid grid-cols-2 gap-2 sm:gap-4 xl:grid-cols-4">
            <FinanceStatCard
                title="Total Commission"
                value={formatCurrency(stats?.totalCommission ?? 0)}
                caption={`From ${stats?.totalProjects ?? 0} project(s)`}
                icon={HandCoins}
                tone="text-violet-100"
                gradient="from-violet-600 via-purple-600 to-fuchsia-600"
                loading={loading}
            />
            <FinanceStatCard
                title="Earned"
                value={formatCurrency(stats?.totalEarned ?? 0)}
                caption="From payments received"
                icon={Wallet}
                tone="text-blue-100"
                gradient="from-blue-600 via-indigo-600 to-violet-600"
                loading={loading}
            />
            <FinanceStatCard
                title="Paid"
                value={formatCurrency(stats?.totalPaid ?? 0)}
                caption="Money you have received"
                icon={CheckCircle2}
                tone="text-emerald-100"
                gradient="from-emerald-600 via-teal-600 to-cyan-600"
                loading={loading}
            />
            <FinanceStatCard
                title="Due"
                value={formatCurrency(stats?.totalDue ?? 0)}
                caption="Earned, not paid yet"
                icon={Clock}
                tone="text-amber-100"
                gradient="from-amber-500 via-orange-500 to-rose-500"
                loading={loading}
            />
        </div>
    );
}
