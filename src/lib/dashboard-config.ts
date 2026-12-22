import type { PageAccess } from "./permissions";

export interface NavGroup {
  label: string;
  icon?: string; 
  iconColor?: string; 
  items: NavItem[];
  collapsible?: boolean;
}

export interface NavItem {
  id: PageAccess;
  label: string;
  href: string;
  icon?: string; 
  iconColor?: string; 
  badge?: string;
  description?: string;
}

export interface DashboardConfig {
  brand: {
    name: string;
    logo?: string;
  };
  sidebar: {
    width: number;
    collapsedWidth: number;
    theme: "light" | "dark" | "auto";
  };
  header: {
    height: number;
    sticky: boolean;
  };
  colors: {
    primary: string;
    accent: string;
    muted: string;
  };
}

export const dashboardConfig: DashboardConfig = {
  brand: {
    name: "DotSkills Panel",
  },
  sidebar: {
    width: 280,
    collapsedWidth: 80,
    theme: "auto",
  },
  header: {
    height: 64,
    sticky: true,
  },
  colors: {
    primary: "hsl(41 100% 50%)",
    accent: "hsl(41 100% 50%)",
    muted: "hsl(0 0% 64%)",
  },
};

/* ------------------------------------------------------------------ */
/* Icon colours (light / dark). Full class names so Tailwind detects   */
/* them.                                                               */
/* ------------------------------------------------------------------ */
const COLOR = {
  indigo: "text-indigo-600 dark:text-indigo-400",
  emerald: "text-emerald-600 dark:text-emerald-400",
  teal: "text-teal-600 dark:text-teal-400",
  sky: "text-sky-600 dark:text-sky-400",
  blue: "text-blue-600 dark:text-blue-400",
  violet: "text-violet-600 dark:text-violet-400",
  purple: "text-purple-600 dark:text-purple-400",
  amber: "text-amber-600 dark:text-amber-400",
  orange: "text-orange-600 dark:text-orange-400",
  rose: "text-rose-600 dark:text-rose-400",
  pink: "text-pink-600 dark:text-pink-400",
  cyan: "text-cyan-600 dark:text-cyan-400",
  slate: "text-slate-600 dark:text-slate-400",
} as const;

/* ------------------------------------------------------------------ */
/* Icon + colour for every menu item (reused across all roles)         */
/* ------------------------------------------------------------------ */
const NAV_ICON = {
  dashboard: { icon: "LayoutDashboard", iconColor: COLOR.indigo },
  leave: { icon: "CalendarDays", iconColor: COLOR.teal },
  attendance: { icon: "Clock", iconColor: COLOR.amber },

  // Accounts
  expenseCategory: { icon: "Tags", iconColor: COLOR.orange },
  expense: { icon: "Receipt", iconColor: COLOR.rose },
  financial: { icon: "Landmark", iconColor: COLOR.emerald },
  fundTransfer: { icon: "ArrowLeftRight", iconColor: COLOR.sky },
  payments: { icon: "CreditCard", iconColor: COLOR.violet },

  // Management
  team: { icon: "Users", iconColor: COLOR.blue },
  teamSalary: { icon: "Banknote", iconColor: COLOR.teal },
  kpi: { icon: "Gauge", iconColor: COLOR.violet },
  kpiReports: { icon: "ClipboardList", iconColor: COLOR.violet },
  kpiSummary: { icon: "BarChart3", iconColor: COLOR.violet },
  myKpi: { icon: "Target", iconColor: COLOR.violet },
  clients: { icon: "Building2", iconColor: COLOR.cyan },
  domainHosting: { icon: "Globe", iconColor: COLOR.sky },
  projects: { icon: "FolderKanban", iconColor: COLOR.purple },
  managerProjectManagement: { icon: "FolderKanban", iconColor: COLOR.purple },
  products: { icon: "Package", iconColor: COLOR.amber },

  // Operations
  leads: { icon: "Target", iconColor: COLOR.pink },
  orders: { icon: "ShoppingCart", iconColor: COLOR.orange },
  myOrders: { icon: "ClipboardList", iconColor: COLOR.amber },
  socialPosts: { icon: "Megaphone", iconColor: COLOR.rose },

  // System
  settings: { icon: "Settings", iconColor: COLOR.slate },
  security: { icon: "ShieldCheck", iconColor: COLOR.emerald },

  // Developer / Content
  apiKeys: { icon: "KeyRound", iconColor: COLOR.amber },
  myAssignedProjects: { icon: "Package", iconColor: COLOR.blue },
  mySalaries: { icon: "Wallet", iconColor: COLOR.emerald },
  myCommissions: { icon: "Banknote", iconColor: COLOR.violet },
  documentation: { icon: "BookOpen", iconColor: COLOR.sky },
  content: { icon: "PenSquare", iconColor: COLOR.violet },
} as const;

