import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Calendar" };

const sections: readonly PlaceholderSection[] = [
  { title: "Availability", description: "Working hours and blocked time" },
  { title: "Schedule", description: "Upcoming sessions" },
];

export default function ProfessionalCalendarPage() {
  return <PlaceholderPanel frame={figmaFrames.professionalCalendar} sections={sections} />;
}
