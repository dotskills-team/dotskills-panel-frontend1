import {
  LayoutDashboard,
  Users,
  Settings,
  BarChart3,
  FileText,
  Lock,
  Zap,
  BookOpen,
  Shield,
} from "lucide-react";
import { TakaIcon } from "@/components/shared/TakaIcon";

export type Permission = string;

export type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "MANAGER"
  | "DEVELOPER"
  | "DESIGNER"
  | "SALES_MARKETING"
  | "MARKETING_SALES_LEAD"
  | "VIDEO_EDITOR"
  | "STAFF";

export type PageAccess =
  | "dashboard"
  | "team-management"
  | "roles-permissions"
  | "analytics"
  | "settings"
  | "documentation"
  | "api-keys"
  | "my-assigned-projects"
  | "my-salaries"
  | "my-commissions"
  | "commissions"
  | "integrations"
  | "automation"
  | "billing"
  | "security"
  | "team-salary"
  | "kpi"
  | "my-kpi"
  | "kpi-reports"
  | "kpi-summary"
  | "clients-management"
  | "project-management"
  | "manager-project-management"
  | "category-management"
  | "blogs"
  | "staff-management"
  | "customer-management"
  | "my-customers"
  | "leads"
  | "financial"
  | "expense"
  | "expenseCategory"
  | "fundTransfer"
  | "payments"
  | "my-accounts"
  | "my-expenses"
  | "domain-hosting"
  | "leave"
  | "attendance"
  | "social-posts";

export interface Page {
  id: PageAccess;
  label: string;
  icon: React.ReactNode;
  description?: string;
}

export const availablePages: Page[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
    description: "Main dashboard overview",
  },
  {
    id: "team-management",
    label: "Team Management",
    icon: <Users className="h-4 w-4" />,
    description: "Manage team members",
  },
  {
    id: "team-salary",
    label: "Team Salary",
    icon: <Users className="h-4 w-4" />,
    description: "Manage team salary of members",
  },
  {
    id: "kpi",
    label: "KPI Management",
    icon: <Users className="h-4 w-4" />,
    description: "Monthly targets and achievement",
  },
  {
    id: "my-kpi",
    label: "My KPI",
    icon: <Users className="h-4 w-4" />,
    description: "My monthly targets and report",
  },
  {
    id: "kpi-reports",
    label: "KPI Reports",
    icon: <Users className="h-4 w-4" />,
    description: "Review monthly reports",
  },
  {
    id: "kpi-summary",
    label: "Team Summary",
    icon: <Users className="h-4 w-4" />,
    description: "Team targets and achievement",
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: <BarChart3 className="h-4 w-4" />,
    description: "View analytics",
  },
  {
    id: "settings",
    label: "Settings",
    icon: <Settings className="h-4 w-4" />,
    description: "Configure settings",
  },
  {
    id: "documentation",
    label: "Documentation",
    icon: <FileText className="h-4 w-4" />,
    description: "API documentation",
  },
  {
    id: "api-keys",
    label: "API Keys",
    icon: <Lock className="h-4 w-4" />,
    description: "Manage API keys",
  },
   {
    id: "my-assigned-projects",
    label: "My Assigned Projects",
    icon: <FileText className="h-4 w-4" />,
    description: "View your assigned projects",
  },
     {
    id: "manager-project-management",
    label: "Manager Project Management",
    icon: <FileText className="h-4 w-4" />,
    description: "Manage projects as a manager",
  },
  {
    id: "my-salaries",
    label: "My Salaries",
    icon: <TakaIcon className="h-4 w-4" />,
    description: "View your salary information",
  },
  {
    id: "integrations",
    label: "Integrations",
    icon: <Zap className="h-4 w-4" />,
    description: "Third-party integrations",
  },
  {
    id: "automation",
    label: "Automation",
    icon: <BookOpen className="h-4 w-4" />,
    description: "Workflow automation",
  },
  {
    id: "billing",
    label: "Billing",
    icon: <FileText className="h-4 w-4" />,
    description: "Billing & subscriptions",
  },
  {
    id: "security",
    label: "Security",
    icon: <Shield className="h-4 w-4" />,
    description: "Security settings",
  },
  // Legacy pages for backward compatibility
  
  {
    id: "category-management",
    label: "Category Management",
    icon: <FileText className="h-4 w-4" />,
  },
  {
    id: "blogs",
    label: "Blogs",
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    id: "staff-management",
    label: "Staff Management",
    icon: <Users className="h-4 w-4" />,
  },
  {
    id: "customer-management",
    label: "Customer Management",
    icon: <Users className="h-4 w-4" />,
  },
  {
    id: "my-customers",
    label: "My Customers",
    icon: <Users className="h-4 w-4" />,
  },
  
  {
    id: "leads",
    label: "Leads",
    icon: <Users className="h-4 w-4" />,
  },
  
  {
    id: "financial",
    label: "Financial",
    icon: <FileText className="h-4 w-4" />,
  },
  {
    id: "expense",
    label: "Expense",
    icon: <FileText className="h-4 w-4" />,
  },
  {
    id: "expenseCategory",
    label: "Expense Category",
    icon: <Settings className="h-4 w-4" />,
  },
];

