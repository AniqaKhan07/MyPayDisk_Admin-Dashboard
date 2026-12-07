import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Reschedules & Cancellations" };

const sections: readonly PlaceholderSection[] = [
  { title: "Reschedule history", description: "Original and new times, initiator" },
  { title: "Cancellation history", description: "Reason, refund outcome" },
];

export default function ClientReschedulesPage() {
  return <PlaceholderPanel frame={figmaFrames.clientReschedules} sections={sections} />;
}