const MY_FINANCE_GROUP: NavGroup = {
  label: "Finance",
  icon: "Wallet",
  iconColor: COLOR.emerald,
  collapsible: true,
  items: [
    {
      id: "my-accounts",
      label: "Financial Accounts",
      href: "/dashboard/my-accounts",
      ...NAV_ICON.financial,
    },
    {
      id: "my-expenses",
      label: "Expenses",
      href: "/dashboard/my-expenses",
      ...NAV_ICON.expense,
    },
    {
      id: "my-commissions",
      label: "My Commissions",
      href: "/dashboard/my-commissions",
      description: "My project commissions",
      ...NAV_ICON.myCommissions,
    },
  ],
};


/** Every role can check in/out and request leave; manager and admin tabs are hidden inside the pages. */
const ATTENDANCE_LEAVE_GROUP: NavGroup = {
  label: "Attendance & Leave",
  icon: "Clock",
  iconColor: COLOR.amber,
  collapsible: true,
  items: [
    {
      id: "attendance",
      label: "Attendance",
      href: "/dashboard/attendance",
      description: "Check in, breaks and working hours",
      ...NAV_ICON.attendance,
    },
    {
      id: "leave",
      label: "Leave",
      href: "/dashboard/leave",
      description: "Leave requests, balance and approvals",
      ...NAV_ICON.leave,
    },
  ],
};

/** The social post calendar link — the five roles that manage it see it under "Operations". */
const SOCIAL_POST_ITEM: NavItem = {
  id: "social-posts",
  label: "Social Posts",
  href: "/dashboard/social-posts",
  description: "Daily post calendar, assets and reports",
  ...NAV_ICON.socialPosts,
};


/**
 * Put Social Posts inside an existing "Operations" group; roles without one
 * (admin, video editor, marketing lead) get a small Operations group holding it.
 */
const withSocialPostItem = (groups: NavGroup[]): NavGroup[] => {
  if (groups.some((g) => g.label === "Operations")) {
    return groups.map((g) =>
      g.label === "Operations" && !g.items.some((i) => i.id === "social-posts")
        ? { ...g, items: [...g.items, SOCIAL_POST_ITEM] }
        : g,
    );
  }
  return [
    ...groups,
    {
      label: "Operations",
      icon: "Briefcase",
      iconColor: COLOR.orange,
      collapsible: true,
      items: [SOCIAL_POST_ITEM],
    },
  ];
};

