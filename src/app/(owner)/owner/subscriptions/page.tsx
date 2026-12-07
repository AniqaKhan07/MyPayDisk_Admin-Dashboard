import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Subscriptions & Plans" };

const sections: readonly PlaceholderSection[] = [
  { title: "Summary", description: "Active, trialing, past due, cancelled" },
  { title: "Subscriptions table", description: "Professional, plan, status, renewal" },
];

export default function SubscriptionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Subscriptions & Plans" description="Professional subscriptions across all plans." />
      <PlaceholderPanel frame={figmaFrames.subscriptionsOverview} sections={sections} />
    </div>
  );
}
