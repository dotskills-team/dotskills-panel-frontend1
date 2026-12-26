"use client";

import { AlertTriangle, CheckCircle2, Clock, type LucideIcon } from "lucide-react";

import { FinanceStatCard } from "@/components/dashboard/my-finance/FinanceStatCard";
import { useDomainHostingSummary } from "@/features/domain-hosting/hooks/use-domain-hosting";

export function SummaryCards() {
  const { data, isLoading } = useDomainHostingSummary();
  const due = Object.entries(data?.upcomingRenewalCost ?? {})
    .map(([currency, total]) => `${currency} ${total.toLocaleString()}`)
    .join(", ");

  const cards: [string, number | undefined, string, LucideIcon, string, string][] = [
    ["Expired", data?.expired, "Past expiry date", AlertTriangle, "text-rose-100", "from-rose-500 via-pink-600 to-fuchsia-600"],
    ["Expiring in 7 days", data?.expiringWithin7Days, "Within the next 7 days", Clock, "text-orange-100", "from-gold-deep via-gold-deep to-red-600"],
    ["Expiring in 30 days", data?.expiringWithin30Days, due ? `Due: ${due}` : "Within the next 30 days", Clock, "text-amber-100", "from-gold-deep via-yellow-600 to-gold-deep/80"],
    ["Active", data?.totalActive, "Not expired or cancelled", CheckCircle2, "text-emerald-100", "from-emerald-500 via-teal-600 to-cyan-700"],
  ];

  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
      {cards.map(([title, value, caption, icon, tone, gradient]) => (
        <FinanceStatCard
          key={title}
          title={title}
          value={String(value ?? 0)}
          caption={caption}
          icon={icon}
          tone={tone}
          gradient={gradient}
          loading={isLoading}
        />
      ))}
    </div>
  );
}
