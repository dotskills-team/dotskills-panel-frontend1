import { CommissionManagePageClient } from "@/components/dashboard/commission/CommissionManagePageClient";

export const metadata = {
  title: "Commissions",
  description: "Manage and pay staff commissions.",
};

export default function CommissionsPage() {
  return <CommissionManagePageClient />;
}
