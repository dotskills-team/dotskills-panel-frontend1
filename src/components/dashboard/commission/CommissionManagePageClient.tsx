"use client";

import { useState } from "react";
import { CheckCircle2, Clock, HandCoins, History, Wallet } from "lucide-react";

import { FinanceStatCard } from "@/components/dashboard/my-finance/FinanceStatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useCommissions } from "@/features/commission/hooks/useCommissions";
import { PROJECT_STATUS_CONFIG } from "@/features/project/constants/project.constants";
import { getUserFullName } from "@/features/users/utils/user.utils";
import { useCurrentUser } from "@/stores/auth.selectors";
import type { ICommissionRow } from "@/types/commission.types";
import type { CommissionPayState } from "@/types/project.types";

import { CommissionHistoryDialog } from "./CommissionHistoryDialog";
import { money } from "./commission-format";
import { PayCommissionDialog } from "./PayCommissionDialog";

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"];
const ALL = "all";
// "Payable now" is not a stored state: it means earned money is waiting to be paid
const PAYABLE = "PAYABLE";

const STATE_CONFIG: Record<CommissionPayState, { label: string; className: string }> = {
    UNPAID: { label: "Unpaid", className: "border-red-200 text-red-600 dark:border-red-900 dark:text-red-400" },
    PARTIAL: { label: "Partially paid", className: "border-amber-200 text-amber-600 dark:border-amber-900 dark:text-amber-400" },
    PAID: { label: "Paid", className: "border-emerald-200 text-emerald-600 dark:border-emerald-900 dark:text-emerald-400" },
};

const HEADINGS = ["Staff", "Project", "Rate", "Commission", "Earned", "Paid", "Payable Now", "Status", "Actions"];

const staffName = (row: ICommissionRow) =>
    row.staff ? getUserFullName(row.staff as never) : "Deleted user";

