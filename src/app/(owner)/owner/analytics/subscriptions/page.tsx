import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Subscription Report" };

const sections: readonly PlaceholderSection[] = [
  { title: "MRR trend", description: "Recurring revenue by period" },
  { title: "Plan mix", description: "Subscribers per plan" },
  { title: "Churn", description: "Cancellations and downgrades" },
];

export default function SubscriptionReportPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Subscription Report" description="Plan adoption and churn." />
      <PlaceholderPanel frame={figmaFrames.subscriptionReport} sections={sections} />
    </div>
  );
}
