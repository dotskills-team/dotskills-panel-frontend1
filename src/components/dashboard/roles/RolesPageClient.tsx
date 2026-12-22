"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Plus, ShieldCheck, Trash2 } from "lucide-react";

import {
  useCreateRole,
  useDeleteRole,
  useRoleCatalog,
  useRoles,
  useUpdateRole,
} from "@/features/roles/hooks";
import { createRoleSchema } from "@/features/roles/schemas/role.schema";
import type {
  CatalogResource,
  RoleRecord,
} from "@/features/roles/api/role.api";
import { useCurrentUser } from "@/hooks/auth/useCurrentUser";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

interface Draft {
  name: string;
  label: string;
  description: string;
  permissions: string[];
}

/**
 * Roles & Permissions page (Super Admin): pick a role on the left, edit its
 * identity + Resource × Action permission grid on the right.
 *
 * Access: `role:view` (seeded to SUPER_ADMIN only) — the backend enforces the
 * same on every /role endpoint.
 */
export function RolesPageClient() {
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const has = (permission: string) =>
    Boolean(currentUser?.permissions?.includes(permission));
  const canView = has("role:view");
  const canCreateRole = has("role:create");
  const canUpdateRole = has("role:update");
  const canDeleteRole = has("role:delete");
  const isSuperAdmin = currentUser?.role === "SUPER_ADMIN";
  // Role management can be delegated, but nobody can hand out a permission
  // they do not hold themselves (the server enforces the same rule).
  const canGrant = (permission: string) => isSuperAdmin || has(permission);

  const { data: rolesResponse, isLoading: rolesLoading } = useRoles({
    enabled: canView,
  });
  const { data: catalogResponse, isLoading: catalogLoading } = useRoleCatalog({
    enabled: canView,
  });

  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();

  const roles = useMemo(() => rolesResponse?.data ?? [], [rolesResponse]);
  const resources = useMemo(
    () => catalogResponse?.data.resources ?? [],
    [catalogResponse],
  );
  const totalPermissions = catalogResponse?.data.permissions.length ?? 0;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [pendingSelectId, setPendingSelectId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RoleRecord | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newRole, setNewRole] = useState({ name: "", label: "", description: "" });
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});

  const selectedRole = roles.find((role) => role._id === selectedId) ?? null;
  // The Super Admin role is fixed: it always holds every permission and nobody,
  // Super Admins included, can edit it (the server refuses too).
  const isSuperAdminRole = selectedRole?.name === "SUPER_ADMIN";
  const readOnly = !canUpdateRole || isSuperAdminRole;

  // Load the edit form whenever the selection changes (and after a save, when
  // the refetched list brings the fresh document). Unsaved edits are discarded
  // on purpose — switching roles asks for confirmation first (see below).
  useEffect(() => {
    const role = roles.find((r) => r._id === selectedId);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(
      role
        ? {
            name: role.name,
            label: role.label,
            description: role.description ?? "",
            permissions: [...role.permissions],
          }
        : null,
    );
  }, [selectedId, roles]);

  const dirty = useMemo(() => {
    if (!draft || !selectedRole) return false;
    const originalPerms = selectedRole.permissions;
    return (
      draft.name !== selectedRole.name ||
      draft.label !== selectedRole.label ||
      draft.description !== (selectedRole.description ?? "") ||
      draft.permissions.length !== originalPerms.length ||
      draft.permissions.some((permission) => !originalPerms.includes(permission))
    );
  }, [draft, selectedRole]);

  const requestSelect = (id: string) => {
    if (id === selectedId) return;
    if (dirty) {
      setPendingSelectId(id);
      return;
    }
    setSelectedId(id);
  };

  const togglePermission = (permission: string) => {
    if (readOnly) return;
    setDraft((current) => {
      if (!current) return current;
      if (!current.permissions.includes(permission) && !canGrant(permission)) {
        return current;
      }
      const permissions = current.permissions.includes(permission)
        ? current.permissions.filter((p) => p !== permission)
        : [...current.permissions, permission];
      return { ...current, permissions };
    });
  };

  const resourcePermissions = (resource: CatalogResource) =>
    resource.actions.map((action) => `${resource.resource}:${action.action}`);

  const allPermissionNames = useMemo(
    () =>
      resources.flatMap((resource) =>
        resource.actions.map((action) => `${resource.resource}:${action.action}`),
      ),
    [resources],
  );

  const toggleResourceAll = (resource: CatalogResource) => {
    if (readOnly) return;
    setDraft((current) => {
      if (!current) return current;
      const permissions = resourcePermissions(resource).filter(
        (p) => current.permissions.includes(p) || canGrant(p),
      );
      const allOn = permissions.every((p) => current.permissions.includes(p));
      const permissionsSet = new Set(current.permissions);
      permissions.forEach((p) => (allOn ? permissionsSet.delete(p) : permissionsSet.add(p)));
      return { ...current, permissions: [...permissionsSet] };
    });
  };

  const setAllPermissions = (on: boolean) => {
    if (readOnly) return;
    setDraft((current) => {
      if (!current) return current;
      if (on) {
        const grantable = allPermissionNames.filter(
          (p) => current.permissions.includes(p) || canGrant(p),
        );
        return { ...current, permissions: grantable };
      }
      // Removing permissions is always allowed.
      return { ...current, permissions: [] };
    });
  };

  const handleSave = async () => {
    if (!draft || !selectedRole) return;
    await updateRole.mutateAsync({
      id: selectedRole._id,
      payload: {
        name: draft.name,
        label: draft.label,
        description: draft.description,
        permissions: draft.permissions,
      },
    });
  };

  const handleCreate = async () => {
    const parsed = createRoleSchema.safeParse(newRole);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] ?? "form");
        if (!errors[key]) errors[key] = issue.message;
      });
      setCreateErrors(errors);
      return;
    }

    setCreateErrors({});
    const created = await createRole.mutateAsync({
      name: parsed.data.name,
      label: parsed.data.label,
      description: parsed.data.description || undefined,
      // permissions omitted on purpose: the server starts a new role with the
      // self-service pages, which are then adjusted in the grid
    });

    const createdRole = created.data;
    setCreateOpen(false);
    setNewRole({ name: "", label: "", description: "" });
    // Select the new role so permissions can be granted right away.
    setSelectedId(createdRole._id);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteRole.mutateAsync(deleteTarget._id);
    if (deleteTarget._id === selectedId) setSelectedId(null);
    setDeleteTarget(null);
  };

  /* ------------------------------- guard ---------------------------------- */

  if (userLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!currentUser) return null;

  if (!canView) {
    return (
      <div className="py-24 text-center">
        <p className="text-lg font-semibold">You do not have access to this page.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Ask a Super Admin for the role management permission.
        </p>
      </div>
    );
  }

  const loading = rolesLoading || catalogLoading;

  return (
    <div className="space-y-6">
      {/* ------------------------------ header ------------------------------- */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Roles &amp; Permissions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Control what each role can see and do. Changes apply to users with that
          role immediately.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <Skeleton className="h-[560px] rounded-xl" />
          <Skeleton className="h-[560px] rounded-xl" />
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          {/* --------------------------- roles list --------------------------- */}
          <div className="rounded-xl border bg-card">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold">Roles</h2>
                <Badge variant="secondary">{roles.length}</Badge>
              </div>
              {canCreateRole && (
                <Button
                  size="sm"
                  className="gap-1.5"
                  onClick={() => setCreateOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  New
                </Button>
              )}
            </div>

            <div className="flex flex-col gap-1.5 p-2">
              {roles.map((role) => {
                const isSelected = role._id === selectedId;
                return (
                  <button
                    key={role._id}
                    type="button"
                    onClick={() => requestSelect(role._id)}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      isSelected
                        ? "border-primary/60 bg-primary/5"
                        : "border-transparent hover:border-border hover:bg-accent/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-sm font-medium">
                        <ShieldCheck
                          className={`h-3.5 w-3.5 ${
                            role.isSystem ? "text-emerald-500" : "text-muted-foreground"
                          }`}
                        />
                        {role.label}
                      </span>
                      {role.isSystem && (
                        <Badge variant="secondary">System</Badge>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {role.description ? `${role.description} · ` : ""}
                      {role.permissions.length} permissions
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ---------------------------- edit panel --------------------------- */}
          <div className="rounded-xl border bg-card">
            {!selectedRole || !draft ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center gap-2 p-8 text-center">
                <ShieldCheck className="h-8 w-8 text-muted-foreground/60" />
                <p className="text-sm font-medium">
                  Select a role on the left to edit its permissions.
                </p>
                <p className="text-xs text-muted-foreground">
                  {roles.length} roles available
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
                  <div>
                    <h2 className="font-semibold">Edit {selectedRole.label}</h2>
                    <p className="text-xs text-muted-foreground">
                      {draft.permissions.length} of {totalPermissions} permissions
                      selected
                    </p>
                    {isSuperAdminRole && (
                      <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                        The Super Admin role always has every permission and cannot be
                        edited.
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {!selectedRole.isSystem && canDeleteRole && (
                      <Button
                        variant="destructive"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => setDeleteTarget(selectedRole)}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    )}
                    <Button
                      size="sm"
                      disabled={readOnly || !dirty || updateRole.isPending}
                      onClick={handleSave}
                      className="gap-1.5"
                    >
                      {updateRole.isPending && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      Save changes
                    </Button>
                  </div>
                </div>

                <div className="space-y-6 p-5">
                  {/* ------------------------ identity ------------------------ */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="role-name">Name</Label>
                      <Input
                        id="role-name"
                        value={draft.name}
                        disabled={readOnly || selectedRole.isSystem}
                        onChange={(e) =>
                          setDraft({ ...draft, name: e.target.value })
                        }
                        placeholder="CONTENT_EDITOR"
                      />
                      {selectedRole.isSystem ? (
                        <p className="text-xs text-muted-foreground">
                          System roles cannot be renamed.
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          Uppercase letters, numbers and underscores.
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="role-label">Display label</Label>
                      <Input
                        id="role-label"
                        disabled={readOnly}
                        value={draft.label}
                        onChange={(e) =>
                          setDraft({ ...draft, label: e.target.value })
                        }
                        placeholder="Content Editor"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="role-description">Description</Label>
                      <Textarea
                        id="role-description"
                        disabled={readOnly}
                        value={draft.description}
                        onChange={(e) =>
                          setDraft({ ...draft, description: e.target.value })
                        }
                        placeholder="What this role is for (optional)"
                        rows={2}
                        maxLength={200}
                      />
                    </div>
                  </div>

                  {/* --------------------- permission grid --------------------- */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Label>Permissions</Label>
                      <div className="flex items-center gap-3 text-xs">
                        <button
                          type="button"
                          disabled={readOnly}
                          className="text-primary hover:underline disabled:opacity-50 disabled:no-underline"
                          onClick={() => setAllPermissions(true)}
                        >
                          Select all
                        </button>
                        <button
                          type="button"
                          disabled={readOnly}
                          className="text-muted-foreground hover:underline disabled:opacity-50 disabled:no-underline"
                          onClick={() => setAllPermissions(false)}
                        >
                          Clear all
                        </button>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-lg border">
                      <div className="flex items-center gap-4 border-b bg-muted/40 px-4 py-2 text-xs font-medium text-muted-foreground">
                        <span className="w-32 shrink-0">Resource</span>
                        <span className="flex-1">Actions</span>
                        <span className="shrink-0">All</span>
                      </div>

                      {resources.map((resource) => {
                        const permissions = resourcePermissions(resource);
                        const checkedCount = permissions.filter((p) =>
                          draft.permissions.includes(p),
                        ).length;
                        const rowState =
                          checkedCount === 0
                            ? false
                            : checkedCount === permissions.length
                              ? true
                              : "indeterminate";

                        return (
                          <div
                            key={resource.resource}
                            className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3 last:border-b-0"
                          >
                            <span className="w-32 shrink-0 text-sm font-medium">
                              {resource.label}
                            </span>

                            <div className="flex flex-1 flex-wrap items-center gap-x-5 gap-y-2">
                              {resource.actions.map((action) => {
                                const permission = `${resource.resource}:${action.action}`;
                                const checked = draft.permissions.includes(permission);
                                return (
                                  <label
                                    key={permission}
                                    className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground"
                                  >
                                    <Checkbox
                                      checked={checked}
                                      disabled={
                                        readOnly || (!checked && !canGrant(permission))
                                      }
                                      onCheckedChange={() =>
                                        togglePermission(permission)
                                      }
                                    />
                                    {action.label}
                                  </label>
                                );
                              })}
                            </div>

                            <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                              <Checkbox
                                checked={rowState}
                                disabled={readOnly}
                                onCheckedChange={() => toggleResourceAll(resource)}
                              />
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* --------------------------- create dialog ---------------------------- */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New role</DialogTitle>
            <DialogDescription>
              Create a custom role, then grant it permissions in the grid.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-role-name">Name</Label>
              <Input
                id="new-role-name"
                value={newRole.name}
                onChange={(e) =>
                  setNewRole({ ...newRole, name: e.target.value.toUpperCase() })
                }
                placeholder="CONTENT_EDITOR"
                autoFocus
              />
              {createErrors.name && (
                <p className="text-xs text-destructive">{createErrors.name}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="new-role-label">Display label</Label>
              <Input
                id="new-role-label"
                value={newRole.label}
                onChange={(e) =>
                  setNewRole({ ...newRole, label: e.target.value })
                }
                placeholder="Content Editor"
              />
              {createErrors.label && (
                <p className="text-xs text-destructive">{createErrors.label}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="new-role-description">Description</Label>
              <Textarea
                id="new-role-description"
                value={newRole.description}
                onChange={(e) =>
                  setNewRole({ ...newRole, description: e.target.value })
                }
                placeholder="What this role is for (optional)"
                rows={2}
                maxLength={200}
              />
              {createErrors.description && (
                <p className="text-xs text-destructive">
                  {createErrors.description}
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createRole.isPending}
              className="gap-1.5"
            >
              {createRole.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Create role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --------------------------- confirm dialogs -------------------------- */}
      <ConfirmDialog
        open={pendingSelectId !== null}
        onOpenChange={(open) => !open && setPendingSelectId(null)}
        title="Discard unsaved changes?"
        description="You have unsaved permission changes for this role. Switching roles will discard them."
        confirmText="Discard & switch"
        variant="destructive"
        onConfirm={() => {
          if (pendingSelectId) setSelectedId(pendingSelectId);
          setPendingSelectId(null);
        }}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete role "${deleteTarget?.label ?? ""}"?`}
        description="Users with this role must be reassigned first. This can be done by deleting the role only when no user holds it."
        confirmText="Delete"
        variant="destructive"
        isLoading={deleteRole.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
