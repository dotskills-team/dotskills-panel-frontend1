
"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Banknote,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Clock,
  CreditCard,
  Folder,
  FolderKanban,
  Gauge,
  Globe,
  KeyRound,
  Landmark,
  LayoutDashboard,
  Megaphone,
  Package,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingCart,
  SquarePen,
  Tags,
  Target,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import type { NavGroup } from "@/lib/dashboard-config";

// Notun icon lagle ekhane import kore map-e joga koro
const ICONS: Record<string, LucideIcon> = {
  ArrowLeftRight,
  Banknote,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CalendarDays,
  ClipboardList,
  Clock,
  CreditCard,
  Folder,
  FolderKanban,
  Gauge,
  Globe,
  KeyRound,
  Landmark,
  LayoutDashboard,
  Megaphone,
  Package,
  PenSquare: SquarePen,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingCart,
  SquarePen,
  Tags,
  Target,
  Users,
  Wallet,
};

interface NavIconProps {
  name?: string;
  colorClass?: string;
  active?: boolean;
  fallback?: LucideIcon;
}

function NavIcon({ name, colorClass, active, fallback }: NavIconProps) {
  const Icon = (name && ICONS[name]) || fallback;
  if (!Icon) return null;

  return (
    <Icon
      aria-hidden="true"
      className={cn(
        "h-4 w-4 shrink-0 transition-colors",
        active ? "text-primary" : colorClass || "text-muted-foreground",
      )}
    />
  );
}

interface SidebarNavItemsProps {
  groups: NavGroup[];
}

const baseLinkClass =
  "relative gap-2.5 rounded-lg font-normal text-sidebar-foreground/80 transition-colors " +
  "hover:bg-sidebar-accent/60 hover:text-sidebar-foreground";

// Soft primary tint + gold indicator bar on the left edge
const activeLinkClass =
  "bg-sidebar-accent font-medium text-sidebar-accent-foreground " +
  "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground " +
  "data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground " +
  "before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-full before:bg-gold " +
  "[&_svg]:!text-sidebar-primary";

export function SidebarNavItems({ groups }: SidebarNavItemsProps) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile, state } = useSidebar();
  const isCollapsed = state === "collapsed";

  const handleNavClick = () => {
    if (isMobile) setOpenMobile(false);
  };

  // "/dashboard" shudhu exact match, baki gulo prefix match
  const isItemActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(href + "/");

  // Je folder-er bhitore current page ache
  const activeGroupLabel =
    groups.find(
      (g) => g.collapsible && g.items.some((i) => isItemActive(i.href)),
    )?.label ?? null;

  // Ekshathe ekta-i folder khola thakbe
  const [openGroup, setOpenGroup] = React.useState<string | null>(
    activeGroupLabel,
  );

  // Page bodlale shongshlisto folder auto-open
  React.useEffect(() => {
    if (activeGroupLabel) setOpenGroup(activeGroupLabel);
  }, [activeGroupLabel, pathname]);

  return (
    <div className="space-y-1">
      {groups.map((group, groupIdx) => {
        /* ---------- Shadharon group (folder na) ---------- */
        if (!group.collapsible) {
          return (
            <div key={`group-${groupIdx}`} className="pb-3">
              {group.label && !isCollapsed && (
                <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  {group.label}
                </p>
              )}
              <SidebarMenu>
                {group.items.map((item, itemIdx) => {
                  const isActive = isItemActive(item.href);
                  return (
                    <SidebarMenuItem key={`${groupIdx}-${itemIdx}`}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.label}
                        className={cn(baseLinkClass, isActive && activeLinkClass)}
                      >
                        <Link
                          href={item.href}
                          onClick={handleNavClick}
                          title={item.description}
                        >
                          <NavIcon
                            name={item.icon}
                            colorClass={item.iconColor}
                            active={isActive}
                          />
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge && (
                            <span
                              className={cn(
                                "ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-semibold",
                                isActive
                                  ? "bg-primary/15 text-primary"
                                  : "bg-destructive-soft text-destructive",
                              )}
                            >
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </div>
          );
        }

        /* ---------- Folder group ---------- */
        const isOpen = openGroup === group.label;
        const hasActiveChild = group.items.some((i) => isItemActive(i.href));

        return (
          <SidebarMenu key={`group-${groupIdx}`}>
            <Collapsible
              open={isOpen}
              onOpenChange={(next) => setOpenGroup(next ? group.label : null)}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    tooltip={group.label}
                    className={cn(
                      "gap-2.5 rounded-lg font-medium text-sidebar-foreground transition-colors",
                      "hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                      hasActiveChild && !isOpen && "bg-sidebar-accent/70",
                    )}
                  >
                    <NavIcon
                      name={group.icon}
                      colorClass={group.iconColor}
                      fallback={Folder}
                    />
                    <span className="flex-1 truncate">{group.label}</span>
                    <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <SidebarMenuSub className="border-sidebar-border">
                    {group.items.map((item, itemIdx) => {
                      const isActive = isItemActive(item.href);
                      return (
                        <SidebarMenuSubItem key={`${groupIdx}-${itemIdx}`}>
                          <SidebarMenuSubButton
                            asChild
                            isActive={isActive}
                            className={cn(
                              baseLinkClass,
                              isActive && activeLinkClass,
                            )}
                          >
                            <Link
                              href={item.href}
                              onClick={handleNavClick}
                              title={item.description}
                            >
                              <NavIcon
                                name={item.icon}
                                colorClass={item.iconColor}
                                active={isActive}
                              />
                              <span className="truncate">{item.label}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      );
                    })}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          </SidebarMenu>
        );
      })}
    </div>
  );
}
