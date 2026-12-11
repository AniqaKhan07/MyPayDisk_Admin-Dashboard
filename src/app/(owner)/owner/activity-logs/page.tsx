import type { Metadata } from "next";
import { Info } from "lucide-react";
import { ActivityLogs } from "@/components/owner/activity/ActivityLogs";
import { PageHeader } from "@/components/owner/layout/PageHeader";

export const metadata: Metadata = { title: "Activity Logs" };

export default function ActivityLogsPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-1 text-xs text-muted-foreground">Platform activity</p>
        <PageHeader title="Activity Logs" description="Review relevant platform activity and follow its related records." />
      </div>
      <ActivityLogs />
      <div className="flex gap-2 text-xs text-muted-foreground">
        <Info className="size-4 shrink-0" />
        <p>
          <span className="font-medium text-foreground">Sample activity · Static preview</span><br />
          Fictional users and record IDs. Status reflects each event at its timestamp; “—” means not applicable. No live platform records are shown.
        </p>
      </div>
    </div>
  );
}