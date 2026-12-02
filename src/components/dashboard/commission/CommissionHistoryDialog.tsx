"use client";

import { useState } from "react";
import { Loader2, Undo2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useCommissionMutations } from "@/features/commission/hooks/useCommissions";
import { formatDate } from "@/features/project/utils/project.utils";
import { getUserFullName } from "@/features/users/utils/user.utils";
import type { ICommissionPerson, ICommissionRow } from "@/types/commission.types";
import { getErrorMessage } from "@/utils/getErrorMessage";

import { money } from "./commission-format";

const name = (person?: ICommissionPerson | null) =>
    person ? getUserFullName(person as never) : "Unknown";

export function CommissionHistoryDialog({ row, onClose }: { row: ICommissionRow; onClose: () => void }) {
    const { reversePayment } = useCommissionMutations();
    // The payment waiting for a second click, so a reversal never happens by accident
    const [confirmId, setConfirmId] = useState("");

    const handleReverse = (paymentId: string) => {
        reversePayment.mutate(paymentId, {
            onSuccess: () => toast.success("Payment reversed. The money is back in the account."),
            onError: (error) => toast.error(getErrorMessage(error, "Failed to reverse payment.")),
            onSettled: () => setConfirmId(""),
        });
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Payment History</DialogTitle>
                    <DialogDescription>
                        {name(row.staff)} · {row.projectName} · Paid {money(row.paidAmount)}
                    </DialogDescription>
                </DialogHeader>

                {row.history.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">No payment made yet.</p>
                ) : (
                    <ul className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto">
                        {row.history.map((payment) => (
                            <li key={payment._id} className="rounded-md border p-3 text-sm">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={
                                                payment.isReversed
                                                    ? "font-semibold text-muted-foreground line-through"
                                                    : "font-semibold"
                                            }
                                        >
                                            {money(payment.amount)}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {formatDate(payment.paymentDate)}
                                        </span>
                                        {payment.isReversed && <Badge variant="outline">Reversed</Badge>}
                                    </div>

                                    {!payment.isReversed &&
                                        (confirmId === payment._id ? (
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    className="gap-1"
                                                    disabled={reversePayment.isPending}
                                                    onClick={() => handleReverse(payment._id)}
                                                >
                                                    {reversePayment.isPending && (
                                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                    )}
                                                    Confirm reverse
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    disabled={reversePayment.isPending}
                                                    onClick={() => setConfirmId("")}
                                                >
                                                    Keep
                                                </Button>
                                            </div>
                                        ) : (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="gap-1"
                                                disabled={reversePayment.isPending}
                                                onClick={() => setConfirmId(payment._id)}
                                            >
                                                <Undo2 className="h-3.5 w-3.5" />
                                                Reverse
                                            </Button>
                                        ))}
                                </div>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Paid to {name(payment.user)} from{" "}
                                    {payment.financialAccountId?.accountName ?? "a removed account"} · by{" "}
                                    {name(payment.recordedBy)}
                                    {payment.isReversed && ` · reversed by ${name(payment.reversedBy)}`}
                                </p>
                                {payment.note && <p className="mt-1 text-xs">{payment.note}</p>}
                            </li>
                        ))}
                    </ul>
                )}
            </DialogContent>
        </Dialog>
    );
}
