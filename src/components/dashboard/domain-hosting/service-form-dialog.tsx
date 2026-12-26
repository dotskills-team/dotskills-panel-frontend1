"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateRecords, useUpdateDomain, useUpdateHosting } from "@/features/domain-hosting/hooks/use-domain-hosting";
import {
  domainPayload,
  domainValues,
  emptyService,
  hasContent,
  hostingPayload,
  hostingValues,
  serviceError,
} from "@/features/domain-hosting/utils/service-form";
import { getErrorMessage } from "@/utils/getErrorMessage";
import type { ProjectOption, ServiceRow } from "@/types/domain-hosting.types";

import { Choice, Field, ServiceSection } from "./service-section";

interface ServiceFormDialogProps {
  onClose: () => void;
  /** Set to edit one domain or hosting record; omit to add new ones. */
  record?: ServiceRow | null;
  /** Start with the section for the other kind switched on. */
  addOther?: boolean;
  projects: ProjectOption[];
  projectsLoading: boolean;
  canSeeCredentials: boolean;
}

/** One form for the customer, the domain and the hosting. Mount it only while open. */
export function ServiceFormDialog({ onClose, record, addOther = false, projects, projectsLoading, canSeeCredentials }: ServiceFormDialogProps) {
  const isEdit = Boolean(record);
  const editing = record?.targetType;
  // Logins can always be typed for something new; changing saved ones needs permission to see them.
  const showAccess = (kind: "domain" | "hosting") => editing !== kind || canSeeCredentials;

  const [customerType, setCustomerType] = useState<"project" | "external">(
    record && !record.project && record.customer ? "external" : "project",
  );
  const [project, setProject] = useState(record?.project ?? "");
  const [customer, setCustomer] = useState({
    name: record?.customer?.name ?? "",
    phone: record?.customer?.phone ?? "",
    email: record?.customer?.email ?? "",
  });

  const [withDomain, setWithDomain] = useState(!record || addOther || record.targetType === "domain");
  const [withHosting, setWithHosting] = useState(!record || addOther || record.targetType === "hosting");
  const [domain, setDomain] = useState(() =>
    record?.targetType === "domain" ? domainValues(record) : emptyService(),
  );
  const [hosting, setHosting] = useState(() =>
    record?.targetType === "hosting" ? hostingValues(record) : emptyService(),
  );
  const [cancelled, setCancelled] = useState(record?.status === "cancelled");
  const [note, setNote] = useState("");

  const create = useCreateRecords();
  const updateDomain = useUpdateDomain();
  const updateHosting = useUpdateHosting();
  const saving = create.isPending || updateDomain.isPending || updateHosting.isPending;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();

    // A new section left untouched is skipped, so it does not create a blank record.
    const addDomain = withDomain && (editing === "domain" || hasContent(domain));
    const addHosting = withHosting && (editing === "hosting" || hasContent(hosting));

    const problem =
      (!addDomain && !addHosting ? "Fill in the domain or the hosting section" : null) ??
      (addDomain ? serviceError("domain", domain) : null) ??
      (addHosting ? serviceError("hosting", hosting) : null);
    if (problem) {
      toast.error(problem);
      return;
    }

    const owner =
      customerType === "project"
        ? { project: project || null, customer: null }
        : {
            project: null,
            customer: { name: customer.name.trim(), phone: customer.phone.trim(), email: customer.email.trim() },
          };
    const status = cancelled ? "cancelled" : record?.status === "cancelled" ? "active" : undefined;

    // Sections that are not the record being edited are saved as new records.
    const added = {
      ...(addDomain && editing !== "domain" ? { domain: domainPayload(domain, true) } : {}),
      ...(addHosting && editing !== "hosting" ? { hosting: hostingPayload(hosting, true) } : {}),
    };

    try {
      if (record?.targetType === "domain") {
        await updateDomain.mutateAsync({
          id: record._id,
          payload: { ...owner, ...domainPayload(domain, showAccess("domain")), ...(status ? { status } : {}) },
        });
      } else if (record?.targetType === "hosting") {
        await updateHosting.mutateAsync({
          id: record._id,
          payload: { ...owner, ...hostingPayload(hosting, showAccess("hosting"), record), ...(status ? { status } : {}) },
        });
      }
      if (Object.keys(added).length) {
        await create.mutateAsync({ ...owner, ...added, ...(note.trim() ? { note: note.trim() } : {}) });
      }
      toast.success("Saved successfully.");
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to save."));
    }
  };

  const section = (title: string, toggle: React.ReactNode, children: React.ReactNode) => (
    <section className="space-y-4 rounded-xl border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{title}</h3>
        {toggle}
      </div>
      {children}
    </section>
  );

  const include = (kind: "domain" | "hosting", label: string, checked: boolean, set: (value: boolean) => void) =>
    editing !== kind && (
      <div className="flex items-center gap-2">
        <Checkbox id={`with-${kind}`} checked={checked} onCheckedChange={(value) => set(value === true)} />
        <Label htmlFor={`with-${kind}`}>{label}</Label>
      </div>
    );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      {/* An accidental outside click must not throw away what was typed. */}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{isEdit ? `Edit ${record?.targetType}` : "Add domain & hosting"}</DialogTitle>
          <DialogDescription>Passwords are stored encrypted.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4" noValidate>
          {section(
            "1. Customer",
            null,
            <>
              <Choice
                label="Customer type"
                value={customerType}
                onChange={setCustomerType}
                options={[
                  { value: "project", label: "Our project" },
                  { value: "external", label: "Domain / hosting only" },
                ]}
              />
              {customerType === "project" ? (
                <Field label="Project" htmlFor="service-project">
                  <Select value={project} onValueChange={setProject} disabled={projectsLoading}>
                    <SelectTrigger id="service-project" className="w-full">
                      <SelectValue placeholder={projectsLoading ? "Loading projects..." : "Select project"} />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((p) => (
                        <SelectItem key={p._id} value={p._id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              ) : (
                <div className="grid gap-4 sm:grid-cols-3">
                  {(
                    [
                      ["name", "Customer / company name"],
                      ["phone", "Phone"],
                      ["email", "Email"],
                    ] as const
                  ).map(([key, label]) => (
                    <Field key={key} label={label} htmlFor={`customer-${key}`}>
                      <Input
                        id={`customer-${key}`}
                        value={customer[key]}
                        onChange={(e) => setCustomer({ ...customer, [key]: e.target.value })}
                      />
                    </Field>
                  ))}
                </div>
              )}
            </>,
          )}

          {section(
            "2. Domain",
            include("domain", "Add a domain", withDomain, setWithDomain),
            withDomain && (
              <ServiceSection
                kind="domain"
                values={domain}
                onChange={setDomain}
                showAccess={showAccess("domain")}
                hasPassword={record?.targetType === "domain" && record.credentials?.hasPassword}
              />
            ),
          )}

          {section(
            "3. Hosting",
            include("hosting", "Add hosting", withHosting, setWithHosting),
            withHosting && (
              <ServiceSection
                kind="hosting"
                values={hosting}
                onChange={setHosting}
                showAccess={showAccess("hosting")}
                hasPassword={record?.targetType === "hosting" && record.credentials?.[0]?.hasPassword}
              />
            ),
          )}

          {isEdit ? (
            <div className="flex items-center gap-2">
              <Checkbox id="service-cancelled" checked={cancelled} onCheckedChange={(v) => setCancelled(v === true)} />
              <Label htmlFor="service-cancelled">Service cancelled (no more reminders)</Label>
            </div>
          ) : (
            <Field label="Note" htmlFor="service-note">
              <Textarea id="service-note" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
