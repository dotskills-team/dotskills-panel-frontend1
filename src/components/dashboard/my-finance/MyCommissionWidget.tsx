"use client";

import Link from "next/link";
import { HandCoins } from "lucide-react";

import { useMyCommissions } from "@/features/project/hooks/useMyCommissions";

import { CommissionSummary } from "./CommissionSummary";

/** Commission totals on the main dashboard. Shown only to people who have a commission. */
export function MyCommissionWidget() {
    const { data } = useMyCommissions();

    // The dashboard must still work when commission data is unavailable.
    if (!data?.data.length) return null;

    return (
        <section className="space-y-3">
            <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
                    <HandCoins className="size-5 text-violet-600" /> My Commission
                </h2>
                <Link href="/dashboard/my-commissions" className="text-sm text-indigo-600 hover:underline">
                    View details
                </Link>
            </div>

            <CommissionSummary stats={data.stats} />
        </section>
    );
}
