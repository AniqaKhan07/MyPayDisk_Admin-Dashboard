import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Events" };

const sections: readonly PlaceholderSection[] = [
  { title: "Event types", description: "Services the professional offers, duration and price" },
];

export default function ProfessionalEventsPage() {
  return <PlaceholderPanel frame={figmaFrames.professionalEvents} sections={sections} />;
}
