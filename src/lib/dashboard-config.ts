import { UserRole, PageAccess } from "./permissions";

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

/** Projects the logged-in staff member is assigned to, for every non-admin role. */
const MY_PROJECTS_ITEM: NavItem = {
  id: "my-assigned-projects",
  label: "My Assigned Projects",
  href: "/dashboard/my-assigned-projects",
  ...NAV_ICON.myAssignedProjects,
};

const ADMIN_ACCOUNTS_GROUP: NavGroup = {
  label: "Accounts",
  icon: "Wallet",
  iconColor: COLOR.emerald,
  collapsible: true,
  items: [
    {
      id: "expense",
      label: "All Expenses",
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
      id: "commissions",
      label: "Commissions",
      href: "/dashboard/commissions",
      description: "Staff commissions and payments",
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

const SOCIAL_POST_ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER", "VIDEO_EDITOR", "MARKETING_SALES_LEAD"];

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

const baseNavigationConfig: Record<UserRole, NavGroup[]> = {
  SUPER_ADMIN: [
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
  ],

  ADMIN: [
    {
      label: "Overview",
      icon: "LayoutDashboard",
      iconColor: COLOR.indigo,
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          href: "/dashboard",
          ...NAV_ICON.dashboard,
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
          id: "leads",
          label: "Leads",
          href: "/dashboard/leads",
          ...NAV_ICON.leads,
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
      ],
    },
    ADMIN_ACCOUNTS_GROUP,
    MY_FINANCE_GROUP,
  ],

  MANAGER: [
    {
      label: "Overview",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          href: "/dashboard",
          ...NAV_ICON.dashboard,
        },
        MY_PROJECTS_ITEM,
      ],
    },
    {
      label: "Operations",
      items: [
        {
          id: "leads",
          label: "Leads",
          href: "/dashboard/leads",
          ...NAV_ICON.leads,
        },
         
        {
          id: "clients-management",
          label: "Clients",
          href: "/dashboard/clients",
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
          id: "manager-project-management",
          label: "Projects",
          href: "/dashboard/manager-projects",
          ...NAV_ICON.managerProjectManagement,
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
        
      ],
    },
     {
      label: "My Account",
      items: [
        {
          id: "my-salaries",
          label: "My Salaries",
          href: "/dashboard/my-salaries",
          ...NAV_ICON.payments,
        },
      ],
    },
    MY_FINANCE_GROUP,
  ],

  DEVELOPER: [
    {
      label: "Development",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          href: "/dashboard",
          ...NAV_ICON.dashboard,
        },
        // {
        //   id: "api-keys",
        //   label: "API Keys",
        //   href: "/dashboard/api-keys",
        //   ...NAV_ICON.apiKeys,
        // },
         MY_PROJECTS_ITEM,
        {
          id: "domain-hosting",
          label: "Domain & Hosting",
          href: "/dashboard/domain-hosting",
          description: "Domain and hosting renewals",
          ...NAV_ICON.domainHosting,
        },
          {
          id: "my-salaries",
          label: "My Salaries",
          href: "/dashboard/my-salaries",
          ...NAV_ICON.payments,
        },
        // {
        //   id: "documentation",
        //   label: "Documentation",
        //   href: "/dashboard/documentation",
        //   ...NAV_ICON.documentation,
        // },
      ],
    },
    MY_FINANCE_GROUP,
  ],

  DESIGNER: [
    {
      label: "Design",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          href: "/dashboard",
          ...NAV_ICON.dashboard,
        },
        MY_PROJECTS_ITEM,
      ],
    },
    MY_FINANCE_GROUP,
  ],

  VIDEO_EDITOR: [
    {
      label: "Video",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          href: "/dashboard",
          ...NAV_ICON.dashboard,
        },
        MY_PROJECTS_ITEM,
      ],
    },
    MY_FINANCE_GROUP,
  ],

  SALES_MARKETING: [
    {
      label: "Sales & Marketing",
      items: [
         {
          id: "dashboard",
          label: "Dashboard",
          href: "/dashboard",
          ...NAV_ICON.dashboard,
        },
        MY_PROJECTS_ITEM,
        {
          id: "leads",
          label: "Leads",
          href: "/dashboard/leads",
          ...NAV_ICON.leads,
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
        {
          id: "clients-management",
          label: "Clients",
          href: "/dashboard/clients",
          ...NAV_ICON.clients,
        },
       
      ],
    },
    MY_FINANCE_GROUP,
  ],
  MARKETING_SALES_LEAD: [
    {
      label: "Marketing & Sales Lead",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          href: "/dashboard",
          ...NAV_ICON.dashboard,
        },
        MY_PROJECTS_ITEM,
        {
          id: "leads",
          label: "Leads",
          href: "/dashboard/leads",
          ...NAV_ICON.leads,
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
          id: "my-kpi",
          label: "My KPI",
          href: "/dashboard/my-kpi",
          description: "My monthly targets and report",
          ...NAV_ICON.myKpi,
        },
        {
          id: "my-salaries",
          label: "My Salaries",
          href: "/dashboard/my-salaries",
          ...NAV_ICON.payments,
        },
        {
          id: "clients-management",
          label: "Clients",
          href: "/dashboard/clients",
          ...NAV_ICON.clients,
        }
      ],
    },
    MY_FINANCE_GROUP,
  ],

  STAFF: [
    {
      label: "Quick Links",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          href: "/dashboard",
          ...NAV_ICON.dashboard,
        },
        MY_PROJECTS_ITEM,
        {
          id: "leads",
          label: "Leads",
          href: "/dashboard/leads",
          ...NAV_ICON.leads,
        },
        {
          id: "team-salary",
          label: "Team Salary",
          href: "/dashboard/team-salary",
          description: "Manage salary of team members",
          ...NAV_ICON.teamSalary,
        },
        {
          id: "clients-management",
          label: "Clients",
          href: "/dashboard/clients",
          ...NAV_ICON.clients,
        },
        
      ],
    },
    MY_FINANCE_GROUP,
  ],
};
export const navigationConfig: Record<UserRole, NavGroup[]> = Object.fromEntries(
  Object.entries(baseNavigationConfig).map(([role, groups]) => [
    role,
    // The social post calendar is managed by these five roles and lives under "Operations".
    SOCIAL_POST_ROLES.includes(role)
      ? withSocialPostItem([...groups, ATTENDANCE_LEAVE_GROUP])
      : [...groups, ATTENDANCE_LEAVE_GROUP],
  ]),
) as Record<UserRole, NavGroup[]>;
