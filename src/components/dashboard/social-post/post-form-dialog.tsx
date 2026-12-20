"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Textarea } from "@/components/ui/textarea";
import { useCreatePost, useUpdatePost } from "@/features/social-post/hooks/use-social-post";
import {
  createPostFormSchema,
  type PostFormValues,
} from "@/features/social-post/schemas/social-post.schema";
import { formatDayTitle } from "@/features/social-post/utils/social-post.utils";
import type { ISocialPost } from "@/types/social-post.types";

const emptyValues = (date: string): PostFormValues => ({
  date,
  title: "",
  imageLink: "",
  videoLink: "",
  contentLink: "",
  note: "",
});

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-destructive">{message}</p> : null;
}

/** Create or edit a post plan. `state.post` present = edit mode. */
export function PostFormDialog({
  state,
  onClose,
}: {
  state: { post: ISocialPost | null; date: string } | null;
  onClose: () => void;
}) {
  const open = Boolean(state);
  const isEdit = Boolean(state?.post);
  const [submitting, setSubmitting] = useState(false);

  const create = useCreatePost();
  const update = useUpdatePost();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PostFormValues>({
    resolver: zodResolver(createPostFormSchema),
    defaultValues: emptyValues(state?.date ?? ""),
  });

  useEffect(() => {
    if (!state) return;
    reset(
      state.post
        ? {
            date: state.post.date,
            title: state.post.title ?? "",
            imageLink: state.post.imageLink ?? "",
            videoLink: state.post.videoLink ?? "",
            contentLink: state.post.contentLink ?? "",
            note: state.post.note ?? "",
          }
        : emptyValues(state.date),
    );
  }, [state, reset]);

  const onSubmit = (values: PostFormValues) => {
    if (!state) return;
    setSubmitting(true);
    const payload = {
      date: values.date,
      title: values.title?.trim() || undefined,
      imageLink: values.imageLink ?? "",
      videoLink: values.videoLink ?? "",
      contentLink: values.contentLink ?? "",
      note: values.note?.trim() || undefined,
    };

    const done = () => {
      setSubmitting(false);
      toast.success(isEdit ? "Post updated" : "Post created");
      onClose();
    };
    const fail = (err: unknown) => {
      setSubmitting(false);
      toast.error(err instanceof Error ? err.message : "Could not save the post");
    };

    if (isEdit && state.post) {
      update.mutate({ id: state.post._id, payload }, { onSuccess: done, onError: fail });
    } else {
      create.mutate(payload, { onSuccess: done, onError: fail });
    }
  };

  const title = state
    ? isEdit
      ? "Edit post plan"
      : `New post plan${state.date ? ` · ${formatDayTitle(state.date)}` : ""}`
    : "";

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Keep the image, video and content links here, then tick each one when it is ready.
            Where the post goes is chosen afterwards, in “Posted to”.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="post-date">Date *</Label>
              <Input id="post-date" type="date" {...register("date")} />
              <FieldError message={errors.date?.message} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="post-title">Title (optional)</Label>
              <Input id="post-title" placeholder="e.g. Eid campaign reel" {...register("title")} />
              <FieldError message={errors.title?.message} />
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="post-image">Image link (Drive / URL)</Label>
              <Input id="post-image" placeholder="https://drive.google.com/..." {...register("imageLink")} />
              <FieldError message={errors.imageLink?.message} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="post-video">Video link (Drive / URL)</Label>
              <Input id="post-video" placeholder="https://drive.google.com/..." {...register("videoLink")} />
              <FieldError message={errors.videoLink?.message} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="post-content">Content link (Drive / URL)</Label>
              <Input
                id="post-content"
                placeholder="https://docs.google.com/..."
                {...register("contentLink")}
              />
              <FieldError message={errors.contentLink?.message} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="post-note">Note</Label>
            <Textarea
              id="post-note"
              rows={3}
              placeholder="Anything the team should know about this post…"
              {...register("note")}
            />
            <FieldError message={errors.note?.message} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden="true" />}
              {isEdit ? "Save changes" : "Create post"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
