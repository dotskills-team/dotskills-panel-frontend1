"use client";

import type { ReactNode } from "react";
import { Banknote } from "lucide-react";

import type { IFinancialPayment } from "@/features/financial-account/api/financial-account.api";
import { formatMoney } from "@/components/dashboard/my-finance/finance-format";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/utils/dateFormat";

interface PaymentDetailsDialogProps {
  payment: IFinancialPayment | null;
  onClose: () => void;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="bg-muted/30 rounded-xl border p-3">
      <p className="text-muted-foreground text-[11px] font-medium tracking-wider uppercase">{label}</p>
      <div className="mt-1.5 text-sm font-medium break-words">{children}</div>
    </div>
  );
}

/** Read-only view of one project payment. */
export function PaymentDetailsDialog({ payment, onClose }: PaymentDetailsDialogProps) {
  return (
    <Dialog open={Boolean(payment)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        {payment && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Banknote className="text-success h-5 w-5" />
                Payment details
              </DialogTitle>
              <DialogDescription>{formatDate(payment.date)}</DialogDescription>
            </DialogHeader>

            <div className="bg-success-soft rounded-xl p-4">
              <p className="text-muted-foreground text-xs tracking-wider uppercase">Amount</p>
              <p className="text-success mt-1 text-3xl font-bold tracking-tight">
                {formatMoney(payment.amount)}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Project">{payment.project?.name ?? "—"}</Field>
              <Field label="Client">{payment.client?.name || "—"}</Field>
              <Field label="Received in">
                {payment.account?.accountName ?? "No account"}
                {payment.account?.accountType && (
                  <p className="text-muted-foreground text-xs font-normal">
                    {payment.account.accountType.replace(/_/g, " ")}
                  </p>
                )}
              </Field>
              <Field label="Status">{payment.status}</Field>
              <Field label="Payment for">
                {payment.category === "MAINTENANCE" ? "Maintenance" : "Project"}
              </Field>
              <Field label="Advance payment">
                {payment.isAdvance || payment.status === "ADVANCED" ? "Yes" : "No"}
              </Field>
            </div>

            <Field label="Note">{payment.note || "—"}</Field>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