/** Base structure: every page the sidebar can ever link to (before the "My" group is added). */
const MASTER_NAV_BASE: NavGroup[] = [
    {
      label: "Overview",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          href: "/dashboard",
          description: "Main dashboard",
          ...NAV_ICON.dashboard,
        },
      ],
    },

    {
      label: "Accounts",
      icon: "Wallet",
      iconColor: COLOR.emerald,
      collapsible: true,
      items: [
        {
          id: "expenseCategory",
          label: "Expense-category",
          href: "/dashboard/expense-category",
          ...NAV_ICON.expenseCategory,
        },
        {
          id: "expense",
          label: "Expenses",
          href: "/dashboard/expenses",
          ...NAV_ICON.expense,
        },
        {
          id: "financial",
          label: "Financial-account",
          href: "/dashboard/financial-account",
          ...NAV_ICON.financial,
        },
        {
          id: "fundTransfer",
          label: "Fund Transfer",
          href: "/dashboard/fund-transfer",
          ...NAV_ICON.fundTransfer,
        },
        {
          id: "payments",
          label: "Payments",
          href: "/dashboard/payments",
          ...NAV_ICON.payments,
        },
        {
          id: "commissions",
          label: "Commissions",
          href: "/dashboard/commissions",
          description: "Staff commissions and payments",
          ...NAV_ICON.myCommissions,
        },
      ],
    },
    {
      label: "Management",
      icon: "Users",
      iconColor: COLOR.blue,
      collapsible: true,
      items: [
        {
          id: "team-management",
          label: "Team",
          href: "/dashboard/admin/users",
          description: "Manage team members",
          ...NAV_ICON.team,
        },
        {
          id: "roles-permissions",
          label: "Roles & Permissions",
          href: "/dashboard/admin/roles",
          description: "Role access and permissions",
          ...NAV_ICON.security,
        },
        {
          id: "team-salary",
          label: "Team Salary",
          href: "/dashboard/team-salary",
          description: "Manage salary of team members",
          ...NAV_ICON.teamSalary,
        },
        {
          id: "kpi",
          label: "KPI Management",
          href: "/dashboard/kpi",
          description: "Monthly targets and achievement",
          ...NAV_ICON.kpi,
        },
        {
          id: "kpi-reports",
          label: "KPI Reports",
          href: "/dashboard/kpi-reports",
          description: "Review monthly reports",
          ...NAV_ICON.kpiReports,
        },
        {
          id: "kpi-summary",
          label: "Team Summary",
          href: "/dashboard/kpi-summary",
          description: "Team targets and achievement",
          ...NAV_ICON.kpiSummary,
        },
        {
          id: "clients-management",
          label: "Clients",
          href: "/dashboard/admin/clients",
          ...NAV_ICON.clients,
        },
        {
          id: "domain-hosting",
          label: "Domain & Hosting",
          href: "/dashboard/domain-hosting",
          description: "Domain and hosting renewals",
          ...NAV_ICON.domainHosting,
        },
        {
          id: "project-management",
          label: "Projects",
          href: "/dashboard/project",
          ...NAV_ICON.projects,
        },
      ],
    },
    {
      label: "Operations",
      icon: "Briefcase",
      iconColor: COLOR.orange,
      collapsible: true,
      items: [
        {
          id: "leads",
          label: "Leads",
          href: "/dashboard/leads",
          ...NAV_ICON.leads,
        },
      ],
    },
    MY_FINANCE_GROUP,
];

/** "My" pages: self-service, shown to a role only when it holds the matching permission. */
const MY_GROUP: NavGroup = {
  label: "My",
  items: [
    {
      id: "my-assigned-projects",
      label: "My Assigned Projects",
      href: "/dashboard/my-assigned-projects",
      ...NAV_ICON.myAssignedProjects,
    },
    {
      id: "my-salaries",
      label: "My Salaries",
      href: "/dashboard/my-salaries",
      ...NAV_ICON.payments,
    },
    {
      id: "my-kpi",
      label: "My KPI",
      href: "/dashboard/my-kpi",
      description: "My monthly targets and report",
      ...NAV_ICON.myKpi,
    },
  ],
};

/**
 * The one master menu. Every role gets it filtered by its permissions, so
 * granting a permission on the Roles & Permissions page adds the page to the
 * sidebar and revoking it removes the page — no per-role menu lists.
 */
const MASTER_NAV: NavGroup[] = (() => {
  const [overview, ...rest] = withSocialPostItem([
    ...MASTER_NAV_BASE,
    ATTENDANCE_LEAVE_GROUP,
  ]);
  return [overview, MY_GROUP, ...rest];
})();

