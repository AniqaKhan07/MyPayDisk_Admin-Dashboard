import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Bookings" };

const sections: readonly PlaceholderSection[] = [
  { title: "Bookings table", description: "Client, service, date, status, amount" },
];

export default function ProfessionalBookingsPage() {
  return <PlaceholderPanel frame={figmaFrames.professionalBookings} sections={sections} />;
}
