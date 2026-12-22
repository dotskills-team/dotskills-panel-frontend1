"use client";

import { useMemo, useState } from "react";
import { CalendarHeart, Check, ChevronLeft, ChevronRight, Plus, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  MIN_READY_ASSETS,
  PLATFORM_CLASS,
  PLATFORM_LABEL,
  STATUS_CONFIG,
} from "@/features/social-post/constants/social-post.constant";
import { useSocialPostCalendar } from "@/features/social-post/hooks/use-social-post";
import { buildGrid, readyCount, toDayKey } from "@/features/social-post/utils/social-post.utils";
import { useCan } from "@/hooks/auth/useCan";
import type { ISocialPost, ISpecialDay, PostStatus } from "@/types/social-post.types";

import { PlatformIcon } from "./social-post-badges";
import { PostDayModal } from "./post-day-modal";
import { PostFormDialog } from "./post-form-dialog";
import { SpecialDaysDialog } from "./special-days-dialog";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Short status wording for the tiny card line (full labels live in STATUS_CONFIG). */
const SHORT_STATUS: Record<PostStatus, string> = {
  DRAFT: "Draft",
  IN_PROGRESS: "In progress",
  READY_FOR_PUBLISH: "Ready",
  PUBLISHED: "Published",
};

/** Left border + text + progress-bar + dot colour per status. */
const STATUS_STYLE: Record<PostStatus, { border: string; text: string; bar: string; dot: string }> = {
  DRAFT: {
    border: "border-l-muted-foreground/40",
    text: "text-muted-foreground",
    bar: "bg-muted-foreground/50",
    dot: "bg-muted-foreground/50",
  },
  IN_PROGRESS: {
    border: "border-l-sky-500",
    text: "text-sky-600 dark:text-sky-400",
    bar: "bg-sky-500",
    dot: "bg-sky-500",
  },
  READY_FOR_PUBLISH: {
    border: "border-l-emerald-500",
    text: "text-emerald-600 dark:text-emerald-400",
    bar: "bg-emerald-500",
    dot: "bg-emerald-500",
  },
  PUBLISHED: {
    border: "border-l-amber-500",
    text: "text-amber-600 dark:text-amber-400",
    bar: "bg-amber-500",
    dot: "bg-amber-500",
  },
};

/**
 * Cell background tint per status (special days keep the gold tint).
 * A day with several posts shows its most advanced status:
 * published > ready > in progress > draft (draft stays untinted).
 */
const CELL_TINT: Record<PostStatus, string> = {
  PUBLISHED: "bg-success-soft/70",
  READY_FOR_PUBLISH: "bg-success-soft/35",
  IN_PROGRESS: "bg-info-soft/70",
  DRAFT: "",
};

const TINT_PRIORITY: PostStatus[] = [
  "PUBLISHED",
  "READY_FOR_PUBLISH",
  "IN_PROGRESS",
  "DRAFT",
];

const statusTint = (posts: ISocialPost[]) => {
  for (const status of TINT_PRIORITY) {
    if (posts.some((p) => p.status === status)) return CELL_TINT[status];
  }
  return "";
};

/** One post plan as a small card inside a calendar cell: title, status, an
 *  asset progress bar and — once published — the platforms it went out on. */
