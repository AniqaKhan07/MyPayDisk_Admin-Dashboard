import type { Metadata } from "next";
import { ProfessionalTabFrame } from "@/components/owner/professionals/ProfessionalTabFrame";
import { CalendarTab } from "@/components/owner/professionals/tabs/CalendarTab";

export const metadata: Metadata = { title: "Professional calendar" };

/** Figma "Professional Details — Calendar (57:5786)". */
export default function Page() {
  return (
    <ProfessionalTabFrame>
      <CalendarTab />
    </ProfessionalTabFrame>
  );
}
