import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Policy Settings" };

const sections: readonly PlaceholderSection[] = [
  { title: "Cancellation policy", description: "Windows and fees" },
  { title: "Reschedule policy", description: "Limits and notice" },
  { title: "Refund policy", description: "Eligibility and timing" },
];

export default function PolicySettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Policy Settings" description="Rules applied to every booking." />
      <PlaceholderPanel frame={figmaFrames.policySettings} sections={sections} />
    </div>
  );
}
