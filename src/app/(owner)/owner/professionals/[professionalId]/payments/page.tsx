import type { Metadata } from "next";
import { ProfessionalTabFrame } from "@/components/owner/professionals/ProfessionalTabFrame";
import { PaymentsTab } from "@/components/owner/professionals/tabs/PaymentsTab";

export const metadata: Metadata = { title: "Professional payments" };

/** Figma "Professional Details — Payments (57:5520)". */
export default function Page() {
  return (
    <ProfessionalTabFrame>
      <PaymentsTab />
    </ProfessionalTabFrame>
  );
}
