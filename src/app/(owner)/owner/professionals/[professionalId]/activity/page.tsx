import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Activity History" };

const sections: readonly PlaceholderSection[] = [
  { title: "Activity history", description: "Account and booking events in time order" },
];

export default function ProfessionalActivityPage() {
  return <PlaceholderPanel frame={figmaFrames.professionalActivity} sections={sections} />;
}
