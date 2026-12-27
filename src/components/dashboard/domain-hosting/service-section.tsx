"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CURRENCY_OPTIONS } from "@/features/domain-hosting/constants/domain-hosting.constant";
import { renewDateFor, TERM_OPTIONS, type ServiceValues } from "@/features/domain-hosting/utils/service-form";

export function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

/** Buttons where exactly one is chosen. */
export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-lg border p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={`rounded-md px-3 py-1.5 text-sm ${value === option.value ? "bg-primary text-white" : "hover:bg-muted"}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

interface ServiceSectionProps {
  kind: "domain" | "hosting";
  /** Keeps input ids apart when a form has two sections of one kind. */
  idPrefix: string;
  values: ServiceValues;
  onChange: (values: ServiceValues) => void;
  /** Login fields are hidden from users who may not see stored logins. */
  showAccess: boolean;
  hasPassword?: boolean;
}

export function ServiceSection({ kind, idPrefix, values, onChange, showAccess, hasPassword }: ServiceSectionProps) {
  const set = (patch: Partial<ServiceValues>) => {
    const next = { ...values, ...patch };
    // Changing the start date or duration moves the renew date with it.
    if (("startDate" in patch || "termMonths" in patch) && next.startDate && next.termMonths) {
      next.renewDate = renewDateFor(next.startDate, next.termMonths);
    }
    onChange(next);
  };

  const input = (key: keyof ServiceValues, label: string, props: React.ComponentProps<"input"> = {}) => (
    <Field label={label} htmlFor={`${idPrefix}-${key}`}>
      <Input id={`${idPrefix}-${key}`} {...props} value={values[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </Field>
  );
  const amount = (key: "price" | "vat" | "renewalPrice", label: string) =>
    input(key, label, { inputMode: "decimal", placeholder: "0" });

  const currencies: string[] = [...CURRENCY_OPTIONS];
  if (!currencies.includes(values.currency)) currencies.push(values.currency);
  const terms = [...TERM_OPTIONS];
  if (values.termMonths && !terms.some((t) => t.value === values.termMonths)) {
    terms.push({ value: values.termMonths, label: `${values.termMonths} months` });
  }

  return (
    <div className="space-y-4">
      <Choice
        label={kind === "domain" ? "Domain account" : "Hosting account"}
        value={values.accountOwner}
        onChange={(accountOwner) => set({ accountOwner })}
        options={[
          { value: "company", label: kind === "domain" ? "Bought from our account" : "Our account / panel" },
          { value: "client", label: kind === "domain" ? "Client's account" : "Client's own account / panel" },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {kind === "domain" && input("domainName", "Domain name", { placeholder: "example.com" })}
        {input("provider", kind === "domain" ? "Domain provider" : "Hosting provider", {
          placeholder: kind === "domain" ? "Namecheap, GoDaddy..." : "Hostinger, DigitalOcean...",
        })}
      </div>

      {showAccess && (
        <div className="grid gap-4 sm:grid-cols-3">
          {input("email", "Login email / username", { autoComplete: "off" })}
          {input("password", "Password", {
            type: "password",
            autoComplete: "new-password",
            placeholder: hasPassword ? "Saved. Type to replace" : "",
          })}
          {input("panelLink", "Panel link", { placeholder: "https://" })}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Currency" htmlFor={`${idPrefix}-currency`}>
          <Select value={values.currency} onValueChange={(currency) => set({ currency })}>
            <SelectTrigger id={`${idPrefix}-currency`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {currencies.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        {amount("price", "Price")}
        {amount("vat", "VAT amount")}
        {amount("renewalPrice", "Renewal price")}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {input("startDate", "Start date", { type: "date" })}
        <Field label="Duration" htmlFor={`${idPrefix}-term`}>
          <Select value={values.termMonths} onValueChange={(termMonths) => set({ termMonths })}>
            <SelectTrigger id={`${idPrefix}-term`} className="w-full">
              <SelectValue placeholder="Not set" />
            </SelectTrigger>
            <SelectContent>
              {terms.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        {input("renewDate", "Renew date", { type: "date" })}
      </div>
    </div>
  );
}
