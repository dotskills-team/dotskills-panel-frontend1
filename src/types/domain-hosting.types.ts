/* Types for the Domain & Hosting Manager module. Mirrors the backend responses. */

export type TargetType = "domain" | "hosting";

export type RenewalStatus =
  | "active"
  | "expiring_soon"
  | "expired"
  | "renewed"
  | "cancelled";

export type PaidBy = "company" | "client";

export type HostingType = "shared" | "vps" | "cloud" | "dedicated" | "other";

export type BillingCycle = "monthly" | "yearly" | "biennial";

export type ContactMethod = "phone" | "whatsapp" | "email" | "other";

export type LogAction = "client_contacted" | "renewed" | "reminder_sent" | "note";

/** Passwords are never returned in clear text: `password` is a mask, `hasPassword` says whether one is stored. */
export interface DomainCredentials {
  loginUrl?: string;
  username?: string;
  hasPassword?: boolean;
  password?: string;
  twoFactorNote?: string;
}

export type AccountOwner = "company" | "client";

export interface ServiceCustomer {
  name?: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
}

/** Fields both kinds of record share. */
interface ServiceFields {
  /** Null for a domain / hosting only customer. */
  project: string | null;
  customer?: ServiceCustomer | null;
  accountOwner?: AccountOwner;
  vat?: number;
  termMonths?: number | null;
  /** Project name, or the domain / hosting only customer. */
  customerName?: string;
  /** The person to talk to, from the client record or the typed customer. */
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  /** Contacted about the current renew date. */
  contacted?: boolean;
  contactedAt?: string | null;
  contactedByName?: string;
}

export interface DomainRecord extends ServiceFields {
  _id: string;
  client?: string | null;
  clientName: string;
  domainName: string;
  registrar?: string;
  registrarUrl?: string;
  purchaseDate?: string | null;
  expiryDate?: string | null;
  purchasePrice?: number;
  renewalPrice?: number;
  currency: string;
  paidBy: PaidBy;
  autoRenew: boolean;
  nameservers: string[];
  dnsNotes?: string;
  whoisPrivacy: boolean;
  /** Only present for admin roles. */
  credentials?: DomainCredentials;
  status: RenewalStatus;
  notes?: string;
  lastRenewedAt?: string | null;
  lastPaidAmount?: number;
  /** Whole calendar days until expiry. Negative = already expired. */
  daysLeft: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface HostingCredential {
  _id: string;
  label: string;
  loginUrl?: string;
  username?: string;
  hasPassword?: boolean;
  password?: string;
  port?: number | null;
  note?: string;
}

export interface LinkedDomain {
  _id: string;
  domainName: string;
  status: RenewalStatus;
  expiryDate: string;
}

export interface HostingRecord extends ServiceFields {
  _id: string;
  client?: string | null;
  clientName: string;
  linkedDomains: LinkedDomain[];
  hostingType: HostingType;
  provider?: string;
  planName?: string;
  serverLocation?: string;
  serverIp?: string;
  controlPanel?: string;
  controlPanelUrl?: string;
  purchaseDate?: string | null;
  expiryDate?: string | null;
  billingCycle: BillingCycle;
  purchasePrice?: number;
  renewalPrice?: number;
  currency: string;
  paidBy: PaidBy;
  /** Only present for admin roles. */
  credentials?: HostingCredential[];
  status: RenewalStatus;
  notes?: string;
  lastRenewedAt?: string | null;
  lastPaidAmount?: number;
  daysLeft: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export type TargetRecord = DomainRecord | HostingRecord;

interface RowExtras {
  noteCount: number;
  latestNote: {
    note: string;
    createdBy?: { firstName?: string; lastName?: string; fullName?: string; email?: string } | null;
    createdAt: string;
  } | null;
}

/** One domain or hosting record in the combined list. */
export type ServiceRow =
  | (DomainRecord & RowExtras & { targetType: "domain" })
  | (HostingRecord & RowExtras & { targetType: "hosting" });

export interface RenewalLogRecord {
  _id: string;
  targetType: TargetType;
  targetId: string;
  action: LogAction;
  contactMethod?: ContactMethod | null;
  oldExpiryDate?: string | null;
  newExpiryDate?: string | null;
  amountPaid?: number;
  note?: string;
  createdBy?: { firstName?: string; lastName?: string; fullName?: string; email?: string } | null;
  createdAt: string;
}

export interface DashboardSummary {
  expired: number;
  expiringWithin7Days: number;
  expiringWithin15Days: number;
  expiringWithin30Days: number;
  totalActive: number;
  /** Renewal cost of items expiring within 30 days, one total per currency. */
  upcomingRenewalCost: Record<string, number>;
}

export interface ReminderItem {
  _id: string;
  targetType: TargetType;
  targetId: string;
  subjectName: string;
  clientName: string;
  expiryDate: string;
  daysBefore: number;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

export interface NotificationsResponse {
  items: ReminderItem[];
  unreadCount: number;
}

export interface ListMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface DomainHostingFilters {
  page?: number;
  limit?: number;
  searchTerm?: string;
  status?: RenewalStatus | "";
  type?: TargetType | "";
  accountOwner?: AccountOwner | "";
  contacted?: "yes" | "no" | "";
  expiryFrom?: string;
  expiryTo?: string;
}

export interface ProjectOption {
  _id: string;
  name: string;
}

export interface RenewPayload {
  newExpiryDate: string;
  status?: "active" | "renewed";
  amountPaid?: number;
  contactMethod?: ContactMethod;
  note?: string;
}

export interface LogPayload {
  action: "client_contacted" | "reminder_sent" | "note";
  contactMethod?: ContactMethod;
  note?: string;
}

/** One table row: everything belonging to one project or customer. */
export interface ServiceGroup {
  key: string;
  items: ServiceRow[];
}

/** A record with its kind, as the combined view and form use it. */
export type ServiceItem =
  | (DomainRecord & { targetType: "domain" })
  | (HostingRecord & { targetType: "hosting" });

export interface RecordRef {
  type: TargetType;
  id: string;
}

export interface ContactedPayload {
  records: RecordRef[];
  contacted: boolean;
  contactMethod?: ContactMethod;
  note?: string;
}
