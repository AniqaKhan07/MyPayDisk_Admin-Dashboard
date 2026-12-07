import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Reschedule History" };

const sections: readonly PlaceholderSection[] = [
  { title: "Reschedule history", description: "Each change with initiator and reason" },
];

export default function BookingReschedulesPage() {
  return <PlaceholderPanel frame={figmaFrames.bookingReschedules} sections={sections} />;
}
