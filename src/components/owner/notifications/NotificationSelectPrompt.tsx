import { Bell } from "lucide-react";
import { SurfaceCard } from "@/components/owner/shared/SurfaceCard";

export function NotificationSelectPrompt() {
  return (
    <SurfaceCard>
      <div className="flex items-center gap-4 px-5 py-5 sm:px-6">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface text-muted-foreground">
          <Bell className="size-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-base font-semibold text-foreground">Select a notification to view details</h2>
          <p className="text-sm text-muted-foreground">Choose a notification from Notifications when records become available.</p>
        </div>
      </div>
    </SurfaceCard>
  );
}
