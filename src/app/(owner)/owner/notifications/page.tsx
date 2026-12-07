import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Notifications" };

const sections: readonly PlaceholderSection[] = [
  { title: "Filters", description: "Unread, category, date" },
  { title: "Notification list", description: "Alert, related record, time" },
];

export default function NotificationsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" description="Platform alerts for the owner team." />
      <PlaceholderPanel frame={figmaFrames.notificationsOverview} sections={sections} />
    </div>
  );
}
