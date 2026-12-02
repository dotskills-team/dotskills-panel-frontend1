"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PROJECT_STATUS_CONFIG } from "@/features/project/constants/project.constants";
import { useMyCommissions } from "@/features/project/hooks/useMyCommissions";
import { formatCurrency, formatDate } from "@/features/project/utils/project.utils";

import { CommissionSummary } from "./CommissionSummary";

const HEADINGS = ["Project", "Status", "Start Date", "Rate", "Commission", "Earned", "Paid", "Due"];

export function MyCommissionsPageClient() {
    const { data, isPending, isError, refetch } = useMyCommissions();
    const rows = data?.data ?? [];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Commissions</h1>
                <p className="mt-1 text-muted-foreground">
                    Your commission from each project. The earned amount grows as the client pays, and
                    paid shows what you have received.
                </p>
            </div>

            {isError ? (
                <div className="flex flex-col items-center gap-3 rounded-2xl border p-10 text-center">
                    <p className="font-medium">We couldn&apos;t load your commissions.</p>
                    <Button variant="outline" onClick={() => refetch()}>
                        Try again
                    </Button>
                </div>
            ) : (
                <>
                    <CommissionSummary stats={data?.stats} loading={isPending} />

                    <Card>
                        <CardContent className="p-0">
                            {isPending ? (
                                <Skeleton className="h-48 w-full rounded-xl" />
                            ) : rows.length === 0 ? (
                                <p className="p-10 text-center text-sm text-muted-foreground">
                                    No commission has been added for you yet.
                                </p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-190 text-sm">
                                        <thead>
                                            <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                                                {HEADINGS.map((heading) => (
                                                    <th key={heading} className="px-4 py-3 font-medium">
                                                        {heading}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {rows.map((row) => (
                                                <tr key={row._id} className="border-b last:border-0">
                                                    <td className="px-4 py-3">
                                                        <p className="font-medium">{row.name}</p>
                                                        <p className="text-xs text-muted-foreground">{row.clientName}</p>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <Badge variant="outline">
                                                            {PROJECT_STATUS_CONFIG[row.status]?.label ?? row.status}
                                                        </Badge>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3">
                                                        {formatDate(row.startDate)}
                                                    </td>
                                                    <td className="px-4 py-3">{row.commissionPercentage}%</td>
                                                    <td className="px-4 py-3 font-medium">
                                                        {formatCurrency(row.commissionAmount)}
                                                    </td>
                                                    <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400">
                                                        {formatCurrency(row.earnedAmount)}
                                                    </td>
                                                    <td className="px-4 py-3">{formatCurrency(row.paidAmount)}</td>
                                                    <td className="px-4 py-3 text-amber-600 dark:text-amber-400">
                                                        {formatCurrency(row.dueAmount)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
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

export default MyCommissionsPageClient;
