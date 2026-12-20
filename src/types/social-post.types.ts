export type SocialPlatform =
  | "FACEBOOK"
  | "INSTAGRAM"
  | "TIKTOK"
  | "LINKEDIN"
  | "YOUTUBE"
  | "REDDIT"
  | "QUORA"
  | "GOOGLE_BUSINESS"
  | "X";

export type PostStatus = "DRAFT" | "IN_PROGRESS" | "READY_FOR_PUBLISH" | "PUBLISHED";

export type AssetKind = "image" | "video" | "content";

export interface ISocialPost {
  _id: string;
  /** Calendar day as "YYYY-MM-DD". */
  date: string;
  title?: string;
  platforms: SocialPlatform[];
  imageLink: string;
  videoLink: string;
  contentLink: string;
  imageReady: boolean;
  videoReady: boolean;
  contentReady: boolean;
  status: PostStatus;
  note: string;
  createdBy?: { _id: string; firstName?: string; lastName?: string; email?: string; role?: string };
  updatedBy?: { _id: string; firstName?: string; lastName?: string; email?: string; role?: string };
  createdAt?: string;
  updatedAt?: string;
}

export interface ISpecialDay {
  _id: string;
  date: string;
  name: string;
  createdAt?: string;
}

export type PostStatusCounts = Record<PostStatus, number>;

export interface ISocialPostCalendar {
  from: string;
  to: string;
  entries: ISocialPost[];
  specialDays: ISpecialDay[];
  statusCounts: PostStatusCounts;
}

export interface ISocialPostReportRow {
  _id: string;
  total: number;
  published: number;
  ready: number;
  inProgress: number;
  draft: number;
}

export interface ISocialPostReportTotals {
  total: number;
  published: number;
  ready: number;
  inProgress: number;
  draft: number;
  publishRate: number;
}

export interface ISocialPostReport {
  from: string;
  to: string;
  groupBy: "day" | "month" | "platform" | "status";
  rows: ISocialPostReportRow[];
  totals: ISocialPostReportTotals;
}
