import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Integration Settings" };

const sections: readonly PlaceholderSection[] = [
  { title: "Payments", description: "Payment provider connection" },
  { title: "Calendar", description: "Calendar sync providers" },
  { title: "Messaging", description: "Email and SMS providers" },
];

export default function IntegrationSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Integration Settings" description="Platform-level providers." />
      <PlaceholderPanel frame={figmaFrames.integrationSettings} sections={sections} />
    </div>
  );
}
