import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Bookings Report" };

const sections: readonly PlaceholderSection[] = [
  { title: "Volume trend", description: "Bookings by period" },
  { title: "Outcomes", description: "Completed, cancelled, no-show" },
];

export default function BookingsReportPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Bookings Report" description="Booking volume and outcomes." />
      <PlaceholderPanel frame={figmaFrames.bookingsReport} sections={sections} />
    </div>
  );
}