export const defaultRolePermissions: Record<UserRole, PageAccess[]> = {
  SUPER_ADMIN: availablePages.map((p) => p.id),
  ADMIN: availablePages.map((p) => p.id),
  MANAGER: [
    "dashboard", "my-assigned-projects",
    "team-management",
    "analytics",
    "settings",
    "customer-management",
    "my-salaries",
    "manager-project-management",
    "kpi",
    "kpi-reports",
    "kpi-summary",
  ],
  DEVELOPER: [
    "dashboard",
    "api-keys",
    "my-assigned-projects",
    "my-salaries",
    "documentation",
    "integrations",
    "automation",
  ],
  DESIGNER: ["dashboard", "my-assigned-projects", "documentation"],
  VIDEO_EDITOR: ["dashboard", "my-assigned-projects", "documentation"],
  SALES_MARKETING: [
    "dashboard", "my-assigned-projects",
    "my-kpi",
    "analytics",
    "blogs",
    "customer-management",
    "my-salaries"
  ],
  MARKETING_SALES_LEAD: [
    "dashboard", "my-assigned-projects",
    "kpi",
    "kpi-reports",
    "kpi-summary",
    "my-kpi",
    "analytics",
    "blogs",
    "customer-management",
    "my-salaries"
  ],
  STAFF: ["dashboard", "my-assigned-projects", "my-customers"],
};

export function hasPermission(
  permissions: Permission[] | undefined,
  permission: Permission,
): boolean {
  if (!permissions?.length) return false;

  return permissions.includes(permission);
}

export function hasAnyPermission(
  permissions: Permission[] | undefined,
  requiredPermissions: Permission[],
): boolean {
  if (!permissions?.length) return false;

  return requiredPermissions.some((permission) =>
    permissions.includes(permission),
  );
}

export function hasAllPermissions(
  permissions: Permission[] | undefined,
  requiredPermissions: Permission[],
): boolean {
  if (!permissions?.length) return false;

  return requiredPermissions.every((permission) =>
    permissions.includes(permission),
  );
}

export function isSuperAdmin(role?: string): boolean {
  return role === "SUPER_ADMIN";
}

export function isAdmin(role?: string): boolean {
  return role === "ADMIN";
}

export function isManager(role?: string): boolean {
  return role === "MANAGER";
}

export function canAccess({
  role,
  permissions,
  allowedRoles,
  requiredPermissions,
}: {
  role?: string;
  permissions?: Permission[];
  allowedRoles?: string[];
  requiredPermissions?: Permission[];
}): boolean {
  if (role === "SUPER_ADMIN") {
    return true;
  }

  if (
    allowedRoles?.length &&
    role &&
    allowedRoles.includes(role)
  ) {
    return true;
  }

  if (
    requiredPermissions?.length &&
    permissions?.length
  ) {
    return hasAllPermissions(
      permissions,
      requiredPermissions,
    );
  }

  return false;
}

export function isOwner(
  ownerId?: string,
  currentUserId?: string,
): boolean {
  return (
    !!ownerId &&
    !!currentUserId &&
    ownerId === currentUserId
  );
}
