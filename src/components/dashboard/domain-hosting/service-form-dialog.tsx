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
  type ServiceValues,
} from "@/features/domain-hosting/utils/service-form";
import { getErrorMessage } from "@/utils/getErrorMessage";
import type { ProjectOption, ServiceItem, TargetType } from "@/types/domain-hosting.types";

import { Choice, Field, ServiceSection } from "./service-section";

interface ServiceFormDialogProps {
  onClose: () => void;
  /** Everything belonging to the customer being edited; omit to add a new one. */
  items?: ServiceItem[];
  /** Kind whose blank section starts switched on. */
  add?: TargetType;
  projects: ProjectOption[];
  projectsLoading: boolean;
  canSeeCredentials: boolean;
}

/** One domain or hosting block of the form; `record` is missing for a new one. */
interface Section {
  key: string;
  kind: TargetType;
  record?: ServiceItem;
  values: ServiceValues;
  include: boolean;
  cancelled: boolean;
}

const sectionsFor = (items: ServiceItem[], add?: TargetType): Section[] =>
  (["domain", "hosting"] as const).flatMap((kind): Section[] => {
    const own = items.filter((item) => item.targetType === kind);
    if (!own.length) {
      return [{ key: kind, kind, values: emptyService(), include: !items.length || add === kind, cancelled: false }];
    }
    return own.map((record) => ({
      key: record._id,
      kind,
      record,
      values: record.targetType === "domain" ? domainValues(record) : hostingValues(record),
      include: true,
      cancelled: record.status === "cancelled",
    }));
  });

/** One form for the customer, the domain and the hosting. Mount it only while open. */
export function ServiceFormDialog({ onClose, items = [], add, projects, projectsLoading, canSeeCredentials }: ServiceFormDialogProps) {
  const isEdit = items.length > 0;
  const first = items[0];
  // Logins can always be typed for something new; changing saved ones needs permission to see them.
  const showAccess = (section: Section) => !section.record || canSeeCredentials;

  const [customerType, setCustomerType] = useState<"project" | "external">(
    first && !first.project && first.customer ? "external" : "project",
  );
  const [project, setProject] = useState(first?.project ?? "");
  const [customer, setCustomer] = useState({
    name: first?.customer?.name ?? "",
    contactPerson: first?.customer?.contactPerson ?? "",
    phone: first?.customer?.phone ?? "",
    email: first?.customer?.email ?? "",
  });
  const [sections, setSections] = useState(() => sectionsFor(items, add));
  const [note, setNote] = useState("");

  const change = (key: string, patch: Partial<Section>) =>
    setSections((prev) => prev.map((section) => (section.key === key ? { ...section, ...patch } : section)));

  const create = useCreateRecords();
  const updateDomain = useUpdateDomain();
  const updateHosting = useUpdateHosting();
  const saving = create.isPending || updateDomain.isPending || updateHosting.isPending;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();

    // A new section left untouched is skipped, so it does not create a blank record.
    const used = sections.filter((section) => section.record || (section.include && hasContent(section.values)));
    const problem = used.length
      ? used.map((section) => serviceError(section.kind, section.values)).find(Boolean)
      : "Fill in the domain or the hosting section";
    if (problem) {
      toast.error(problem);
      return;
    }

    const owner =
      customerType === "project"
        ? { project: project || null, customer: null }
        : {
            project: null,
            customer: {
              name: customer.name.trim(),
              contactPerson: customer.contactPerson.trim(),
              phone: customer.phone.trim(),
              email: customer.email.trim(),
            },
          };

    const added: Record<string, unknown> = {};
    for (const section of used.filter((s) => !s.record)) {
      if (section.kind === "domain") added.domain = domainPayload(section.values, true);
      else {
        const domain = items.find((item) => item.targetType === "domain");
        added.hosting = {
          ...hostingPayload(section.values, true),
          // Keeps them in one row even without a project or customer name.
          ...(domain ? { linkedDomains: [domain._id] } : {}),
        };
      }
    }

    try {
      for (const section of used) {
        const { record, values, cancelled } = section;
        if (!record) continue;
        const status = cancelled ? "cancelled" : record.status === "cancelled" ? "active" : undefined;
        const shared = { ...owner, ...(status ? { status } : {}) };
        if (record.targetType === "domain") {
          await updateDomain.mutateAsync({ id: record._id, payload: { ...shared, ...domainPayload(values, showAccess(section)) } });
        } else {
          await updateHosting.mutateAsync({
            id: record._id,
            payload: { ...shared, ...hostingPayload(values, showAccess(section), record) },
          });
        }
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

  const block = (key: string, title: string, toggle: React.ReactNode, children: React.ReactNode) => (
    <section key={key} className="space-y-4 rounded-xl border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{title}</h3>
        {toggle}
      </div>
      {children}
    </section>
  );

  const check = (id: string, label: string, checked: boolean, set: (value: boolean) => void) => (
    <div className="flex items-center gap-2">
      <Checkbox id={id} checked={checked} onCheckedChange={(value) => set(value === true)} />
      <Label htmlFor={id}>{label}</Label>
    </div>
  );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      {/* An accidental outside click must not throw away what was typed. */}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit domain & hosting" : "Add domain & hosting"}</DialogTitle>
          <DialogDescription>Passwords are stored encrypted.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4" noValidate>
          {block(
            "customer",
            "Customer",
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
                <div className="grid gap-4 sm:grid-cols-2">
                  {(
                    [
                      ["name", "Customer / company name"],
                      ["contactPerson", "Client name"],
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

          {sections.map((section, index) => {
            const { key, kind, record } = section;
            const label = kind === "domain" ? "Domain" : "Hosting";
            const same = sections.filter((s) => s.kind === kind);
            return block(
              key,
              same.length > 1 ? `${label} ${same.indexOf(section) + 1}` : label,
              record
                ? check(`cancelled-${key}`, "Cancelled (no more reminders)", section.cancelled, (cancelled) => change(key, { cancelled }))
                : check(`with-${key}`, kind === "domain" ? "Add a domain" : "Add hosting", section.include, (include) => change(key, { include })),
              section.include && (
                <ServiceSection
                  kind={kind}
                  idPrefix={`${kind}-${index}`}
                  values={section.values}
                  onChange={(values) => change(key, { values })}
                  showAccess={showAccess(section)}
                  hasPassword={
                    record?.targetType === "domain"
                      ? record.credentials?.hasPassword
                      : record?.credentials?.[0]?.hasPassword
                  }
                />
              ),
            );
          })}

          {!isEdit && (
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
