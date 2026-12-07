import type { Metadata } from "next";
import { analyticsReports } from "@/components/owner/analytics/reports";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { LinkCardGrid } from "@/components/owner/shared/LinkCardGrid";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";

export const metadata: Metadata = { title: "Analytics & Reports" };

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics & Reports" description="Pick a report to dig into." />
      <PlaceholderPanel
        frame={figmaFrames.analyticsOverview}
        sections={[{ title: "Headline metrics", description: "Growth, bookings and revenue summary" }]}
      >
        <LinkCardGrid cards={analyticsReports} />
      </PlaceholderPanel>
    </div>
  );
}
