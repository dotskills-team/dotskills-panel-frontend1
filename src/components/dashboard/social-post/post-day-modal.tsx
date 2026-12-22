"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Pencil,
  Plus,
  Trash2,
  Video,
} from "lucide-react";
import { toast } from "sonner";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ASSET_OPTIONS,
  MIN_READY_ASSETS,
  PLATFORM_LABEL,
  PLATFORM_OPTIONS,
} from "@/features/social-post/constants/social-post.constant";
import { useDeletePost, useSetPostedTo, useToggleAsset } from "@/features/social-post/hooks/use-social-post";
import { formatDayTitle, isPublishable } from "@/features/social-post/utils/social-post.utils";
import { cn } from "@/lib/utils";
import type { AssetKind, ISocialPost, SocialPlatform } from "@/types/social-post.types";

import { PlatformBadges, PlatformIcon, PostStatusBadge, ReadyCount } from "./social-post-badges";

const ASSET_ICON: Record<AssetKind, typeof ImageIcon> = {
  image: ImageIcon,
  video: Video,
  content: FileText,
};

function LinkRow({
  asset,
  post,
  canEdit,
  onToggle,
  toggling,
}: {
  asset: (typeof ASSET_OPTIONS)[number];
  post: ISocialPost;
  canEdit: boolean;
  onToggle: (ready: boolean) => void;
  toggling: boolean;
}) {
  const Icon = ASSET_ICON[asset.kind];
  const link = post[asset.linkKey]?.trim();
  const ready = post[asset.readyKey];
  const toggleable = canEdit && Boolean(link) && !toggling;

  return (
    <div className="flex min-w-0 items-start gap-3 rounded-lg border p-3">
      <span
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md",
          ready ? "bg-success-soft text-success" : "bg-muted text-muted-foreground",
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium">{asset.label}</span>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <Checkbox
              checked={ready}
              disabled={!toggleable}
              onCheckedChange={(v) => onToggle(v === true)}
              aria-label={`Mark ${asset.label} ready`}
            />
            {ready ? "Ready" : link ? "Mark ready" : "Add link first"}
          </label>
        </div>
        {link ? (
          <a
            href={link}
            target="_blank"
            rel="noreferrer noopener"
            title={link}
            className="mt-1 flex min-w-0 max-w-full items-center gap-1 text-xs text-primary hover:underline"
          >
            <span className="truncate">{link}</span>
            <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <p className="mt-1 text-xs text-muted-foreground">
            No {asset.label.toLowerCase()} link yet{canEdit ? " — edit the post to add one." : "."}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * "Posted to" — only meaningful once any two of the three assets are ready. Ticking a
 * platform is the publish act itself: one tick turns the post PUBLISHED,
 * unticking everything puts it back to READY_FOR_PUBLISH.
 */
function PostedToSection({ post, canEdit }: { post: ISocialPost; canEdit: boolean }) {
  const setPostedTo = useSetPostedTo();
  const canPost = isPublishable(post);

  const handleToggle = (platform: SocialPlatform, checked: boolean) => {
    const next = checked
      ? [...post.platforms, platform]
      : post.platforms.filter((p) => p !== platform);
    setPostedTo.mutate(
      { id: post._id, platforms: next },
      {
        onSuccess: () =>
          toast.success(
            checked
              ? `Marked as posted to ${PLATFORM_LABEL[platform]}`
              : `Removed ${PLATFORM_LABEL[platform]} from Posted to`,
          ),
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Could not update Posted to"),
      },
    );
  };

  return (
    <div className="rounded-lg border p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm font-medium">Posted to</p>
        <span className="text-xs text-muted-foreground">
          {post.platforms.length} of {PLATFORM_OPTIONS.length} selected
        </span>
      </div>

      {canPost ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {PLATFORM_OPTIONS.map((opt) => {
            const checked = post.platforms.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={checked}
                disabled={!canEdit || setPostedTo.isPending}
                title={
                  canEdit
                    ? checked
                      ? `Unmark ${opt.label}`
                      : `Mark as posted to ${opt.label}`
                    : "Only editors can change this"
                }
                onClick={() => handleToggle(opt.value, !checked)}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                  checked
                    ? "border-success/50 bg-success-soft text-success ring-1 ring-success/40"
                    : "bg-background text-muted-foreground hover:bg-muted/50",
                )}
              >
                <PlatformIcon
                  platform={opt.value}
                  className={cn("size-4", checked ? opt.className : "text-muted-foreground/70")}
                />
                <span className="truncate">{opt.label}</span>
                <span
                  className={cn(
                    "ml-auto flex size-4 shrink-0 items-center justify-center rounded border",
                    checked ? "border-success bg-success text-white" : "border-muted-foreground/40",
                  )}
                  aria-hidden="true"
                >
                  {checked && <Check className="size-3" />}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Mark any {MIN_READY_ASSETS} of image, video and content ready first (a post does not need
          all three), then tick the platforms it has been published on. One tick marks it Published.
        </p>
      )}
    </div>
  );
}

function PostDetailView({
  post,
  canEdit,
  onBack,
  onEdit,
}: {
  post: ISocialPost;
  canEdit: boolean;
  onBack: () => void;
  onEdit: () => void;
}) {
  const toggleAsset = useToggleAsset();
  const remove = useDeletePost();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleToggle = (asset: AssetKind, ready: boolean) => {
    toggleAsset.mutate(
      { id: post._id, asset, ready },
      {
        onSuccess: () => toast.success(`${asset} marked ${ready ? "ready" : "not ready"}`),
        onError: (err) => toast.error(err instanceof Error ? err.message : "Could not update the asset"),
      },
    );
  };

  return (
    <>
      <DialogHeader className="text-left">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="size-7" onClick={onBack} aria-label="Back to list">
            <ArrowLeft />
          </Button>
          <DialogTitle className="truncate">{post.title || "Post plan"}</DialogTitle>
        </div>
        <DialogDescription>
          {formatDayTitle(post.date)}
          {post.platforms.length > 0
            ? ` · posted to ${post.platforms.length} platform${post.platforms.length > 1 ? "s" : ""}`
            : " · not posted yet"}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <PostStatusBadge status={post.status} />
          <ReadyCount post={post} />
          {post.platforms.length > 0 && <PlatformBadges platforms={post.platforms} />}
        </div>

        <div className="space-y-2">
          {ASSET_OPTIONS.map((asset) => (
            <LinkRow
              key={asset.kind}
              asset={asset}
              post={post}
              canEdit={canEdit}
              toggling={toggleAsset.isPending}
              onToggle={(ready) => handleToggle(asset.kind, ready)}
            />
          ))}
        </div>

        <PostedToSection post={post} canEdit={canEdit} />

        {post.note && (
          <div className="rounded-lg border bg-muted/40 p-3">
            <p className="mb-1 text-xs font-medium text-muted-foreground">Note</p>
            <p className="whitespace-pre-wrap break-words text-sm">{post.note}</p>
          </div>
        )}
      </div>

      <DialogFooter className="flex-wrap justify-between gap-2 sm:justify-between">
        <div className="flex gap-2">
          {canEdit && (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={onEdit}>
              <Pencil className="size-3.5" aria-hidden="true" /> Edit
            </Button>
          )}
          {canEdit && (
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-destructive hover:text-destructive"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 className="size-3.5" aria-hidden="true" /> Delete
            </Button>
          )}
        </div>
      </DialogFooter>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this post plan?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the plan for {formatDayTitle(post.date)}. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() =>
                remove.mutate(post._id, {
                  onSuccess: () => {
                    toast.success("Post deleted");
                    setConfirmDelete(false);
                    onBack();
                  },
                  onError: (err) => toast.error(err instanceof Error ? err.message : "Could not delete the post"),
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

/**
 * The modal that opens when a calendar date is clicked: list of that day's
 * post plans, with a view mode per post (links, ready checks, "Posted to").
 * The inner component is keyed by date, so switching days always starts from
 * the list without needing a reset effect.
 */
export function PostDayModal({
  date,
  posts,
  specialDay,
  canEdit,
  onClose,
  onCreate,
  onEdit,
}: {
  date: string | null;
  posts: ISocialPost[];
  specialDay?: string;
  canEdit: boolean;
  onClose: () => void;
  onCreate: () => void;
  onEdit: (post: ISocialPost) => void;
}) {
  return (
    <Dialog open={Boolean(date)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-y-auto overflow-x-hidden sm:max-w-lg [&>*]:min-w-0">
        {date ? (
          <DayContent
            key={date}
            date={date}
            posts={posts}
            specialDay={specialDay}
            canEdit={canEdit}
            onCreate={onCreate}
            onEdit={onEdit}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function DayContent({
  date,
  posts,
  specialDay,
  canEdit,
  onCreate,
  onEdit,
}: {
  date: string;
  posts: ISocialPost[];
  specialDay?: string;
  canEdit: boolean;
  onCreate: () => void;
  onEdit: (post: ISocialPost) => void;
}) {
  const [viewingId, setViewingId] = useState<string | null>(null);
  const viewing = posts.find((p) => p._id === viewingId) ?? null;

  if (viewing) {
    return (
      <PostDetailView
        post={viewing}
        canEdit={canEdit}
        onBack={() => setViewingId(null)}
        onEdit={() => onEdit(viewing)}
      />
    );
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{formatDayTitle(date)}</DialogTitle>
        <DialogDescription>
          {specialDay ? `Special day: ${specialDay} · ` : ""}
          {posts.length} post plan{posts.length === 1 ? "" : "s"}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-2">
        {posts.length === 0 && (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            No post plans for this day yet.
          </p>
        )}
        {posts.map((p) => (
          <button
            key={p._id}
            type="button"
            onClick={() => setViewingId(p._id)}
            className="flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/40"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{p.title || "Untitled post"}</span>
              <span className="mt-1 block">
                {p.platforms.length > 0 ? (
                  <PlatformBadges platforms={p.platforms} />
                ) : (
                  <span className="text-xs text-muted-foreground">Not posted yet</span>
                )}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <ReadyCount post={p} />
              <PostStatusBadge status={p.status} />
            </span>
          </button>
        ))}
      </div>

      {canEdit && (
        <DialogFooter>
          <Button className="w-full gap-1.5" onClick={onCreate}>
            <Plus className="size-4" aria-hidden="true" /> Add post for this day
          </Button>
        </DialogFooter>
      )}
    </>
  );
}
