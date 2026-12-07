import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Activity Logs" };

const sections: readonly PlaceholderSection[] = [
  { title: "Filters", description: "Actor, action type, date range" },
  { title: "Log table", description: "Time, actor, action, target record" },
];

export default function ActivityLogsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Activity Logs" description="Audit trail of platform and admin actions." />
      <PlaceholderPanel frame={figmaFrames.activityLogs} sections={sections} />
    </div>
  );
}
