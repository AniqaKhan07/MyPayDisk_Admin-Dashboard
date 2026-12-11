import type { Metadata } from "next";
import { ReportShell } from "@/components/owner/analytics/ReportShell";
import { AnalyticsOverview } from "@/components/owner/analytics/overview/AnalyticsOverview";

export const metadata: Metadata = { title: "Analytics & Reports" };

export default function AnalyticsPage() {
  return (
    <ReportShell
      title="Analytics & Reports Overview"
      description="A unified view of platform growth, bookings, payments, refunds and subscriptions."
    >
      <AnalyticsOverview />
    </ReportShell>
  );
}