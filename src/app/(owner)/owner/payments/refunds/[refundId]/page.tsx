import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { RecordIdLabel } from "@/components/owner/shared/RecordIdLabel";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Refund details" };

const sections: readonly PlaceholderSection[] = [
  { title: "Refund", description: "Amount, reason, status, timeline" },
  { title: "Original transaction", description: "Link to the payment" },
];

export default function RefundDetailsPage({ params }: { params: Promise<{ refundId: string }> }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Refund details"
        description={<RecordIdLabel id={params.then((p) => p.refundId)} />}
      />
      <PlaceholderPanel frame={figmaFrames.refundDetails} sections={sections} />
    </div>
  );
}
