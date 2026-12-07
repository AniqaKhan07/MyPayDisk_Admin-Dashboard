import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Payments & Refunds" };

const sections: readonly PlaceholderSection[] = [
  { title: "Summary", description: "Gross volume, refunds, net revenue" },
  { title: "Transactions", description: "Latest payments" },
  { title: "Refunds", description: "Pending and completed refunds" },
];

export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Payments & Refunds" description="Money moving through the platform." />
      <PlaceholderPanel frame={figmaFrames.paymentsOverview} sections={sections} />
    </div>
  );
}
