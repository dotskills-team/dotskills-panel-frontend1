import {
  PaymentStatus,
  ProjectPaymentState,
  ProjectStatus,
  ProjectType,
} from "@/types/project.types";

export const projectSearchableFields = [
  "name",
  "description",
  "technologies",
];

export const PROJECT_STATUS_CONFIG: Record<
  ProjectStatus,
  {
    label: string;
    value: ProjectStatus;
    variant:
      | "default"
      | "secondary"
      | "outline"
      | "destructive"
      | "success"
      | "warning"
      | "info";
    className: string;
  }
> = {
  PLANNING: {
    label: "Planning",
    value: ProjectStatus.PLANNING,
    variant: "secondary",
    className:
      "bg-muted text-muted-foreground",
  },

  IN_PROGRESS: {
    label: "In Progress",
    value: ProjectStatus.IN_PROGRESS,
    variant: "info",
    className:
      "bg-info-soft text-info",
  },

  QA_TESTING: {
    label: "QA Testing",
    value: ProjectStatus.QA_TESTING,
    variant: "info",
    className:
      "bg-accent text-accent-foreground",
  },

  ON_HOLD: {
    label: "On Hold",
    value: ProjectStatus.ON_HOLD,
    variant: "warning",
    className:
      "bg-warning-soft text-warning",
  },

  COMPLETED: {
    label: "Completed",
    value: ProjectStatus.COMPLETED,
    variant: "success",
    className:
      "bg-success-soft text-success",
  },

  CANCELLED: {
    label: "Cancelled",
    value: ProjectStatus.CANCELLED,
    variant: "destructive",
    className:
      "bg-destructive-soft text-destructive",
  },
    DONE_DUE: {
    label: "Done & Due",
    value: ProjectStatus.DONE_DUE,
    variant: "warning",
    className:
      "bg-warning-soft text-warning",
  },
      DELIVERED: {
    label: "Delivered",
    value: ProjectStatus.DELIVERED,
    variant: "success",
    className:
      "bg-success-soft text-success",
  },
  PENDING: {
    label: "Pending",
    value: ProjectStatus.PENDING,
    variant: "warning",
    className:
      "bg-success-soft text-success",
  },
};

export const PROJECT_TYPE_CONFIG: Record<
  ProjectType,
  {
    label: string;
    value: ProjectType;
    variant:
      | "default"
      | "secondary"
      | "outline"
      | "destructive"
      | "success"
      | "warning"
      | "info";
    className: string;
  }
> = {
  WORDPRESS: {
    label: "WordPress",
    value: ProjectType.WORDPRESS,
    variant: "info",
    className:
      "bg-info-soft text-info",
  },

  MERN: {
    label: "MERN",
    value: ProjectType.MERN,
    variant: "success",
    className:
      "bg-success-soft text-success",
  },

  PERN: {
    label: "PERN",
    value: ProjectType.PERN,
    variant: "success",
    className:
      "bg-success-soft text-success",
  },

  NEXT_JS: {
    label: "Next.js",
    value: ProjectType.NEXT_JS,
    variant: "default",
    className:
      "bg-muted text-muted-foreground",
  },

  SHOPIFY: {
    label: "Shopify",
    value: ProjectType.SHOPIFY,
    variant: "warning",
    className:
      "bg-warning-soft text-warning",
  },

  LARAVEL: {
    label: "Laravel",
    value: ProjectType.LARAVEL,
    variant: "destructive",
    className:
      "bg-destructive-soft text-destructive",
  },

  PHP: {
    label: "PHP",
    value: ProjectType.PHP,
    variant: "info",
    className:
      "bg-accent text-accent-foreground",
  },

  MOBILE_APP: {
    label: "Mobile App",
    value: ProjectType.MOBILE_APP,
    variant: "secondary",
    className:
      "bg-accent text-accent-foreground",
  },

  UI_UX: {
    label: "UI/UX",
    value: ProjectType.UI_UX,
    variant: "secondary",
    className:
      "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300",
  },
  VIDEO_EDITING: {
    label: "Video Editing",
    value: ProjectType.VIDEO_EDITING,
    variant: "secondary",
    className:
      "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300",
  },

  SEO: {
    label: "SEO",
    value: ProjectType.SEO,
    variant: "secondary",
    className:
      "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300",
  },
  IMAGE_DESIGN: {
    label: "Image Design",
    value: ProjectType.IMAGE_DESIGN,
    variant: "secondary",
    className:
      "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300",
  },
  DIGITAL_MARKETING: {
    label: "Digital Marketing",
    value: ProjectType.DIGITAL_MARKETING,
    variant: "secondary",
    className:
      "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300",
  },
  OTHER: {
    label: "Other",
    value: ProjectType.OTHER,
    variant: "outline",
    className:
      "bg-muted text-muted-foreground",
  },
};

export const PAYMENT_STATUS_CONFIG: Record<
  PaymentStatus,
  {
    label: string;
    value: PaymentStatus;
    className: string;
  }
> = {
  DUE: {
    label: "Due",
    value: PaymentStatus.DUE,
    className:
      "bg-destructive-soft text-destructive",
  },
  PARTIAL: {
    label: "Partial",
    value: PaymentStatus.PARTIAL,
    className:
      "bg-warning-soft text-warning",
  },
  ADVANCED: {
    label: "Advanced",
    value: PaymentStatus.ADVANCED,
    className:
      "bg-info-soft text-info",
  },
  COMPLETE: {
    label: "Complete",
    value: PaymentStatus.COMPLETE,
    className:
      "bg-success-soft text-success",
  },
};

export const PAYMENT_STATUS_OPTIONS = Object.values(PAYMENT_STATUS_CONFIG);

// Derived project payment state (shown on project badges)
export const PROJECT_PAYMENT_STATE_CONFIG: Record<
  ProjectPaymentState,
  { label: string; className: string }
> = {
  DUE: {
    label: "Due",
    className: "bg-destructive-soft text-destructive",
  },
  PARTIAL: {
    label: "Partial",
    className: "bg-warning-soft text-warning",
  },
  PAID: {
    label: "Paid",
    className: "bg-success-soft text-success",
  },
  NO_BUDGET: {
    label: "No budget",
    className: "bg-muted text-muted-foreground",
  },
};

// Payment filter on the projects page (the server maps OUTSTANDING and ADVANCE)
export const PROJECT_PAYMENT_FILTER_OPTIONS: { value: string; label: string }[] = [
  { value: ProjectPaymentState.DUE, label: "Due" },
  { value: ProjectPaymentState.PARTIAL, label: "Partial" },
  { value: ProjectPaymentState.PAID, label: "Paid" },
  { value: "OUTSTANDING", label: "Outstanding (Due + Partial)" },
  { value: "ADVANCE", label: "Advance received" },
];

export const PROJECT_STATUS_OPTIONS = Object.values(
  PROJECT_STATUS_CONFIG,
);

export const PROJECT_TYPE_OPTIONS = Object.values(
  PROJECT_TYPE_CONFIG,
);

export const DEFAULT_PROJECT_FILTERS = {
  page: 1,
  limit: 10,
  searchTerm: "",

  status: undefined,
  type: undefined,
  client: undefined,
  projectManager: undefined,

  sort: "-startDate",
};

export const PROJECT_PAGE_SIZES = [
  10,
  20,
  30,
  50,
  100,
] as const;

export const DEFAULT_PAGE_SIZE = 10;

