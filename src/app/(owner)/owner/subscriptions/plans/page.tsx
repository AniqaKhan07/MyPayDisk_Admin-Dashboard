import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Plans" };

const sections: readonly PlaceholderSection[] = [
  { title: "Plans table", description: "Name, price, limits, subscribers, status" },
];

export default function PlansPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Plans" description="Plans professionals can subscribe to." />
      <PlaceholderPanel frame={figmaFrames.plansList} sections={sections} />
    </div>
  );
}
