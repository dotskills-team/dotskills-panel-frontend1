"use client";
import { FinanceStatCard } from "@/components/dashboard/my-finance/FinanceStatCard";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Banknote, Eye, Receipt, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";

import {
    useFinancialAccounts,
    useFinancialPayments,
} from "@/features/financial-account/hooks/use-financial-account";
import type {
    FinancialPaymentStatus,
    IFinancialPayment,
} from "@/features/financial-account/api/financial-account.api";
import { useDeletePayment } from "@/features/project/hooks/useDeletePayment";
import { useCan } from "@/hooks/auth/useCan";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { PaymentDetailsDialog } from "./PaymentDetailsDialog";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/utils/dateFormat";

const ALL = "ALL";

const money = (value?: number) =>
    new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", currencyDisplay: "narrowSymbol" }).format(value ?? 0);

const STATUS_OPTIONS: { value: FinancialPaymentStatus; label: string }[] = [
    { value: "COMPLETE", label: "Complete" },
    { value: "PARTIAL", label: "Partial" },
    { value: "ADVANCED", label: "Advanced" },
    { value: "DUE", label: "Due" },
    { value: "ALL", label: "All status" },
];

const statusClass: Record<string, string> = {
    COMPLETE: "bg-success-soft text-success",
    PARTIAL: "bg-warning-soft text-warning",
    ADVANCED: "bg-info-soft text-info",
    DUE: "bg-destructive-soft text-destructive",
};

/** YYYY-MM-DD in Bangladesh time, the business timezone. */
const dhakaDay = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

/** First and last day of the current month, or of one `offset` months away. */
const monthRange = (offset = 0): [string, string] => {
    const [year, month] = dhakaDay().split("-").map(Number);
    const day = (d: Date) => d.toISOString().slice(0, 10);
    return [
        day(new Date(Date.UTC(year, month - 1 + offset, 1))),
        day(new Date(Date.UTC(year, month + offset, 0))),
    ];
};

const DATE_PRESETS: { label: string; range: () => [string, string] }[] = [
    { label: "Today", range: () => [dhakaDay(), dhakaDay()] },
    { label: "This month", range: () => monthRange() },
    { label: "Last month", range: () => monthRange(-1) },
];

