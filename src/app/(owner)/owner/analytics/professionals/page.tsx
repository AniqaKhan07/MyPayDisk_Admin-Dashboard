import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Professional Performance Report" };

const sections: readonly PlaceholderSection[] = [
  { title: "Leaderboard", description: "Top professionals" },
  { title: "Performance table", description: "Bookings, revenue, rating" },
];

export default function ProfessionalPerformanceReportPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Professional Performance Report" description="Bookings and revenue per professional." />
      <PlaceholderPanel frame={figmaFrames.professionalPerformanceReport} sections={sections} />
    </div>
  );
}
