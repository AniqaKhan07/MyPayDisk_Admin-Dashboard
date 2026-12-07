import type { Metadata } from "next";
import { CalendarWeekView } from "@/components/owner/calendar/CalendarWeekView";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";

export const metadata: Metadata = { title: "Calendar" };

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Calendar" description="Every booking across the platform, by week." />
      <PlaceholderPanel
        frame={figmaFrames.calendar}
        sections={[{ title: "Filters", description: "Professional, service, status" }]}
      >
        <CalendarWeekView />
      </PlaceholderPanel>
    </div>
  );
}
