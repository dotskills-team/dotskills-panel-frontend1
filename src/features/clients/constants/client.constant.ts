import {
  ClientDocumentType,
  ClientStatus,
  ClientType,
} from "@/types/clients";

export const CLIENT_STATUS_OPTIONS = [
  {
    label: "Active",
    value: ClientStatus.ACTIVE,
  },
  {
    label: "Inactive",
    value: ClientStatus.INACTIVE,
  },
  {
    label: "On Hold",
    value: ClientStatus.ON_HOLD,
  },
  {
    label: "Blacklisted",
    value: ClientStatus.BLACKLISTED,
  },
] as const;

export const CLIENT_TYPE_OPTIONS = [
  {
    label: "Individual",
    value: ClientType.INDIVIDUAL,
  },
  {
    label: "Company",
    value: ClientType.COMPANY,
  },
] as const;

export const CLIENT_DOCUMENT_TYPE_OPTIONS = [
  {
    label: "Image",
    value: ClientDocumentType.IMAGE,
  },
  {
    label: "PDF",
    value: ClientDocumentType.PDF,
  },
  {
    label: "Document",
    value: ClientDocumentType.DOCUMENT,
  },
  {
    label: "Spreadsheet",
    value: ClientDocumentType.SPREADSHEET,
  },
  {
    label: "Other",
    value: ClientDocumentType.OTHER,
  },
] as const;

export const CLIENT_STATUS_BADGES: Record<
  ClientStatus,
  {
    label: string;
    className: string;
  }
> = {
  [ClientStatus.ACTIVE]: {
    label: "Active",
    className:
      "bg-success-soft text-success",
  },

  [ClientStatus.INACTIVE]: {
    label: "Inactive",
    className:
      "bg-muted text-muted-foreground",
  },

  [ClientStatus.ON_HOLD]: {
    label: "On Hold",
    className:
      "bg-warning-soft text-warning",
  },

  [ClientStatus.BLACKLISTED]: {
    label: "Blacklisted",
    className:
      "bg-destructive-soft text-destructive",
  },
};

export const CLIENT_TYPE_BADGES: Record<
  ClientType,
  {
    label: string;
    className: string;
  }
> = {
  [ClientType.INDIVIDUAL]: {
    label: "Individual",
    className:
      "bg-accent text-accent-foreground",
  },

  [ClientType.COMPANY]: {
    label: "Company",
    className:
      "bg-info-soft text-info",
  },
};

export const CLIENT_SEARCH_PLACEHOLDER =
  "Search by name, company, email, phone or client code...";

export const CLIENT_DEFAULT_PAGE_SIZE = 10;

export const CLIENT_PAGE_SIZE_OPTIONS = [
  10,
  20,
  50,
  100,
] as const;

export const CLIENT_EXPORT_FILE_NAME = "clients";

export const CLIENT_TABLE_COLUMNS = [
  "client",
  "company",
  "status",
  "manager",
  "projects",
  "revenue",
  "joinedAt",
  "actions",
] as const;

export const CLIENT_SORT_OPTIONS = [
  {
    label: "Newest",
    value: "-createdAt",
  },
  {
    label: "Oldest",
    value: "createdAt",
  },
  {
    label: "Name (A-Z)",
    value: "firstName",
  },
  {
    label: "Name (Z-A)",
    value: "-firstName",
  },
  {
    label: "Revenue (High-Low)",
    value: "-totalRevenue",
  },
  {
    label: "Revenue (Low-High)",
    value: "totalRevenue",
  },
] as const;

export const CLIENT_DEFAULT_FILTERS = {
  page: 1,
  limit: CLIENT_DEFAULT_PAGE_SIZE,
} as const;