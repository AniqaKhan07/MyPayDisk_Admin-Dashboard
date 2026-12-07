import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Payments" };

const sections: readonly PlaceholderSection[] = [
  { title: "Payments table", description: "Amount, method, status, refund" },
];

export default function ClientPaymentsPage() {
  return <PlaceholderPanel frame={figmaFrames.clientPayments} sections={sections} />;
}