export function PaymentsPageClient() {
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [accountId, setAccountId] = useState<string>(ALL);
    const [status, setStatus] = useState<FinancialPaymentStatus>("COMPLETE");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [viewing, setViewing] = useState<IFinancialPayment | null>(null);
    const [deleting, setDeleting] = useState<IFinancialPayment | null>(null);

    // The API requires both, same as editing payments in the project form
    const canUpdateProject = useCan("project:update");
    const canViewValue = useCan("project:value:view");
    const canDelete = canUpdateProject && canViewValue;
    const deletePayment = useDeletePayment();

    const accountsQuery = useFinancialAccounts({ limit: 100, scope: "all" });
    const accounts = accountsQuery.data?.data ?? [];

    const { data, isLoading, isError, error } = useFinancialPayments({
        financialAccountId: accountId === ALL ? undefined : accountId,
        status,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        excludeDeletedProjects: true,
        includeWithoutAccount: true,
        page,
        limit,
    });

    const rows = data?.data.payments ?? [];
    const summary = data?.data.summary;
    const byAccount = data?.data.byAccount ?? [];
    const meta = data?.meta;

    const resetPage = () => setPage(1);
    const hasFilter =
        accountId !== ALL || status !== "COMPLETE" || startDate || endDate ;

    const clearFilters = () => {
        setAccountId(ALL);
        setStatus("COMPLETE");
        setStartDate("");
        setEndDate("");
        setPage(1);
    };

    const applyPreset = (range: [string, string]) => {
        setStartDate(range[0]);
        setEndDate(range[1]);
        setPage(1);
    };

    const confirmDelete = async () => {
        if (!deleting) return;
        try {
            await deletePayment.mutateAsync({
                projectId: deleting.project._id,
                paymentId: deleting.paymentId,
            });
            toast.success("Payment deleted successfully.");
            setDeleting(null);
            // The last row of a page is gone, so that page no longer exists
            if (rows.length === 1 && page > 1) setPage(page - 1);
        } catch (err) {
            toast.error(getErrorMessage(err, "Failed to delete payment."));
        }
    };

    // Only COMPLETE payments were added to an account balance
    const deleteDescription = deleting
        ? `${money(deleting.amount)} from "${deleting.project.name}" will be deleted permanently.${
              deleting.status === "COMPLETE" && deleting.account?._id
                  ? ` The amount will be deducted from "${deleting.account.accountName}".`
                  : ""
          }`
        : "";

    return (
        <div className="flex flex-col gap-6">
            <PaymentDetailsDialog payment={viewing} onClose={() => setViewing(null)} />
            <ConfirmDialog
                open={Boolean(deleting)}
                onOpenChange={(open) => !open && setDeleting(null)}
                title="Delete this payment?"
                description={deleteDescription}
                confirmText="Delete"
                variant="destructive"
                isLoading={deletePayment.isPending}
                onConfirm={confirmDelete}
            />
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
                <p className="text-sm text-muted-foreground">
                    All project payments. Filter by account, status or date to see where the money came in.
                </p>
            </div>

            {/* Filters */}
            <Card className="bg-muted p-0">
                <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:flex-wrap lg:items-end">
                    <div className="flex flex-col gap-1 lg:w-56">
                        <label className="text-xs text-muted-foreground">Account</label>
                        <Select
                            value={accountId}
                            onValueChange={(v) => {
                                setAccountId(v);
                                resetPage();
                            }}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="All accounts" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>All accounts</SelectItem>
                                {accounts.map((acc) => (
                                    <SelectItem key={acc._id} value={acc._id}>
                                        {acc.accountName}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex flex-col gap-1 lg:w-44">
                        <label className="text-xs text-muted-foreground">Status</label>
                        <Select
                            value={status}
                            onValueChange={(v) => {
                                setStatus(v as FinancialPaymentStatus);
                                resetPage();
                            }}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {STATUS_OPTIONS.map((o) => (
                                    <SelectItem key={o.value} value={o.value}>
                                        {o.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-xs text-muted-foreground">From</label>
                        <Input
                            type="date"
                            value={startDate}
                            onChange={(e) => {
                                setStartDate(e.target.value);
                                resetPage();
                            }}
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-xs text-muted-foreground">To</label>
                        <Input
                            type="date"
                            value={endDate}
                            onChange={(e) => {
                                setEndDate(e.target.value);
                                resetPage();
                            }}
                        />
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {DATE_PRESETS.map((preset) => {
                            const [from, to] = preset.range();
                            const active = startDate === from && endDate === to;
                            return (
                                <Button
                                    key={preset.label}
                                    variant={active ? "default" : "outline"}
                                    onClick={() => applyPreset([from, to])}
                                    className="cursor-pointer"
                                >
                                    {preset.label}
                                </Button>
                            );
                        })}
                    </div>

                    {hasFilter && (
                        <Button variant="outline" onClick={clearFilters} className="cursor-pointer">
                            Clear
                        </Button>
                    )}
                </CardContent>
            </Card>

            {/* Summary */}
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
                <FinanceStatCard title="Total Amount" value={money(summary?.totalAmount)} caption="Matching the filters" icon={Banknote} tone="text-blue-100" gradient="from-primary via-primary/90 to-primary/70" />
                <FinanceStatCard title="Total Payments" value={String(summary?.totalPayments ?? 0)} caption="Payment records" icon={Receipt} tone="text-emerald-100" gradient="from-emerald-500 via-teal-600 to-cyan-700" />

                {byAccount.map((acc, i) => {
                    const palette = [
                        ["text-amber-100", "from-gold-deep via-gold-deep to-gold-deep/80"],
                        ["text-rose-100", "from-rose-500 via-pink-600 to-fuchsia-600"],
                        ["text-violet-100", "from-primary via-primary/85 to-fuchsia-700"],
                        ["text-blue-100", "from-primary via-primary/90 to-primary/70"],
                    ][i % 4];
                    const accId = acc._id;
                    if (!accId) {
                        return (
                            <FinanceStatCard
                                key="no-account"
                                title="No account"
                                value={money(acc.totalReceived)}
                                caption={`${acc.paymentCount} payments without an account`}
                                icon={Wallet}
                                tone={palette[0]}
                                gradient={palette[1]}
                            />
                        );
                    }
                    return (
                        <div
                            key={accId}
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                                setAccountId(accId);
                                resetPage();
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    setAccountId(accId);
                                    resetPage();
                                }
                            }}
                            className="min-w-0 cursor-pointer"
                        >
                            <FinanceStatCard
                                title={acc.accountName ?? "Unknown account"}
                                value={money(acc.totalReceived)}
                                caption={`${acc.paymentCount} payments · Balance: ${money(acc.currentBalance ?? 0)}`}
                                icon={Wallet}
                                tone={palette[0]}
                                gradient={palette[1]}
                            />
                        </div>
                    );
                })}
            </div>

            {/* Table */}
            <Card className="bg-muted p-0">
                <CardContent className="flex flex-col gap-4 p-0">
                    {isError ? (
                        <div className="m-4 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                            {error instanceof Error ? error.message : "Unable to load payments."}
                        </div>
                    ) : isLoading ? (
                        <div className="flex flex-col gap-3 p-4">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <Skeleton key={index} className="h-14 w-full" />
                            ))}
                        </div>
                    ) : rows.length === 0 ? (
                        <div className="m-4 flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-10 text-center">
                            <Wallet className="text-muted-foreground" />
                            <p className="font-medium">No payments found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-190 text-sm">
                                <thead>
                                    <tr className="bg-muted/50 border-b text-left text-xs">
                                        <th className="p-3 font-medium">Date</th>
                                        <th className="p-3 font-medium">Project</th>
                                        <th className="p-3 font-medium">Client</th>
                                        <th className="p-3 font-medium">Account</th>
                                        <th className="p-3 font-medium">Amount</th>
                                        <th className="p-3 font-medium">Status</th>
                                        <th className="p-3 font-medium">Note</th>
                                        <th className="p-3 text-right font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((p) => (
                                        <tr key={p.paymentId} className="border-b last:border-0 hover:bg-muted/30">
                                            <td className="p-3 text-muted-foreground">
                                                {/* {new Date(p.date).toLocaleDateString()} */}
                                                  {formatDate(p.date)}
                                            </td>
                                            <td className="p-3 font-medium">
                                                {p.project?.name ?? "—"}
                                                {p.project?.isDeleted && (
                                                    <span className="ml-2 text-xs text-destructive">(deleted)</span>
                                                )}
                                            </td>
                                            <td className="p-3">
                                                {p.client?.name || "—"}
                                            </td>
                                            <td className="p-3">
                                                <p className="font-medium">{p.account?.accountName ?? "—"}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {p.account?.accountType}
                                                </p>
                                            </td>
                                            <td className="p-3 font-semibold">{money(p.amount)}</td>
                                            <td className="p-3">
                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusClass[p.status] ?? ""}`}
                                                >
                                                    {p.status}
                                                </span>
                                            </td>
                                            <td className="p-3 text-muted-foreground">{p.note || "—"}</td>
                                            <td className="p-3">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        aria-label="View payment"
                                                        title="View"
                                                        onClick={() => setViewing(p)}
                                                        className="cursor-pointer"
                                                    >
                                                        <Eye />
                                                    </Button>
                                                    {canDelete && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon-sm"
                                                            aria-label="Delete payment"
                                                            title="Delete"
                                                            onClick={() => setDeleting(p)}
                                                            className="cursor-pointer text-destructive hover:text-destructive"
                                                        >
                                                            <Trash2 />
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="pt-3 pb-2 px-4 flex flex-col justify-between gap-3 border-t text-sm text-muted-foreground sm:flex-row sm:items-center">
                        <span>
                            Showing {rows.length ? (page - 1) * limit + 1 : 0} to{" "}
                            {Math.min(page * limit, meta?.total ?? rows.length)} of {meta?.total ?? rows.length} results
                        </span>
                        <div className="flex items-center gap-2">
                            <Select
                                value={String(limit)}
                                onValueChange={(value) => {
                                    setLimit(Number(value));
                                    setPage(1);
                                }}
                            >
                                <SelectTrigger className="w-24">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[10, 20, 30, 50].map((value) => (
                                        <SelectItem key={value} value={String(value)}>
                                            {value} / page
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button variant="outline" size="icon" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                                <ArrowLeft />
                            </Button>
                            <span>
                                {page} / {meta?.totalPage || 1}
                            </span>
                            <Button
                                variant="outline"
                                size="icon"
                                disabled={page >= (meta?.totalPage || 1)}
                                onClick={() => setPage(page + 1)}
                            >
                                <ArrowRight />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default PaymentsPageClient;