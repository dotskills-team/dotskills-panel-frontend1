"use client";

import type { ComponentType } from "react";

import {
  Facebook,
  Instagram,
  Linkedin,
  Music2,
  Youtube,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  MIN_READY_ASSETS,
  PLATFORM_OPTIONS,
  STATUS_CONFIG,
} from "@/features/social-post/constants/social-post.constant";
import { readyCount } from "@/features/social-post/utils/social-post.utils";
import { cn } from "@/lib/utils";
import type { ISocialPost, PostStatus, SocialPlatform } from "@/types/social-post.types";

type MarkProps = { className?: string };

/** lucide only ships the close "X", so X (Twitter) is a letter mark. */
function LetterMark({ letter, className }: { letter: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-3.5 shrink-0 items-center justify-center text-[11px] font-black leading-none",
        className,
      )}
      aria-hidden="true"
    >
      {letter}
    </span>
  );
}

/**
 * lucide has no TikTok / Reddit / Quora / Medium marks — the music
 * note stands in for TikTok, letters for the rest.
 */
const PLATFORM_ICON: Record<SocialPlatform, ComponentType<MarkProps>> = {
  FACEBOOK: Facebook,
  INSTAGRAM: Instagram,
  TIKTOK: Music2,
  LINKEDIN: Linkedin,
  YOUTUBE: Youtube,
  REDDIT: ({ className }) => <LetterMark letter="R" className={className} />,
  QUORA: ({ className }) => <LetterMark letter="Q" className={className} />,
  MEDIUM: ({ className }) => <LetterMark letter="M" className={className} />,
  X: ({ className }) => <LetterMark letter="X" className={className} />,
};

export function PlatformIcon({
  platform,
  className,
}: {
  platform: SocialPlatform;
  className?: string;
}) {
  const Icon = PLATFORM_ICON[platform];
  if (!Icon) return null;
  return <Icon className={cn("size-3.5 shrink-0", className)} aria-hidden="true" />;
}

export function PostStatusBadge({ status, className }: { status: PostStatus; className?: string }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.DRAFT;
  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  );
}

export function PlatformBadge({ platform, className }: { platform: SocialPlatform; className?: string }) {
  const cfg = PLATFORM_OPTIONS.find((p) => p.value === platform);
  return (
    <Badge variant="outline" className={cn("font-medium", cfg?.className, className)}>
      {cfg?.label ?? platform}
    </Badge>
  );
}

export function PlatformBadges({ platforms }: { platforms: SocialPlatform[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {platforms.map((p) => (
        <PlatformBadge key={p} platform={p} />
      ))}
    </span>
  );
}

/** Small "2/3" hint for how many assets are ready. */
export function ReadyCount({ post }: { post: ISocialPost }) {
  const done = readyCount(post);
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-[11px] font-semibold",
        done >= MIN_READY_ASSETS
          ? "bg-success-soft text-success"
          : "bg-muted text-muted-foreground",
      )}
      title={`${done} of 3 assets ready (${MIN_READY_ASSETS} needed to publish)`}
    >
      {done}/3
    </span>
  );
}
