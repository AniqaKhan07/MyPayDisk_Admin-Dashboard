import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "General Settings" };

const sections: readonly PlaceholderSection[] = [
  { title: "Platform profile", description: "Name, logo, support contact" },
  { title: "Regional", description: "Timezone, currency, locale" },
];

export default function GeneralSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="General Settings" description="Platform-wide defaults." />
      <PlaceholderPanel frame={figmaFrames.generalSettings} sections={sections} />
    </div>
  );
}
