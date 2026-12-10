import type { Metadata } from "next";
import { ProfessionalTabFrame } from "@/components/owner/professionals/ProfessionalTabFrame";
import { SubscriptionTab } from "@/components/owner/professionals/tabs/SubscriptionTab";

export const metadata: Metadata = { title: "Professional subscription" };

/** Figma "Professional Details — Subscription (57:5042)". */
export default function Page() {
  return (
    <ProfessionalTabFrame>
      <SubscriptionTab />
    </ProfessionalTabFrame>
  );
}
