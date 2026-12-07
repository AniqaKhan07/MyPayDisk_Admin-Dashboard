import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { RecordIdLabel } from "@/components/owner/shared/RecordIdLabel";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Transaction details" };

const sections: readonly PlaceholderSection[] = [
  { title: "Transaction", description: "Amount, fees, method, status" },
  { title: "Related booking", description: "Booking, professional, client" },
];

export default function TransactionDetailsPage({ params }: { params: Promise<{ transactionId: string }> }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Transaction details"
        description={<RecordIdLabel id={params.then((p) => p.transactionId)} />}
      />
      <PlaceholderPanel frame={figmaFrames.transactionDetails} sections={sections} />
    </div>
  );
}
