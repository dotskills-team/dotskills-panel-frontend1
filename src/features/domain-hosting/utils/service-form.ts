import { addMonths, format, parseISO } from "date-fns";

import type { AccountOwner, DomainRecord, HostingRecord } from "@/types/domain-hosting.types";
import { toAmount, toDateInput, toIsoDate } from "./domain-hosting.payload";

/** State of the Domain or Hosting section of the form. Numbers stay strings while typing. */
export interface ServiceValues {
  domainName: string;
  provider: string;
  accountOwner: AccountOwner;
  email: string;
  password: string;
  panelLink: string;
  currency: string;
  price: string;
  vat: string;
  renewalPrice: string;
  startDate: string;
  termMonths: string;
  renewDate: string;
}

export const TERM_OPTIONS = [
  { value: "1", label: "1 month" },
  { value: "3", label: "3 months" },
  { value: "6", label: "6 months" },
  { value: "12", label: "1 year" },
  { value: "24", label: "2 years" },
  { value: "36", label: "3 years" },
  { value: "60", label: "5 years" },
];

export const emptyService = (): ServiceValues => ({
  domainName: "",
  provider: "",
  accountOwner: "company",
  email: "",
  password: "",
  panelLink: "",
  currency: "BDT",
  price: "",
  vat: "",
  renewalPrice: "",
  startDate: format(new Date(), "yyyy-MM-dd"),
  termMonths: "12",
  renewDate: format(addMonths(new Date(), 12), "yyyy-MM-dd"),
});

/** Renew date = start date + duration. */
export const renewDateFor = (startDate: string, termMonths: string): string =>
  startDate && termMonths ? format(addMonths(parseISO(startDate), Number(termMonths)), "yyyy-MM-dd") : "";

const money = (value?: number) => (value ? String(value) : "");

const shared = (record: DomainRecord | HostingRecord) => ({
  accountOwner: record.accountOwner ?? "company",
  currency: record.currency && record.currency.length >= 3 ? record.currency : "BDT",
  price: money(record.purchasePrice),
  vat: money(record.vat),
  renewalPrice: money(record.renewalPrice),
  startDate: toDateInput(record.purchaseDate),
  termMonths: record.termMonths ? String(record.termMonths) : "",
  renewDate: toDateInput(record.expiryDate),
  password: "",
});

export const domainValues = (record: DomainRecord): ServiceValues => ({
  ...shared(record),
  domainName: record.domainName,
  provider: record.registrar ?? "",
  email: record.credentials?.username ?? "",
  panelLink: record.credentials?.loginUrl ?? "",
});

export const hostingValues = (record: HostingRecord): ServiceValues => ({
  ...shared(record),
  domainName: "",
  provider: record.provider ?? "",
  email: record.credentials?.[0]?.username ?? "",
  panelLink: record.credentials?.[0]?.loginUrl || record.controlPanelUrl || "",
});

const DOMAIN_NAME = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

/** True when anything was typed; the prefilled dates and choices do not count. */
export const hasContent = (v: ServiceValues): boolean =>
  [v.domainName, v.provider, v.email, v.password, v.panelLink, v.price, v.vat, v.renewalPrice].some((x) => x.trim());

/** Returns the first problem in a section, or null. */
export const serviceError = (kind: "domain" | "hosting", v: ServiceValues): string | null => {
  const title = kind === "domain" ? "Domain" : "Hosting";
  const name = v.domainName.trim();
  if (kind === "domain" && name && !DOMAIN_NAME.test(name)) return "Enter a valid domain, e.g. example.com";
  if (v.startDate && v.renewDate && v.renewDate < v.startDate) return `${title}: renew date cannot be before the start date`;
  const amounts = [v.price, v.vat, v.renewalPrice];
  if (amounts.some((a) => a.trim() && !(Number(a) >= 0))) return `${title}: enter valid amounts (0 or more)`;
  return null;
};

const sharedPayload = (v: ServiceValues) => ({
  accountOwner: v.accountOwner,
  currency: v.currency,
  purchasePrice: toAmount(v.price) ?? 0,
  vat: toAmount(v.vat) ?? 0,
  renewalPrice: toAmount(v.renewalPrice) ?? 0,
  purchaseDate: toIsoDate(v.startDate),
  expiryDate: toIsoDate(v.renewDate),
  termMonths: v.termMonths ? Number(v.termMonths) : null,
});

/** `withAccess` is false when the user may not see the stored logins, so they are left alone. */
export const domainPayload = (v: ServiceValues, withAccess: boolean) => ({
  ...sharedPayload(v),
  domainName: v.domainName.trim().toLowerCase(),
  registrar: v.provider.trim(),
  ...(withAccess
    ? {
        credentials: {
          username: v.email.trim(),
          loginUrl: v.panelLink.trim(),
          // Empty keeps the stored password.
          ...(v.password ? { password: v.password } : {}),
        },
      }
    : {}),
});

export const hostingPayload = (v: ServiceValues, withAccess: boolean, record?: HostingRecord) => {
  const [first, ...others] = record?.credentials ?? [];
  const keep = (row: NonNullable<HostingRecord["credentials"]>[number]) => ({
    _id: row._id,
    label: row.label,
    loginUrl: row.loginUrl ?? "",
    username: row.username ?? "",
    port: row.port ?? null,
    note: row.note ?? "",
  });
  const hasAccess = Boolean(first || v.email.trim() || v.panelLink.trim() || v.password);
  const panel = {
    ...(first ? keep(first) : { label: "Panel account" }),
    username: v.email.trim(),
    loginUrl: v.panelLink.trim(),
    ...(v.password ? { password: v.password } : {}),
  };

  return {
    ...sharedPayload(v),
    provider: v.provider.trim(),
    ...(withAccess
      ? { controlPanelUrl: v.panelLink.trim(), credentials: hasAccess ? [panel, ...others.map(keep)] : [] }
      : {}),
  };
};

/** Price, VAT and renewal price added up per currency. Cancelled services are left out. */
export const priceTotals = (records: (DomainRecord | HostingRecord)[]) => {
  const totals: Record<string, { price: number; vat: number; renewal: number }> = {};
  for (const record of records) {
    if (record.status === "cancelled") continue;
    const sum = (totals[record.currency] ??= { price: 0, vat: 0, renewal: 0 });
    sum.price += record.purchasePrice ?? 0;
    sum.vat += record.vat ?? 0;
    sum.renewal += record.renewalPrice ?? 0;
  }
  return Object.entries(totals);
};
