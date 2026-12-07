import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { RecordIdLabel } from "@/components/owner/shared/RecordIdLabel";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Subscription details" };

const sections: readonly PlaceholderSection[] = [
  { title: "Plan", description: "Plan, price, billing cycle" },
  { title: "Billing history", description: "Invoices and payments" },
];

export default function SubscriptionDetailsPage({ params }: { params: Promise<{ subscriptionId: string }> }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription details"
        description={<RecordIdLabel id={params.then((p) => p.subscriptionId)} />}
      />
      <PlaceholderPanel frame={figmaFrames.subscriptionDetails} sections={sections} />
    </div>
  );
}
