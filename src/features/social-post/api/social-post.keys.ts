export const socialPostKeys = {
  all: ["social-posts"] as const,
  calendar: (from: string, to: string) => [...socialPostKeys.all, "calendar", from, to] as const,
  lists: () => [...socialPostKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) => [...socialPostKeys.lists(), filters] as const,
  details: () => [...socialPostKeys.all, "detail"] as const,
  detail: (id: string) => [...socialPostKeys.details(), id] as const,
  reports: () => [...socialPostKeys.all, "reports"] as const,
  report: (filters: Record<string, unknown>) => [...socialPostKeys.reports(), filters] as const,
  specialDays: () => [...socialPostKeys.all, "special-days"] as const,
};
