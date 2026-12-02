"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/features/project/utils/project.utils";
import { getUserFullName } from "@/features/users/utils/user.utils";
import type { UseFormRegisterReturn } from "react-hook-form";

// Radix Select does not allow an empty string as an item value
const NO_COMMISSION = "none";

interface StaffOption {
    _id: string;
    firstName?: string;
    lastName?: string;
}

interface CommissionFieldsProps {
    staff: StaffOption[];
    /** The saved staff member, kept selectable even if missing from the staff list */
    savedStaff?: StaffOption | null;
    staffId: string;
    onStaffChange: (staffId: string) => void;
    percentageField: UseFormRegisterReturn;
    percentage: number;
    budget: number;
    error?: string;
}

export function CommissionFields({
    staff,
    savedStaff,
    staffId,
    onStaffChange,
    percentageField,
    percentage,
    budget,
    error,
}: CommissionFieldsProps) {
    const options =
        savedStaff && !staff.some((member) => member._id === savedStaff._id)
            ? [savedStaff, ...staff]
            : staff;

    const amount = budget > 0 && percentage > 0 ? (budget * percentage) / 100 : 0;

    return (
        <section className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Staff Commission
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                    <Label>Commission Staff</Label>
                    <Select
                        value={staffId || NO_COMMISSION}
                        onValueChange={(value) => onStaffChange(value === NO_COMMISSION ? "" : value)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select staff" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={NO_COMMISSION}>No commission</SelectItem>
                            {options.map((member) => (
                                <SelectItem key={member._id} value={member._id}>
                                    {getUserFullName(member as never)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label>Commission (%)</Label>
                    <Input
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        placeholder="e.g. 10"
                        disabled={!staffId}
                        {...percentageField}
                    />
                    {error && <span className="text-xs text-destructive">{error}</span>}
                </div>

                <div className="flex flex-col justify-center gap-0.5 rounded-md border bg-background px-3 py-2">
                    <span className="text-xs text-muted-foreground">Commission Amount</span>
                    <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        {staffId ? formatCurrency(amount) : "—"}
                    </span>
                </div>
            </div>

            {staffId && !(budget > 0) && (
                <p className="text-xs text-amber-600 dark:text-amber-400">
                    Add a project value to calculate the commission amount.
                </p>
            )}
        </section>
    );
}
