import type { Metadata } from "next";
import { SettingsSection } from "@/components/owner/settings/SettingsSection";

export const metadata: Metadata = { title: "General Platform Settings" };

export default function GeneralSettingsPage() {
  return <SettingsSection section="general" title="General Platform Settings" description="General platform configuration and existing supported settings." />;
}
