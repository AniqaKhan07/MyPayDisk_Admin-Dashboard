import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Integrations" };

const sections: readonly PlaceholderSection[] = [
  { title: "Connected apps", description: "Calendar, payments and video providers" },
];

export default function ProfessionalIntegrationsPage() {
  return <PlaceholderPanel frame={figmaFrames.professionalIntegrations} sections={sections} />;
}
