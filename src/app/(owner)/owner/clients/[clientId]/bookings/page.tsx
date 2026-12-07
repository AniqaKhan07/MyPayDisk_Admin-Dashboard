import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Booking History" };

const sections: readonly PlaceholderSection[] = [
  { title: "Bookings table", description: "Professional, service, date, status" },
];

export default function ClientBookingsPage() {
  return <PlaceholderPanel frame={figmaFrames.clientBookings} sections={sections} />;
}
