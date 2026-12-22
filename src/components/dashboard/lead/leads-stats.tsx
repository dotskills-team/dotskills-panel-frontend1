"use client";
import { FinanceStatCard } from "@/components/dashboard/my-finance/FinanceStatCard";

import {
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Code2,
  FileText,
  Globe,
  Handshake,
  PauseCircle,
  PhoneCall,
  PhoneMissed,
  PhoneOff,
  TrendingUp,
  Trophy,
  UserPlus,
  UserX,
  Users,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { LeadContactStatus, LeadStatus, LeadType } from "@/types/lead";

export interface LeadStatsData {
  totalCount: number;
  convertedCount: number;
  conversionRate: number;
  statusCounts: Record<LeadStatus, number>;
  contactStatusCounts: Record<LeadContactStatus, number>;
  leadTypeCounts: Record<LeadType, number>;
}

interface LeadsStatsProps {
  stats?: LeadStatsData;
  isLoading: boolean;
}

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  gradientClassName: string;
  isLoading: boolean;
}

interface StatPillProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  gradientClassName: string;
  textClassName?: string;
  isLoading: boolean;
}


function StatCard({
  label,
  value,
  icon,
  gradientClassName,
  isLoading,
}: StatCardProps) {
  return (
    <div
      data-icon-host
      className={cn(
        "flex flex-col gap-2 rounded-lg p-3 text-white shadow-sm",
        gradientClassName,
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs opacity-90">{label}</span>
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-white/20">
          {icon}
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-6 w-16 bg-white/30" />
      ) : (
        <span className="text-xl font-semibold tracking-tight">{value}</span>
      )}
    </div>
  );
}

function StatPill({
  label,
  value,
  icon,
  gradientClassName,
  textClassName = "text-white",
  isLoading,
}: StatPillProps) {
  return (
    <div
      className={cn(
        "flex h-9 shrink-0 items-center gap-2 rounded-md pl-1.5 pr-3 shadow-sm",
        gradientClassName,
        textClassName,
      )}
    >
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/20">
        {icon}
      </div>
      <span className="whitespace-nowrap text-xs opacity-90">{label}</span>
      {isLoading ? (
        <Skeleton className="h-4 w-6 bg-white/30" />
      ) : (
        <span className="text-sm font-semibold tabular-nums">{value}</span>
      )}
    </div>
  );
}

const LEAD_STATUS_CONFIG: Record<
  LeadStatus,
  {
    label: string;
    icon: React.ReactNode;
    gradientClassName: string;
    textClassName?: string;
  }
> = {
  [LeadStatus.NEW]: {
    label: "New",
    icon: <UserPlus className="h-3.5 w-3.5 text-white" />,
    gradientClassName: "bg-gradient-to-br from-emerald-400 to-emerald-600",
  },
  [LeadStatus.CONTACTED]: {
    label: "Contacted",
    icon: <PhoneCall className="h-3.5 w-3.5 text-white" />,
    gradientClassName: "bg-gradient-to-br from-sky-400 to-sky-600",
  },
  [LeadStatus.QUALIFIED]: {
    label: "Qualified",
    icon: <BadgeCheck className="h-3.5 w-3.5 text-white" />,
    gradientClassName: "bg-gradient-to-br from-cyan-400 to-cyan-600",
  },
  [LeadStatus.PROPOSAL_SENT]: {
    label: "Proposal Sent",
    icon: <FileText className="h-3.5 w-3.5 text-white" />,
    gradientClassName: "bg-gradient-to-br from-primary to-primary/70",
  },
  [LeadStatus.CONFIRMED_MEETING]: {
    label: "Confirmed Meeting",
    icon: <CalendarCheck className="h-3.5 w-3.5 text-white" />,
    gradientClassName: "bg-gradient-to-br from-blue-400 to-blue-600",
  },
  [LeadStatus.NEGOTIATION]: {
    label: "Negotiation",
    icon: <Handshake className="h-3.5 w-3.5 text-white" />,
    gradientClassName: "bg-gradient-to-br from-gold-deep to-gold-deep/80",
  },
  [LeadStatus.ON_HOLD]: {
    label: "On Hold",
    icon: <PauseCircle className="h-3.5 w-3.5 text-foreground" />,
    gradientClassName: "bg-gradient-to-br from-yellow-300 to-yellow-500",
    textClassName: "text-foreground",
  },
  [LeadStatus.WON]: {
    label: "Won",
    icon: <Trophy className="h-3.5 w-3.5 text-white" />,
    gradientClassName: "bg-gradient-to-br from-primary to-primary/70",
  },
  [LeadStatus.LOST]: {
    label: "Lost",
    icon: <UserX className="h-3.5 w-3.5 text-white" />,
    gradientClassName: "bg-gradient-to-br from-red-400 to-red-600",
  },
};

