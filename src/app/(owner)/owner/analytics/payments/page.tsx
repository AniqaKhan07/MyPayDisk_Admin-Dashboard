import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Payments & Refunds Report" };

const sections: readonly PlaceholderSection[] = [
  { title: "Revenue trend", description: "Gross and net by period" },
  { title: "Refunds", description: "Refund rate and reasons" },
];

export default function PaymentsRefundsReportPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Payments & Refunds Report" description="Revenue, refunds and disputes." />
      <PlaceholderPanel frame={figmaFrames.paymentsRefundsReport} sections={sections} />
    </div>
  );
}
