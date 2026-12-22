import { RolesPageClient } from "@/components/dashboard/roles/RolesPageClient";

export const metadata = {
  title: "Roles & Permissions | DotSkills Panel",
  description: "Manage roles and what each role can see and do",
};

export default function RolesPage() {
  return <RolesPageClient />;
}
