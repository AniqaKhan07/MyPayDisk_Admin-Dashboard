import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Client Activity Report" };

const sections: readonly PlaceholderSection[] = [
  { title: "Engagement", description: "Active and returning clients" },
  { title: "Retention", description: "Repeat-booking rate" },
];

export default function ClientActivityReportPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Client Activity Report" description="Client engagement and retention." />
      <PlaceholderPanel frame={figmaFrames.clientActivityReport} sections={sections} />
    </div>
  );
}
