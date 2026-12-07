import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "User Growth Report" };

const sections: readonly PlaceholderSection[] = [
  { title: "Growth trend", description: "Signups by period" },
  { title: "Breakdown", description: "By role and source" },
];

export default function UserGrowthReportPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="User Growth Report" description="New professionals and clients over time." />
      <PlaceholderPanel frame={figmaFrames.userGrowthReport} sections={sections} />
    </div>
  );
}
