"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useCommissionMutations } from "@/features/commission/hooks/useCommissions";
import { useFinancialAccounts } from "@/features/financial-account/hooks/use-financial-account";
import { getUserFullName } from "@/features/users/utils/user.utils";
import type { ICommissionRow } from "@/types/commission.types";
import { getErrorMessage } from "@/utils/getErrorMessage";

import { money } from "./commission-format";

const today = () => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

/** Mounted only while open, so every payment starts from a fresh form. */
export function PayCommissionDialog({ row, onClose }: { row: ICommissionRow; onClose: () => void }) {
    const { payCommission } = useCommissionMutations();
    const { data: accountsData } = useFinancialAccounts({ status: "ACTIVE" as never, limit: 100 });
    const accounts = accountsData?.data ?? [];

    const [amount, setAmount] = useState(row.dueAmount > 0 ? String(row.dueAmount) : "");
    const [accountId, setAccountId] = useState("");
    const [paymentDate, setPaymentDate] = useState(today);
    const [note, setNote] = useState("");

    const value = Number(amount);
    const account = accounts.find((item) => item._id === accountId);

    let amountError = "";
    if (amount && !(value > 0)) amountError = "Enter an amount greater than 0.";
    else if (value > row.remainingAmount) amountError = `At most ${money(row.remainingAmount)} can be paid.`;
    else if (account && value > account.currentBalance) amountError = "The account balance is too low.";

    const isAdvance = !amountError && value > row.dueAmount;
    const canSubmit = value > 0 && !amountError && Boolean(accountId) && Boolean(paymentDate);

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!canSubmit || payCommission.isPending) return;

        payCommission.mutate(
            {
                projectId: row.projectId,
                payload: {
                    amount: value,
                    financialAccountId: accountId,
                    paymentDate,
                    note: note.trim() || undefined,
                },
            },
            {
                onSuccess: () => {
                    toast.success("Commission paid.");
                    onClose();
                },
                onError: (error) => toast.error(getErrorMessage(error, "Failed to pay commission.")),
            },
        );
    };

    return (
        <Dialog open onOpenChange={(open) => !open && !payCommission.isPending && onClose()}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Pay Commission</DialogTitle>
                    <DialogDescription>
                        {row.staff ? getUserFullName(row.staff as never) : "Staff"} · {row.projectName}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-2 gap-3 rounded-md border p-3 text-sm sm:grid-cols-4">
                    {[
                        ["Total", row.commissionAmount],
                        ["Paid", row.paidAmount],
                        ["Payable now", row.dueAmount],
                        ["Remaining", row.remainingAmount],
                    ].map(([label, figure]) => (
                        <div key={label}>
                            <p className="text-xs text-muted-foreground">{label}</p>
                            <p className="font-semibold">{money(Number(figure))}</p>
                        </div>
                    ))}
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="commission-amount">Amount</Label>
                        <Input
                            id="commission-amount"
                            type="number"
                            min={0}
                            step="any"
                            value={amount}
                            onChange={(event) => setAmount(event.target.value)}
                        />
                        {amountError && <span className="text-xs text-destructive">{amountError}</span>}
                        {isAdvance && (
                            <span className="text-xs text-amber-600 dark:text-amber-400">
                                This is more than the earned amount, so part of it is an advance: the client has
                                not paid for it yet.
                            </span>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label>Pay from account</Label>
                        <Select value={accountId} onValueChange={setAccountId}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select account" />
                            </SelectTrigger>
                            <SelectContent>
                                {accounts.map((item) => (
                                    <SelectItem key={item._id} value={item._id}>
                                        {item.accountName} ({money(item.currentBalance)})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="commission-date">Payment date</Label>
                        <Input
                            id="commission-date"
                            type="date"
                            value={paymentDate}
                            onChange={(event) => setPaymentDate(event.target.value)}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="commission-note">Note (optional)</Label>
                        <Input
                            id="commission-note"
                            maxLength={500}
                            value={note}
                            onChange={(event) => setNote(event.target.value)}
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={payCommission.isPending}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={!canSubmit || payCommission.isPending} className="gap-2">
                            {payCommission.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                            Pay {value > 0 && !amountError ? money(value) : ""}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
