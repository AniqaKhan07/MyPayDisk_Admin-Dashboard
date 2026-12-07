import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Clients" };

const sections: readonly PlaceholderSection[] = [
  { title: "Filters", description: "Status, professional, signup date, search" },
  { title: "Clients table", description: "Name, bookings, spend, last activity" },
];

export default function ClientsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Clients" description="Every client who has booked on the platform." />
      <PlaceholderPanel frame={figmaFrames.clientsList} sections={sections} />
    </div>
  );
}
