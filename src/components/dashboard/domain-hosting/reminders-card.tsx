"use client";

import { BellRing } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMarkNotificationRead, useReminderNotifications } from "@/features/domain-hosting/hooks/use-domain-hosting";
import type { TargetType } from "@/types/domain-hosting.types";

/** Unread expiry reminders. Renders nothing when there are none. */
export function RemindersCard({ onOpen }: { onOpen: (type: TargetType, id: string) => void }) {
  const { data } = useReminderNotifications(true);
  const markRead = useMarkNotificationRead();
  const unread = (data?.items ?? []).filter((item) => !item.isRead);
  if (unread.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <BellRing className="size-4" /> Reminders
          <Badge className="bg-primary text-white">{unread.length} new</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="max-h-48 divide-y overflow-y-auto">
          {unread.map((item) => (
            <li key={item._id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <span className="min-w-0 flex-1">{item.message}</span>
              <Button size="sm" variant="ghost" onClick={() => onOpen(item.targetType, item.targetId)}>
                Open
              </Button>
              <Button size="sm" variant="ghost" disabled={markRead.isPending} onClick={() => markRead.mutate(item._id)}>
                Mark as read
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
