import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { settingsSections } from "@/components/owner/settings/settings-sections";
import { LinkCardGrid } from "@/components/owner/shared/LinkCardGrid";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";

export const metadata: Metadata = { title: "Platform Settings" };

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Platform Settings" description="Configuration that applies to every account." />
      <PlaceholderPanel frame={figmaFrames.settingsOverview}>
        <LinkCardGrid cards={settingsSections} />
      </PlaceholderPanel>
    </div>
  );
}
