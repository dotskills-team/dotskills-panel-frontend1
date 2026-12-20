"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCreateSpecialDay,
  useDeleteSpecialDay,
  useSpecialDays,
  useUpdateSpecialDay,
} from "@/features/social-post/hooks/use-social-post";
import {
  specialDayFormSchema,
  type SpecialDayFormValues,
} from "@/features/social-post/schemas/social-post.schema";
import { formatShortDay } from "@/features/social-post/utils/social-post.utils";
import type { ISpecialDay } from "@/types/social-post.types";

/**
 * Manage special days (বিজয় দিবস, ঈদ, ...) shown on the calendar.
 * One form for add + edit, list with delete confirmation.
 */
export function SpecialDaysDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data, isLoading } = useSpecialDays();
  const create = useCreateSpecialDay();
  const update = useUpdateSpecialDay();
  const remove = useDeleteSpecialDay();

  const [editing, setEditing] = useState<ISpecialDay | null>(null);
  const [deleting, setDeleting] = useState<ISpecialDay | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SpecialDayFormValues>({
    resolver: zodResolver(specialDayFormSchema),
    defaultValues: { date: "", name: "" },
  });

  // Reset the add/edit form whenever the dialog closes (event handler, not an effect).
  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setEditing(null);
      reset({ date: "", name: "" });
    }
    onOpenChange(next);
  };

  const startEdit = (day: ISpecialDay) => {
    setEditing(day);
    reset({ date: day.date, name: day.name });
  };

  const onSubmit = (values: SpecialDayFormValues) => {
    setSubmitting(true);
    const done = () => {
      setSubmitting(false);
      toast.success(editing ? "Special day updated" : "Special day added");
      setEditing(null);
      reset({ date: "", name: "" });
    };
    const fail = (err: unknown) => {
      setSubmitting(false);
      toast.error(err instanceof Error ? err.message : "Could not save the special day");
    };

    if (editing) {
      update.mutate({ id: editing._id, payload: values }, { onSuccess: done, onError: fail });
    } else {
      create.mutate(values, { onSuccess: done, onError: fail });
    }
  };

  const days = [...(data?.data ?? [])].sort((a, b) => (a.date < b.date ? -1 : 1));

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Special days</DialogTitle>
            <DialogDescription>
              These are labelled on the calendar so the team can plan posts ahead (বিজয় দিবস, ঈদ, …).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="sd-date">Date *</Label>
                <Input id="sd-date" type="date" {...register("date")} />
                {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sd-name">Name *</Label>
                <Input
                  id="sd-name"
                  placeholder="e.g. বিজয় দিবস"
                  {...register("name")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.preventDefault();
                  }}
                />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting && <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden="true" />}
                {editing ? "Save changes" : "Add special day"}
              </Button>
              {editing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditing(null);
                    reset({ date: "", name: "" });
                  }}
                >
                  Cancel edit
                </Button>
              )}
            </div>
          </form>

          <div className="border-t pt-3">
            <p className="mb-2 text-xs font-medium text-muted-foreground">Existing special days</p>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            ) : days.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">No special days yet.</p>
            ) : (
              <ul className="divide-y">
                {days.map((day) => (
                  <li key={day._id} className="flex items-center justify-between gap-2 py-2 text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <Star className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
                      <span className="truncate font-medium">{day.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{formatShortDay(day.date)}</span>
                    </span>
                    <span className="flex shrink-0 gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        aria-label={`Edit ${day.name}`}
                        onClick={() => startEdit(day)}
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7 text-destructive hover:text-destructive"
                        aria-label={`Delete ${day.name}`}
                        onClick={() => setDeleting(day)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleting)} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this special day?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting ? `${deleting.name} (${formatShortDay(deleting.date)})` : ""} will be removed from the
              calendar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() =>
                deleting &&
                remove.mutate(deleting._id, {
                  onSuccess: () => {
                    toast.success("Special day deleted");
                    setDeleting(null);
                  },
                  onError: (err) =>
                    toast.error(err instanceof Error ? err.message : "Could not delete the special day"),
                })
              }
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