/* ------------------------------------------------------------------ */
/* Permission-keyed navigation                                         */
/* ------------------------------------------------------------------ */

/**
 * Nav item id → the permission that gates it (backend `permission.catalog.ts`).
 *
 * Items WITHOUT an entry (only the dashboard) are open to every signed-in
 * user. The self-service pages (own projects, accounts, expenses,
 * commissions, attendance, leave) have their own `*:my:*` permissions.
 *
 * The menu is fully derived from these permissions for every role, system
 * roles included. To show a new page for a role, grant the permission here.
 */
export const NAV_PERMISSION: Partial<Record<PageAccess, string | string[]>> = {
  // Accounts
  expenseCategory: "expense-category:view",
  expense: "expense:view:all",
  financial: "financial-account:view:all",
  fundTransfer: "fund-transfer:view",
  payments: "financial-account:view:all",
  commissions: "commission:view",
  // Management
  "team-management": "user:view",
  "roles-permissions": "role:view",
  "team-salary": "team-salary:view",
  // The KPI management page itself is gated by kpi-report:view (not kpi:view,
  // which sales members also hold for their own KPI).
  kpi: "kpi-report:view",
  "kpi-reports": "kpi-report:view",
  "kpi-summary": "kpi:team:view",
  "clients-management": "client:view",
  "domain-hosting": "domain-hosting:view",
  "project-management": "project:view",
  "manager-project-management": "project:view",
  // Operations
  leads: "lead:view",
  "social-posts": "social-post:create",
  // Self-service pages that are still permissioned
  "my-salaries": "team-salary:my:view",
  "my-kpi": "kpi:my:progress",
  // Self-service pages: they used to be open to everyone, now each one is a
  // permission that can be switched on or off per role.
  "my-assigned-projects": "project:my:view",
  "my-accounts": "financial-account:my:view",
  "my-expenses": "expense:my:manage",
  "my-commissions": "commission:my:view",
  // An array means "any of these" (the page serves both the person and their approvers).
  attendance: ["attendance:my:manage", "attendance:view"],
  leave: ["leave:my:manage", "leave:view:all", "leave:approve", "leave:create:staff"],
};

/**
 * Projects have two pages: the full one (with budget/payments) for roles that
 * hold `project:value:view`, and the manager one (no money) for the rest.
 */
const resolveItem = (item: NavItem, permissions: string[]): NavItem | null => {
  if (item.id === "project-management") {
    if (!permissions.includes("project:view")) return null;
    return permissions.includes("project:value:view")
      ? item
      : {
          ...item,
          id: "manager-project-management",
          href: "/dashboard/manager-projects",
        };
  }

  const required = NAV_PERMISSION[item.id];
  if (!required) return item;
  const anyOf = Array.isArray(required) ? required : [required];
  return anyOf.some((permission) => permissions.includes(permission)) ? item : null;
};

const filterGroupsByPermission = (
  groups: NavGroup[],
  permissions: string[],
): NavGroup[] =>
  groups
    .map((group) => {
      const items = group.items
        .map((item) => resolveItem(item, permissions))
        .filter((item): item is NavItem => item !== null);
      return items.length > 0 ? { ...group, items } : null;
    })
    .filter((group): group is NavGroup => group !== null);

/**
 * Sidebar groups for a user: the master menu filtered by the permissions of
 * their role (`user.permissions` from `GET /user/me`). Works the same for
 * system and custom roles. The Super Admin is not on payroll and has no
 * assigned projects or personal KPI, so the "My" group is left out for it
 * even though the permission bypass would otherwise unlock it.
 */
export const getNavGroups = (
  role: string,
  permissions: string[],
): NavGroup[] => {
  const base =
    role === "SUPER_ADMIN"
      ? MASTER_NAV.filter((group) => group.label !== "My")
      : MASTER_NAV;
  return filterGroupsByPermission(base, permissions);
};
