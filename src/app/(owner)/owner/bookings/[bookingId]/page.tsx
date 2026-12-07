import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Details" };

const sections: readonly PlaceholderSection[] = [
  { title: "Booking summary", description: "Service, time, location, status" },
  { title: "Participants", description: "Professional and client" },
  { title: "Payment", description: "Amount and payment status" },
];

export default function BookingDetailsPage() {
  return <PlaceholderPanel frame={figmaFrames.bookingDetails} sections={sections} />;
}
