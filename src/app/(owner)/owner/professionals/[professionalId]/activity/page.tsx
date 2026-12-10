import type { Metadata } from "next";
import { ProfessionalTabFrame } from "@/components/owner/professionals/ProfessionalTabFrame";
import { ActivityTab } from "@/components/owner/professionals/tabs/ActivityTab";

export const metadata: Metadata = { title: "Activity history" };

/** Figma "Professional Details — Activity History (57:4780)". */
export default function Page() {
  return (
    <ProfessionalTabFrame>
      <ActivityTab />
    </ProfessionalTabFrame>
  );
}
