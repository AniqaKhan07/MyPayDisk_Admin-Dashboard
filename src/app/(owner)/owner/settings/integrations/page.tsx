import type { Metadata } from "next";
import { SettingsSection } from "@/components/owner/settings/SettingsSection";

export const metadata: Metadata = { title: "Platform Integration Settings" };

export default function IntegrationSettingsPage() {
  return <SettingsSection section="integrations" title="Platform Integration Settings" description="Integration information and statuses for the platform." />;
}
