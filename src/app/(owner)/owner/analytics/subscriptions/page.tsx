import type { Metadata } from "next";
import { ReportShell } from "@/components/owner/analytics/ReportShell";
import { SubscriptionsReport } from "@/components/owner/analytics/subscriptions/SubscriptionsReport";

export const metadata: Metadata = { title: "Subscription Report" };

export default function SubscriptionsReportPage() {
  return (
    <ReportShell
      title="Subscription Report"
      description="Track the active subscription base, monthly run rate, plan mix and subscription collections — separate from service payments."
    >
      <SubscriptionsReport />
    </ReportShell>
  );
}