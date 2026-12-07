import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Overview" };

const sections: readonly PlaceholderSection[] = [
  { title: "Client profile", description: "Contact details and status" },
  { title: "Key metrics", description: "Bookings, spend, cancellations" },
];

export default function ClientOverviewPage() {
  return <PlaceholderPanel frame={figmaFrames.clientOverview} sections={sections} />;
}