export function CommissionManagePageClient() {
    const currentUser = useCurrentUser();
    const isAdmin = ADMIN_ROLES.includes(currentUser?.role ?? "");

    const { data, isPending, isError, refetch } = useCommissions(isAdmin);
    const rows = data?.data ?? [];

    const [search, setSearch] = useState("");
    const [staffId, setStaffId] = useState(ALL);
    const [state, setState] = useState(ALL);
    // Ids, not row copies, so an open dialog always shows the latest figures
    const [payId, setPayId] = useState("");
    const [historyId, setHistoryId] = useState("");

    if (currentUser && !isAdmin) {
        return (
            <p className="rounded-2xl border p-10 text-center text-sm text-muted-foreground">
                Only admins can manage commissions.
            </p>
        );
    }

    const staffOptions = [
        ...new Map(rows.flatMap((row) => (row.staff ? [[row.staff._id, staffName(row)] as const] : []))),
    ].sort((a, b) => a[1].localeCompare(b[1]));

    const term = search.trim().toLowerCase();
    const filtered = rows.filter((row) => {
        if (staffId !== ALL && row.staff?._id !== staffId) return false;
        if (state === PAYABLE && !(row.dueAmount > 0)) return false;
        if (state !== ALL && state !== PAYABLE && row.payState !== state) return false;
        return !term || `${row.projectName} ${row.clientName} ${staffName(row)}`.toLowerCase().includes(term);
    });

    // The cards follow the filters, so picking a staff member shows that person's totals
    const sum = (key: "commissionAmount" | "earnedAmount" | "paidAmount" | "dueAmount") =>
        filtered.reduce((total, row) => total + row[key], 0);

    const payRow = rows.find((row) => row.projectId === payId);
    const historyRow = rows.find((row) => row.projectId === historyId);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Commissions</h1>
                <p className="mt-1 text-muted-foreground">
                    Staff commissions from all projects. To add one, select the staff member in the project form.
                </p>
            </div>

            {isError ? (
                <div className="flex flex-col items-center gap-3 rounded-2xl border p-10 text-center">
                    <p className="font-medium">We couldn&apos;t load the commissions.</p>
                    <Button variant="outline" onClick={() => refetch()}>
                        Try again
                    </Button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-2 gap-2 sm:gap-4 xl:grid-cols-4">
                        <FinanceStatCard
                            title="Total Commission"
                            value={money(sum("commissionAmount"))}
                            caption={`${filtered.length} project(s)`}
                            icon={HandCoins}
                            tone="text-violet-100"
                            gradient="from-violet-600 via-purple-600 to-fuchsia-600"
                            loading={isPending}
                        />
                        <FinanceStatCard
                            title="Earned"
                            value={money(sum("earnedAmount"))}
                            caption="From client payments received"
                            icon={Wallet}
                            tone="text-blue-100"
                            gradient="from-blue-600 via-indigo-600 to-violet-600"
                            loading={isPending}
                        />
                        <FinanceStatCard
                            title="Paid"
                            value={money(sum("paidAmount"))}
                            caption="Paid to staff"
                            icon={CheckCircle2}
                            tone="text-emerald-100"
                            gradient="from-emerald-600 via-teal-600 to-cyan-600"
                            loading={isPending}
                        />
                        <FinanceStatCard
                            title="Payable Now"
                            value={money(sum("dueAmount"))}
                            caption="Earned, not paid yet"
                            icon={Clock}
                            tone="text-amber-100"
                            gradient="from-amber-500 via-orange-500 to-rose-500"
                            loading={isPending}
                        />
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search project, client or staff..."
                            className="sm:max-w-xs"
                        />
                        <Select value={staffId} onValueChange={setStaffId}>
                            <SelectTrigger className="w-full sm:w-52">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>All staff</SelectItem>
                                {staffOptions.map(([id, label]) => (
                                    <SelectItem key={id} value={id}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={state} onValueChange={setState}>
                            <SelectTrigger className="w-full sm:w-44">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>All statuses</SelectItem>
                                <SelectItem value={PAYABLE}>Payable now</SelectItem>
                                {Object.entries(STATE_CONFIG).map(([value, config]) => (
                                    <SelectItem key={value} value={value}>
                                        {config.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <Card>
                        <CardContent className="p-0">
                            {isPending ? (
                                <Skeleton className="h-56 w-full rounded-xl" />
                            ) : filtered.length === 0 ? (
                                <p className="p-10 text-center text-sm text-muted-foreground">
                                    {rows.length === 0 ? "No commission has been added yet." : "No commission matches these filters."}
                                </p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-260 text-sm">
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
                                            {filtered.map((row) => (
                                                <tr key={row.projectId} className="border-b last:border-0">
                                                    <td className="px-4 py-3 font-medium">{staffName(row)}</td>
                                                    <td className="px-4 py-3">
                                                        <p className="font-medium">{row.projectName}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {row.clientName} ·{" "}
                                                            {row.isDeleted
                                                                ? "In trash"
                                                                : PROJECT_STATUS_CONFIG[row.status]?.label ?? row.status}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        {row.commissionPercentage}%
                                                        <p className="whitespace-nowrap text-xs text-muted-foreground">
                                                            of {money(row.projectValue)}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-3 font-medium">{money(row.commissionAmount)}</td>
                                                    <td className="px-4 py-3">{money(row.earnedAmount)}</td>
                                                    <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400">
                                                        {money(row.paidAmount)}
                                                    </td>
                                                    <td className="px-4 py-3 font-semibold text-amber-600 dark:text-amber-400">
                                                        {money(row.dueAmount)}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <Badge
                                                            variant="outline"
                                                            className={STATE_CONFIG[row.payState].className}
                                                        >
                                                            {STATE_CONFIG[row.payState].label}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-2">
                                                            <Button
                                                                size="sm"
                                                                disabled={
                                                                    row.isDeleted || !row.staff || !(row.remainingAmount > 0)
                                                                }
                                                                onClick={() => setPayId(row.projectId)}
                                                            >
                                                                Pay
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="gap-1"
                                                                onClick={() => setHistoryId(row.projectId)}
                                                            >
                                                                <History className="h-3.5 w-3.5" />
                                                                History
                                                            </Button>
                                                        </div>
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

            {payRow && <PayCommissionDialog row={payRow} onClose={() => setPayId("")} />}
            {historyRow && <CommissionHistoryDialog row={historyRow} onClose={() => setHistoryId("")} />}
        </div>
    );
}

export default CommissionManagePageClient;
