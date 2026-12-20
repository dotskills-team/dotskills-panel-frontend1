"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface PageHeaderProps {
  title: string;
  subTitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const DashboardPageHeader: React.FC<PageHeaderProps> = ({
  title,
  subTitle,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="animate-fadeIn my-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        {/* Title and Subtitle */}
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center gap-3">
            {/* Brand accent bar: indigo into gold */}
            <span
              aria-hidden="true"
              className="h-7 w-1.5 rounded-full bg-linear-to-b from-primary to-gold-deep"
            />
            <h1 className="text-gradient-brand text-2xl font-bold tracking-tight sm:text-3xl">
              {title}
            </h1>
          </div>

          {subTitle && (
            <p className="pl-[18px] text-sm leading-relaxed text-muted-foreground sm:text-base">
              {subTitle}
            </p>
          )}
        </div>

        {/* Action Button */}
        {actionLabel && onAction && (
          <Button
            onClick={onAction}
            variant="brand"
            size="lg"
            className="shrink-0 gap-2 px-4 hover:cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
};

export default DashboardPageHeader;
