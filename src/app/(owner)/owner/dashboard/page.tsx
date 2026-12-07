import type { Metadata } from "next";
import { DashboardOverview } from "@/components/owner/dashboard/DashboardOverview";
import { PageHeader } from "@/components/owner/layout/PageHeader";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Platform health at a glance." />
      <DashboardOverview />
    </div>
  );
}
