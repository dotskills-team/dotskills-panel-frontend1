"use client";

import type { ReactNode } from "react";

import { useCan } from "@/hooks/auth/useCan";

interface PermissionGuardProps {
  /** The permission required, e.g. "role:view". Omit to only require login. */
  permission?: string;
  children: ReactNode;
  /** Shown instead of `children` when the permission is missing. */
  fallback?: ReactNode;
}

const DEFAULT_FALLBACK = (
  <div className="py-24 text-center">
    <p className="text-lg font-semibold">You do not have access to this page.</p>
    <p className="mt-2 text-sm text-muted-foreground">
      Ask a Super Admin to grant the required permission for your role.
    </p>
  </div>
);

/**
 * Renders `children` only when the current user holds `permission`.
 * Client-side UX only — the backend enforces the same rule on every endpoint.
 */
export function PermissionGuard({ permission, children, fallback }: PermissionGuardProps) {
  const allowed = useCan(permission);

  if (!allowed) return <>{fallback ?? DEFAULT_FALLBACK}</>;

  return <>{children}</>;
}
