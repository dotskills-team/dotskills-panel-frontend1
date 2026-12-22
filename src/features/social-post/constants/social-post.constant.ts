import type {
  AssetKind,
  PostStatus,
  SocialPlatform,
} from "@/types/social-post.types";

export type BadgeVariant =
  | "default"
  | "secondary"
  | "outline"
  | "destructive"
  | "success"
  | "warning"
  | "info"
  | "gold"
  | "soft"
  | "danger";

export interface PlatformOption {
  value: SocialPlatform;
  label: string;
  /** Tailwind text colour class for the badge. */
  className: string;
}

export const PLATFORM_OPTIONS: PlatformOption[] = [
  { value: "FACEBOOK", label: "Facebook", className: "text-[#1877F2]" },
  { value: "INSTAGRAM", label: "Instagram", className: "text-[#E4405F]" },
  { value: "TIKTOK", label: "TikTok", className: "text-[#010101] dark:text-white" },
  { value: "LINKEDIN", label: "LinkedIn", className: "text-[#0A66C2]" },
  { value: "YOUTUBE", label: "YouTube", className: "text-[#FF0000]" },
  { value: "REDDIT", label: "Reddit", className: "text-[#FF4500]" },
  { value: "QUORA", label: "Quora", className: "text-[#B92B27]" },
  { value: "MEDIUM", label: "Medium", className: "text-[#010101] dark:text-white" },
  { value: "X", label: "X (Twitter)", className: "text-[#010101] dark:text-white" },
];

export const PLATFORM_LABEL = Object.fromEntries(
  PLATFORM_OPTIONS.map((o) => [o.value, o.label]),
) as Record<SocialPlatform, string>;

/** Brand text-colour class per platform, for icons on any background. */
export const PLATFORM_CLASS: Record<SocialPlatform, string> = Object.fromEntries(
  PLATFORM_OPTIONS.map((o) => [o.value, o.className]),
) as Record<SocialPlatform, string>;

export interface StatusConfig {
  label: string;
  value: PostStatus;
  variant: BadgeVariant;
  /** Calendar chip classes. */
  chip: string;
}

export const STATUS_CONFIG: Record<PostStatus, StatusConfig> = {
  DRAFT: { label: "Draft", value: "DRAFT", variant: "outline", chip: "bg-muted text-muted-foreground" },
  IN_PROGRESS: {
    label: "In progress",
    value: "IN_PROGRESS",
    variant: "info",
    chip: "bg-info-soft text-info",
  },
  READY_FOR_PUBLISH: {
    label: "Ready for publish",
    value: "READY_FOR_PUBLISH",
    variant: "success",
    chip: "bg-success-soft text-success",
  },
  PUBLISHED: { label: "Published", value: "PUBLISHED", variant: "gold", chip: "bg-warning-soft text-warning" },
};

export const STATUS_ORDER: PostStatus[] = [
  "PUBLISHED",
  "READY_FOR_PUBLISH",
  "IN_PROGRESS",
  "DRAFT",
];

export interface AssetConfig {
  kind: AssetKind;
  label: string;
  linkKey: "imageLink" | "videoLink" | "contentLink";
  readyKey: "imageReady" | "videoReady" | "contentReady";
}

export const ASSET_OPTIONS: AssetConfig[] = [
  { kind: "image", label: "Image", linkKey: "imageLink", readyKey: "imageReady" },
  { kind: "video", label: "Video", linkKey: "videoLink", readyKey: "videoReady" },
  { kind: "content", label: "Content", linkKey: "contentLink", readyKey: "contentReady" },
];

/**
 * How many of image / video / content must be ready before a post can be
 * marked Ready for publish and ticked in "Posted to". Mirrors the backend's
 * `MIN_READY_ASSETS`; a post often has no video or no image, so any two do.
 */
export const MIN_READY_ASSETS = 2;
