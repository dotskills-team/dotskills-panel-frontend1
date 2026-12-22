"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { LogOut, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useCurrentUser } from "@/hooks/auth/useCurrentUser";
import { getNavGroups } from "@/lib/dashboard-config";
import type { UserRole } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { useLogout } from "@/hooks/auth/useLogout";

import { SidebarNavItems } from "./SidebarNavItems";

type PremiumSidebarProps = React.ComponentProps<typeof Sidebar> & {
  onSearchClick?: () => void;
};

function openCommandMenu() {
  window.dispatchEvent(new CustomEvent("dotskills:open-command-menu"));
}

// Colours come from the sidebar tokens in globals.css (light and dark)

// Forces the inner shadcn sidebar panel to use our surface colour too
const SURFACE =
  "bg-sidebar " +
  "[&_[data-sidebar=sidebar]]:bg-sidebar";

export function PremiumSidebar({
  onSearchClick,
  ...props
}: PremiumSidebarProps) {
  const { data: user, isLoading } = useCurrentUser();
  const { isMobile, setOpenMobile, state } = useSidebar();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const isCollapsed = state === "collapsed";
  const handleSearch = onSearchClick ?? openCommandMenu;

  const handleLinkClick = () => {
    if (isMobile) setOpenMobile(false);
  };

  function handleLogout() {
    logout();
  }

  if (isLoading) {
    return (
      <Sidebar
        {...props}
        className={cn(
          "border-r border-sidebar-border",
          SURFACE,
          props.className,
        )}
      >
        <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
          <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
        </SidebarHeader>
        <SidebarContent className="px-3 py-4">
          <div className="space-y-2.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-9 animate-pulse rounded-lg bg-muted"
              />
            ))}
          </div>
        </SidebarContent>
      </Sidebar>
    );
  }

  if (!user?.role) {
    return (
      <Sidebar
        {...props}
        className={cn(
          "border-r border-sidebar-border",
          SURFACE,
          props.className,
        )}
      >
        <SidebarHeader className="px-4 py-4">
          <p className="text-center text-sm text-destructive">
            Failed to load sidebar
          </p>
        </SidebarHeader>
      </Sidebar>
    );
  }

  const userRole = (user.role as UserRole) || "STAFF";
  // One permission-derived menu for every role (system and custom): granting a
  // permission on the Roles page adds the page here, revoking it removes it.
  const navGroups = getNavGroups(userRole, user.permissions ?? []);
  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") || "User";
  const initials =
    `${user.firstName?.charAt(0) ?? ""}${user.lastName?.charAt(0) ?? ""}`.toUpperCase();

  return (
    <Sidebar
      {...props}
      className={cn(
        "border-r border-sidebar-border text-sidebar-foreground",
        SURFACE,
        props.className,
      )}
    >
      {/* Brand */}
      <SidebarHeader className="gap-3 border-b border-sidebar-border bg-sidebar px-3 py-4">
        <Link
          href="/dashboard"
          onClick={handleLinkClick}
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <div className="flex h-8 items-center pl-0 pr-6">
            <Image
              src="/assets/dotskills-logo-sidebar-removebg-preview.png"
              alt="DotSkills Panel"
              width={180}
              height={45}
              priority
              className="h-12 w-auto select-none object-contain brightness-0 invert"
            />
          </div>
        </Link>

      </SidebarHeader>

      {/* Navigation */}
      <SidebarContent className="flex flex-col bg-sidebar">
        <ScrollArea className="max-h-[70vh] flex-1 px-2 py-3">
          <SidebarNavItems groups={navGroups} />
          <ScrollBar orientation="vertical" />
        </ScrollArea>
      </SidebarContent>

      {/* Footer: user chip + logout */}
      <SidebarFooter className="z-100 gap-2 border-t border-sidebar-border bg-sidebar px-3 py-3">
        {!isCollapsed && (
          <div className="flex items-center gap-2.5 rounded-lg border border-sidebar-border bg-white/10 px-2.5 py-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full gradient-brand text-[11px] font-semibold shadow-glow">
              {initials || "U"}
            </span>
            <div className="min-w-0 flex-1 leading-none">
              <p className="truncate text-sm font-medium text-sidebar-foreground">
                {fullName}
              </p>
              <p className="mt-1 truncate text-xs text-sidebar-foreground/65">
                {user.designation || userRole}
              </p>
            </div>
          </div>
        )}

        {isCollapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="h-9 w-9 text-sidebar-foreground/85 hover:bg-white/15 hover:text-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Log out</TooltipContent>
          </Tooltip>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="w-full justify-start gap-2 text-sidebar-foreground/85 hover:bg-white/15 hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {isLoggingOut ? "Logging out..." : "Log out"}
          </Button>
        )}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}