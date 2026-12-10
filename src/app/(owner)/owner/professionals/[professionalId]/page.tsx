import type { Metadata } from "next";
import { ProfessionalTabFrame } from "@/components/owner/professionals/ProfessionalTabFrame";
import { OverviewTab } from "@/components/owner/professionals/tabs/OverviewTab";

export const metadata: Metadata = { title: "Professional overview" };

/** Figma "Professional Details — Overview (57:6590)". */
export default function Page() {
  return (
    <ProfessionalTabFrame>
      <OverviewTab />
    </ProfessionalTabFrame>
  );
}
