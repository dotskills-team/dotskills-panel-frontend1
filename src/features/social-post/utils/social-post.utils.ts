import { MIN_READY_ASSETS, PLATFORM_LABEL } from "../constants/social-post.constant";
import type {
  ISocialPost,
  PostStatus,
  SocialPlatform,
} from "@/types/social-post.types";

const DAY_MS = 24 * 60 * 60 * 1000;

type AssetFlags = Pick<ISocialPost, "imageReady" | "videoReady" | "contentReady">;

/** Count of ready assets (0-3) — used for the small "2/3" hint. */
export const readyCount = (p: AssetFlags) =>
  [p.imageReady, p.videoReady, p.contentReady].filter(Boolean).length;

/** Enough assets are ready to publish: any two of the three. */
export const isPublishable = (p: AssetFlags) => readyCount(p) >= MIN_READY_ASSETS;

/**
 * Mirror of the backend's `deriveStatus` — display only; the server is the
 * authority. Any two of image / video / content ready = Ready for publish;
 * Published = that + at least one platform in "Posted to".
 */
export const deriveStatus = (p: AssetFlags & Pick<ISocialPost, "platforms">): PostStatus => {
  const publishable = isPublishable(p);
  if (publishable && p.platforms.length > 0) return "PUBLISHED";
  if (publishable) return "READY_FOR_PUBLISH";
  if (readyCount(p) > 0) return "IN_PROGRESS";
  return "DRAFT";
};


/** "YYYY-MM-DD" for a Date built in UTC. */
export const toDayKey = (d: Date) => d.toISOString().slice(0, 10);

export const dayKeyOf = (iso: string) => iso.slice(0, 10);

/** 6-week (42 cell) UTC grid containing the given month — same as the leave calendar. */
export function buildGrid(year: number, month: number): Date[] {
  const first = new Date(Date.UTC(year, month, 1));
  const start = new Date(first.getTime() - first.getUTCDay() * DAY_MS);
  return Array.from({ length: 42 }, (_, i) => new Date(start.getTime() + i * DAY_MS));
}

/** Friendly date for headers: "Saturday, 19 December 2026". */
export const formatDayTitle = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export const formatShortDay = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const isExternalLink = (url: string) => /^https?:\/\//i.test(url.trim());

export const platformLabel = (p: SocialPlatform) => PLATFORM_LABEL[p] ?? p;
