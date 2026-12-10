import type { Metadata } from "next";
import { ProfessionalTabFrame } from "@/components/owner/professionals/ProfessionalTabFrame";
import { EventsTab } from "@/components/owner/professionals/tabs/EventsTab";

export const metadata: Metadata = { title: "Event types" };

/** Figma "Professional Details — Events (57:6346)". */
export default function Page() {
  return (
    <ProfessionalTabFrame>
      <EventsTab />
    </ProfessionalTabFrame>
  );
}