function PostMiniCard({ post }: { post: ISocialPost }) {
  const status = (SHORT_STATUS[post.status] ? post.status : "DRAFT") as PostStatus;
  const style = STATUS_STYLE[status];
  const ready = readyCount(post);
  const posted = post.platforms.length > 0;
  // The bar is full once enough assets are ready to publish (any two of three).
  const percent = Math.min(100, Math.round((ready / MIN_READY_ASSETS) * 100));
  const platformNames = post.platforms.map((p) => PLATFORM_LABEL[p] ?? p).join(", ");
  const heading = post.title || "Post plan";

  return (
    <span
      className={cn(
        "block w-full shrink-0 rounded-lg border-l-[3px] bg-card px-2 py-1.5 text-left shadow-xs ring-1 ring-border/50 transition-shadow hover:shadow-md",
        style.border,
      )}
      title={`${heading} — ${STATUS_CONFIG[post.status]?.label ?? ""} · ${ready}/3 assets ready (${MIN_READY_ASSETS} needed) · ${posted ? `posted to ${platformNames}` : "not posted yet"}`}
    >
      {/* Title + how many of the 3 assets are ready */}
      <span className="flex items-baseline justify-between gap-1.5">
        <span className="min-w-0 flex-1 truncate text-xs font-semibold leading-snug">{heading}</span>
        <span className="shrink-0 text-[10px] font-semibold tabular-nums text-muted-foreground">
          {ready}/3
        </span>
      </span>

      {/* Status */}
      <span className="mt-1 flex items-center gap-1">
        <span className={cn("size-1.5 shrink-0 rounded-full", style.dot)} aria-hidden="true" />
        <span className={cn("truncate text-[10px] font-bold uppercase tracking-wide", style.text)}>
          {SHORT_STATUS[status]}
        </span>
      </span>

      {/* Asset readiness progress: image + video + content */}
      <span
        className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-muted"
        title={`${ready} of 3 assets ready`}
      >
        <span
          className={cn("block h-full rounded-full transition-all", style.bar)}
          style={{ width: `${percent}%` }}
        />
      </span>

      {/* "Posted to" tick marks — only exist once the post is published */}
      {posted && (
        <span className="mt-1.5 flex flex-wrap items-center gap-1">
          {post.platforms.map((pf) => (
            <span
              key={pf}
              title={`${PLATFORM_LABEL[pf] ?? pf} — published ✓`}
              className="inline-flex items-center gap-0.5 rounded-full border border-success/50 bg-success-soft px-1 py-px"
            >
              <PlatformIcon platform={pf} className={cn("size-3", PLATFORM_CLASS[pf])} />
              <Check className="size-2.5 text-success" aria-hidden="true" />
            </span>
          ))}
        </span>
      )}
    </span>
  );
}

type FormState = { post: ISocialPost | null; date: string };

