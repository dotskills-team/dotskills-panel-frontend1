"use client";

import type { ReactNode } from "react";

import { useCan } from "@/hooks/auth/useCan";

interface KpiAccessGuardProps {
  children: ReactNode;
}

/**
 * Client-side guard for the review pages: everyone holding `kpi-report:view`
 * (seeded to SUPER_ADMIN, ADMIN, MANAGER and MARKETING_SALES_LEAD — the old
 * isKpiAdmin ∪ isMarketingSalesLead set).
 * This only decides what is rendered. The backend enforces the same rules on
 * every endpoint.
 */
export function KpiAccessGuard({ children }: KpiAccessGuardProps) {
  const allowed = useCan("kpi-report:view");

  if (!allowed) {
    return (
      <div className="py-24 text-center">
        <p className="text-lg font-semibold">You do not have access to this page.</p>
      </div>
    );
  }

  return <>{children}</>;
}
