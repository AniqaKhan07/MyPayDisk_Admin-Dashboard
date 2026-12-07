import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Bookings" };

const sections: readonly PlaceholderSection[] = [
  { title: "Filters", description: "Status, date range, professional, client" },
  { title: "Bookings table", description: "Client, professional, service, time, status, amount" },
];

export default function BookingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Bookings" description="All bookings across professionals." />
      <PlaceholderPanel frame={figmaFrames.bookingsList} sections={sections} />
    </div>
  );
}