export function SocialPostCalendar() {
  const now = new Date();
  // social-post:create = {SA, ADMIN, VIDEO_EDITOR, MARKETING_SALES_LEAD, MANAGER} (old EDIT_ROLES).
  const canEdit = useCan("social-post:create");

  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [openDate, setOpenDate] = useState<string | null>(null);
  const [formState, setFormState] = useState<FormState | null>(null);
  const [specialOpen, setSpecialOpen] = useState(false);

  const grid = useMemo(() => buildGrid(cursor.year, cursor.month), [cursor]);
  const from = toDayKey(grid[0]);
  const to = toDayKey(grid[grid.length - 1]);
  const { data, isLoading, isError, error } = useSocialPostCalendar(from, to);
  const calendar = data?.data;

  const specialByDay = useMemo(
    () => new Map((calendar?.specialDays ?? []).map((d: ISpecialDay) => [d.date, d.name])),
    [calendar],
  );

  // Index posts by day once instead of filtering for every cell.
  const byDay = useMemo(() => {
    const map = new Map<string, ISocialPost[]>();
    for (const p of calendar?.entries ?? []) {
      const key = p.date.slice(0, 10);
      map.set(key, [...(map.get(key) ?? []), p]);
    }
    return map;
  }, [calendar]);

  const title = new Date(Date.UTC(cursor.year, cursor.month, 1)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  // "Today" follows the business day (Asia/Dhaka, UTC+6), not UTC.
  const todayKey = toDayKey(new Date(now.getTime() + 6 * 60 * 60 * 1000));

  const shift = (delta: number) =>
    setCursor(({ year, month }) => {
      const d = new Date(Date.UTC(year, month + delta, 1));
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
    });

  const openPosts = openDate ? (byDay.get(openDate) ?? []) : [];
  const openSpecial = openDate ? specialByDay.get(openDate) : undefined;

  const counts = calendar?.statusCounts;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label="Previous month" onClick={() => shift(-1)}>
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="icon" aria-label="Next month" onClick={() => shift(1)}>
            <ChevronRight />
          </Button>
          <h2 className="ml-2 text-lg font-semibold">{title}</h2>
          <span className="ml-3 hidden text-xs text-muted-foreground sm:inline">
            {counts
              ? `${counts.PUBLISHED ?? 0} published · ${counts.READY_FOR_PUBLISH ?? 0} ready · ${
                  (counts.IN_PROGRESS ?? 0) + (counts.DRAFT ?? 0)
                } pending`
              : ""}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {(Object.keys(STATUS_CONFIG) as Array<keyof typeof STATUS_CONFIG>)
            .slice()
            .reverse()
            .map((status) => (
              <span key={status} className="flex items-center gap-1.5">
                <span className={cn("size-2.5 rounded-sm", STATUS_CONFIG[status].chip)} />
                {STATUS_CONFIG[status].label}
              </span>
            ))}
          {canEdit && (
            <Button variant="outline" size="sm" className="h-7 gap-1.5" onClick={() => setSpecialOpen(true)}>
              <Star className="size-3.5" aria-hidden="true" /> Special days
            </Button>
          )}
        </div>
      </div>

      {isError ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error instanceof Error ? error.message : "Unable to load the calendar."}
        </div>
      ) : isLoading ? (
        <Skeleton className="h-130 w-full rounded-xl" />
      ) : (
        <Card className="overflow-hidden p-0">
          <CardContent className="p-0">
            <div className="grid grid-cols-7 border-b border-border/60 bg-muted/30 text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {WEEKDAYS.map((w) => (
                <div key={w} className="py-2">
                  {w}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {grid.map((d) => {
                const key = toDayKey(d);
                const inMonth = d.getUTCMonth() === cursor.month;
                const posts = byDay.get(key) ?? [];
                const special = specialByDay.get(key);
                // Exactly one background: out-of-month > special day (gold) > status tint.
                const tint = !inMonth ? "" : special ? "bg-gold-soft/60" : statusTint(posts);
                const isToday = key === todayKey;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setOpenDate(key)}
                    className={cn(
                      "group flex h-32 flex-col items-stretch gap-1 overflow-hidden border-b border-r border-border/60 p-1.5 text-left align-top transition-colors last:border-r-0 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:h-36",
                      !inMonth && "bg-muted/20 text-muted-foreground/60",
                      tint,
                      // Tinted cells keep their colour on hover; plain ones get a wash.
                      !tint && "hover:bg-muted/50",
                      openDate === key
                        ? "ring-2 ring-inset ring-ring"
                        : "hover:ring-1 hover:ring-inset hover:ring-ring/40",
                    )}
                    aria-label={`${key}, ${posts.length} post plans${special ? `, ${special}` : ""}`}
                  >
                    <span className="flex items-center justify-between gap-1">
                      <span
                        className={cn(
                          "flex size-6 items-center justify-center rounded-full text-[11px] font-semibold",
                          isToday
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : inMonth
                              ? "text-sm font-medium"
                              : "text-muted-foreground/60",
                        )}
                      >
                        {d.getUTCDate()}
                      </span>
                      {posts.length > 0 && (
                        <span className="flex size-4 items-center justify-center rounded-full bg-primary/15 text-[10px] font-semibold text-primary">
                          {posts.length}
                        </span>
                      )}
                    </span>
                    {special && (
                      <span className="flex items-center gap-1 truncate rounded-md bg-background/70 px-1.5 py-0.5 text-[10px] font-semibold text-warning">
                        <CalendarHeart className="size-2.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{special}</span>
                      </span>
                    )}
                    {posts.length > 0 ? (
                      /* One card fits comfortably; extra posts scroll inside the cell. */
                      <span className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto [scrollbar-width:thin]">
                        {posts.map((p) => (
                          <PostMiniCard key={p._id} post={p} />
                        ))}
                      </span>
                    ) : canEdit ? (
                      /* Quiet "+ add" affordance for editors on empty days. */
                      <span className="flex min-h-0 flex-1 items-center justify-center text-transparent transition-colors group-hover:text-muted-foreground/70">
                        <Plus className="size-4" aria-hidden="true" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <PostDayModal
        date={openDate}
        posts={openPosts}
        specialDay={openSpecial}
        canEdit={canEdit}
        onClose={() => setOpenDate(null)}
        onCreate={() => openDate && setFormState({ post: null, date: openDate })}
        onEdit={(post) => setFormState({ post, date: post.date })}
      />

      <PostFormDialog state={formState} onClose={() => setFormState(null)} />
      <SpecialDaysDialog open={specialOpen} onOpenChange={setSpecialOpen} />
    </div>
  );
}