const CONTACT_STATUS_CONFIG: Record<
  LeadContactStatus,
  {
    label: string;
    icon: React.ReactNode;
    gradientClassName: string;
    textClassName?: string;
  }
> = {
  [LeadContactStatus.NO_RESPONSE]: {
    label: "No Response",
    icon: <PhoneMissed className="h-3.5 w-3.5 text-white" />,
    gradientClassName: "bg-gradient-to-br from-rose-400 to-rose-600",
  },
  [LeadContactStatus.BUSY]: {
    label: "Busy",
    icon: <PhoneCall className="h-3.5 w-3.5 text-foreground" />,
    gradientClassName: "bg-gradient-to-br from-gold-deep to-gold-deep/80",
    textClassName: "text-foreground",
  },
  [LeadContactStatus.NEXT_CONTACT]: {
    label: "Next Contact",
    icon: <CalendarClock className="h-3.5 w-3.5 text-white" />,
    gradientClassName: "bg-gradient-to-br from-teal-400 to-teal-600",
  },
  [LeadContactStatus.PHONE_OFF]: {
    label: "Phone Off",
    icon: <PhoneOff className="h-3.5 w-3.5 text-white" />,
    gradientClassName: "bg-gradient-to-br from-slate-500 to-slate-700",
  },
};

const LEAD_TYPE_CONFIG: Record<
  LeadType,
  {
    label: string;
    icon: React.ReactNode;
    gradientClassName: string;
  }
> = {
  [LeadType.WEBSITE]: {
    label: "Website",
    icon: <Globe className="h-4 w-4 text-white" />,
    gradientClassName: "bg-gradient-to-br from-fuchsia-500 to-pink-600",
  },
  [LeadType.SOFTWARE]: {
    label: "Software",
    icon: <Code2 className="h-4 w-4 text-white" />,
    gradientClassName: "bg-gradient-to-br from-primary to-primary/70",
  },
};

export function LeadsStats({ stats, isLoading }: LeadsStatsProps) {
  const totalCount = stats?.totalCount ?? 0;
  const convertedCount = stats?.convertedCount ?? 0;
  const conversionRate = stats?.conversionRate ?? 0;

  return (
    <div className="flex flex-col gap-3">
      {/* Overview — headline numbers (Total, Converted, Rate + Website, Software) */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
        <FinanceStatCard title="Total Leads" value={totalCount.toLocaleString()} caption="All leads" icon={Users} tone="text-blue-100" gradient="from-primary via-primary/90 to-primary/70" loading={isLoading} />
        <FinanceStatCard title="Converted" value={convertedCount.toLocaleString()} caption="Won leads" icon={CheckCircle2} tone="text-emerald-100" gradient="from-emerald-500 via-teal-600 to-cyan-700" loading={isLoading} />
        <FinanceStatCard title="Conversion Rate" value={`${conversionRate.toFixed(1)}%`} caption="Leads converted" icon={TrendingUp} tone="text-amber-100" gradient="from-gold-deep via-gold-deep to-gold-deep/80" loading={isLoading} />
        <FinanceStatCard title="Website" value={(stats?.leadTypeCounts?.[LeadType.WEBSITE] ?? 0).toLocaleString()} caption="Website leads" icon={Globe} tone="text-rose-100" gradient="from-rose-500 via-pink-600 to-fuchsia-600" loading={isLoading} />
        <FinanceStatCard title="Software" value={(stats?.leadTypeCounts?.[LeadType.SOFTWARE] ?? 0).toLocaleString()} caption="Software leads" icon={Code2} tone="text-violet-100" gradient="from-primary via-primary/85 to-fuchsia-700" loading={isLoading} />
      </div>

      {/* Row 1: Lead status pills */}
      <div className="flex flex-wrap items-center gap-2">
        {Object.values(LeadStatus).map((status) => {
          const config = LEAD_STATUS_CONFIG[status];
          return (
            <StatPill
              key={status}
              label={config.label}
              value={(stats?.statusCounts?.[status] ?? 0).toLocaleString()}
              icon={config.icon}
              gradientClassName={config.gradientClassName}
              textClassName={config.textClassName}
              isLoading={isLoading}
            />
          );
        })}
      </div>

      {/* Row 2: Contact status pills */}
      <div className="flex flex-wrap items-center gap-2">
        {Object.values(LeadContactStatus).map((contactStatus) => {
          const config = CONTACT_STATUS_CONFIG[contactStatus];
          return (
            <StatPill
              key={contactStatus}
              label={config.label}
              value={(
                stats?.contactStatusCounts?.[contactStatus] ?? 0
              ).toLocaleString()}
              icon={config.icon}
              gradientClassName={config.gradientClassName}
              textClassName={config.textClassName}
              isLoading={isLoading}
            />
          );
        })}
      </div>
    </div>
  );
}