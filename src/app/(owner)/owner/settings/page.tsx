import type { Metadata } from "next";
import { SettingsOverview } from "@/components/owner/settings/SettingsOverview";

export const metadata: Metadata = { title: "Platform Settings" };

export default function SettingsPage() {
  return <SettingsOverview />;
}
