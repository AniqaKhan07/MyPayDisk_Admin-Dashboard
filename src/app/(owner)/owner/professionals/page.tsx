import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Professionals" };

const sections: readonly PlaceholderSection[] = [
  { title: "Filters", description: "Status, plan, signup date, search" },
  { title: "Professionals table", description: "Name, plan, bookings, revenue, status, actions" },
];

export default function ProfessionalsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Professionals" description="Every professional on the platform." />
      <PlaceholderPanel frame={figmaFrames.professionalsList} sections={sections} />
    </div>
  );
}
