import type { Metadata } from "next";
import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

export const metadata: Metadata = { title: "Subscription" };

const sections: readonly PlaceholderSection[] = [
  { title: "Current plan", description: "Plan, billing cycle, renewal date" },
  { title: "Billing history", description: "Invoices" },
];

export default function ProfessionalSubscriptionPage() {
  return <PlaceholderPanel frame={figmaFrames.professionalSubscription} sections={sections} />;
}
