"use client";

import { BarChart3, Megaphone } from "lucide-react";

import { SocialPostCalendar } from "@/components/dashboard/social-post/social-post-calendar";
import { ReportsTab } from "@/components/dashboard/social-post/reports-tab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

function Tab({
  value,
  icon: Icon,
  label,
}: {
  value: string;
  icon: typeof Megaphone;
  label: string;
}) {
  return (
    <TabsTrigger
      value={value}
      className={cn(
        "h-10 min-h-10 min-w-fit gap-2 rounded-lg px-4 py-0 text-sm",
        "data-active:bg-primary data-active:text-white data-active:shadow-md",
        "dark:data-active:bg-primary dark:data-active:text-white",
      )}
    >
      <Icon aria-hidden="true" />
      <span>{label}</span>
    </TabsTrigger>
  );
}

export function SocialPostPageClient() {
  return (
    <div className="flex w-full flex-col gap-6 pb-10">
      <div className="flex items-center gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-primary/70 text-white shadow-lg shadow-indigo-500/25">
          <Megaphone className="size-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Social Posts</h1>
          <p className="text-sm text-muted-foreground">
            Plan daily posts across Facebook, Instagram, TikTok and LinkedIn — track image, video and content
            readiness, then publish.
          </p>
        </div>
      </div>

      <Tabs defaultValue="calendar" className="w-full gap-5">
        <div className="w-full overflow-x-auto rounded-xl border bg-card p-1 shadow-sm">
          <TabsList className="flex h-auto w-full min-w-max justify-start gap-1 bg-transparent p-0 group-data-horizontal/tabs:h-auto sm:justify-stretch">
            <Tab value="calendar" icon={Megaphone} label="Calendar" />
            <Tab value="reports" icon={BarChart3} label="Reports" />
          </TabsList>
        </div>

        <TabsContent value="calendar">
          <SocialPostCalendar />
        </TabsContent>
        <TabsContent value="reports">
          <ReportsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default SocialPostPageClient;
