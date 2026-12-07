import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Payments" };

const sections: readonly PlaceholderSection[] = [
  { title: "Payment summary", description: "Collected, refunded, pending payout" },
  { title: "Transactions", description: "Payment history" },
];

export default function ProfessionalPaymentsPage() {
  return <PlaceholderPanel frame={figmaFrames.professionalPayments} sections={sections} />;
}
