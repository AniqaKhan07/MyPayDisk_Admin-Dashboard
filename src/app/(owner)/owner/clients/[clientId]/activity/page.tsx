import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Activity Timeline" };

const sections: readonly PlaceholderSection[] = [
  { title: "Timeline", description: "Bookings, payments and account events" },
];

export default function ClientActivityPage() {
  return <PlaceholderPanel frame={figmaFrames.clientActivity} sections={sections} />;
}
