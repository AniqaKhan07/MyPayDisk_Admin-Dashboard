import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Cancellation" };

const sections: readonly PlaceholderSection[] = [
  { title: "Cancellation details", description: "Who cancelled, when, reason, policy applied" },
];

export default function BookingCancellationPage() {
  return <PlaceholderPanel frame={figmaFrames.bookingCancellation} sections={sections} />;
}
