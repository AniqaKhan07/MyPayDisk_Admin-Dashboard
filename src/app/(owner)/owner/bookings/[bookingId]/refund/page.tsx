import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Refund Outcome" };

const sections: readonly PlaceholderSection[] = [
  { title: "Refund outcome", description: "Amount, method, status, timeline" },
];

export default function BookingRefundPage() {
  return <PlaceholderPanel frame={figmaFrames.bookingRefund} sections={sections} />;
}
