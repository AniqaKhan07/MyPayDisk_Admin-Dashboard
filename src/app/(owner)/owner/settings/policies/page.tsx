import type { Metadata } from "next";
import { SettingsSection } from "@/components/owner/settings/SettingsSection";

export const metadata: Metadata = { title: "Platform Policy Settings" };

export default function PolicySettingsPage() {
  return <SettingsSection section="policies" title="Platform Policy Settings" description="Platform policy information and editing access." />;
}
