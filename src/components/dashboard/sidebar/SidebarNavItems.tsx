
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

// Hover animation per icon meaning (keyframes in globals.css, "Sidebar icon hover animations")
const ICON_ANIM: Record<string, string> = {
  Globe: "nav-ico-spin",
  Settings: "nav-ico-gear",
  ShieldCheck: "nav-ico-shield",
  Clock: "nav-ico-clock",
  Gauge: "nav-ico-gauge",
  BarChart3: "nav-ico-bars",
  LayoutDashboard: "nav-ico-tiles",
  Target: "nav-ico-target",
  Megaphone: "nav-ico-shake",
  ClipboardList: "nav-ico-shake",
  Package: "nav-ico-shake",
  Wallet: "nav-ico-hop",
  Briefcase: "nav-ico-hop",
  Folder: "nav-ico-hop",
  FolderKanban: "nav-ico-hop",
  ArrowLeftRight: "nav-ico-slide",
  CreditCard: "nav-ico-slide",
  ShoppingCart: "nav-ico-slide",
  Tags: "nav-ico-swing",
  KeyRound: "nav-ico-swing",
  Banknote: "nav-ico-flip",
  CalendarDays: "nav-ico-flip",
  Building2: "nav-ico-rise",
  Landmark: "nav-ico-rise",
  Receipt: "nav-ico-rise",
  SquarePen: "nav-ico-write",
  PenSquare: "nav-ico-write",
  BookOpen: "nav-ico-open",
  Users: "nav-ico-people",
};

interface NavIconProps {
  name?: string;
  colorClass?: string;
  active?: boolean;
  fallback?: LucideIcon;
  /** Smaller chip for items inside a folder. */
  small?: boolean;
}

/**
 * Icon in a soft tinted chip (the tint follows the icon colour). The active
 * item gets a solid brand-gradient chip with a white icon.
 */
function NavIcon({ name, active, fallback, small }: NavIconProps) {
  const Icon = (name && ICONS[name]) || fallback;
  if (!Icon) return null;

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-sm ring-1 ring-inset",
        "transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        small ? "size-5" : "size-7",
        active
          ? "bg-primary text-primary-foreground shadow-md shadow-primary/30 ring-primary/40"
          : cn(
              // one colour for every icon, brand tint on hover
              "bg-sidebar-accent/60 text-sidebar-foreground/70 ring-sidebar-border/60",
              "group-hover/nav:-translate-y-px group-hover/nav:bg-primary group-hover/nav:text-primary-foreground",
              "group-hover/nav:shadow-md group-hover/nav:shadow-primary/30 group-hover/nav:ring-primary/40",
            ),
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          small ? "size-3.5" : "size-4",
          "nav-ico",
          name ? ICON_ANIM[name] : undefined,
        )}
      />
    </span>
  );
}

interface SidebarNavItemsProps {
  groups: NavGroup[];
}

const baseLinkClass =
  "group/nav relative gap-2.5 rounded-sm font-normal text-sidebar-foreground/80 transition-all duration-300 " +
  "hover:font-medium hover:text-sidebar-accent-foreground " +
  "before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:origin-center before:scale-y-0 " +
  "before:rounded-full before:bg-primary before:transition-transform before:duration-300";

// Hover uses the same look as active, so both read as one state
const activeLinkClass =
  "bg-sidebar-accent font-medium text-sidebar-accent-foreground " +
  "data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground " +
  "before:scale-y-100";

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

  // One shared hover highlight that slides between items
  const [hl, setHl] = React.useState({
    top: 0, left: 0, width: 0, height: 0, visible: false, animate: false,
  });
  const wrapRef = React.useRef<HTMLDivElement>(null);

  const handleOver = (e: React.MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-nav]");
    const wrap = wrapRef.current;
    if (!el || !wrap) return;
    const r = el.getBoundingClientRect();
    const w = wrap.getBoundingClientRect();
    setHl((prev) => ({
      top: r.top - w.top,
      left: r.left - w.left,
      width: r.width,
      height: r.height,
      visible: true,
      animate: prev.visible,
    }));
  };

  return (
    <div
      ref={wrapRef}
      className="relative space-y-1"
      onMouseOver={handleOver}
      onMouseLeave={() => setHl((p) => ({ ...p, visible: false }))}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute z-0 rounded-sm bg-sidebar-accent",
          "before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-primary",
          hl.animate
            ? "transition-[top,left,width,height,opacity] duration-300 ease-out"
            : "transition-opacity duration-200",
          hl.visible ? "opacity-100" : "opacity-0",
        )}
        style={{ top: hl.top, left: hl.left, width: hl.width, height: hl.height }}
      />
      {groups.map((group, groupIdx) => {
        /* ---------- Shadharon group (folder na) ---------- */
        if (!group.collapsible) {
          return (
            <div key={`group-${groupIdx}`} className="pb-3">
              {group.label && !isCollapsed && (
                <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/55">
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
                        data-nav=""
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
                                  ? "bg-primary text-primary-foreground"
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
                    data-nav=""
                    className={cn(
                      "group/nav gap-2.5 rounded-sm font-medium text-sidebar-foreground transition-all duration-300",
                      "hover:text-sidebar-accent-foreground",
                      hasActiveChild && !isOpen && "bg-sidebar-accent/70",
                    )}
                  >
                    <NavIcon
                      name={group.icon}
                      colorClass={group.iconColor}
                      fallback={Folder}
                    />
                    <span className="flex-1 truncate">{group.label}</span>
                    <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-sidebar-foreground/70 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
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
                            data-nav=""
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
                                small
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
