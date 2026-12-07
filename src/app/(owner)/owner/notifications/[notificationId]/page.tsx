import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { RecordIdLabel } from "@/components/owner/shared/RecordIdLabel";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Notification details" };

const sections: readonly PlaceholderSection[] = [
  { title: "Notification", description: "Message, category, time" },
  { title: "Related record", description: "Link to the booking, payment or account" },
];

export default function NotificationDetailsPage({ params }: { params: Promise<{ notificationId: string }> }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Notification details"
        description={<RecordIdLabel id={params.then((p) => p.notificationId)} />}
      />
      <PlaceholderPanel frame={figmaFrames.notificationDetails} sections={sections} />
    </div>
  );
}
