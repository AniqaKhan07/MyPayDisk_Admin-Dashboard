import type { Metadata } from "next";
import { ProfessionalTabFrame } from "@/components/owner/professionals/ProfessionalTabFrame";
import { BookingsTab } from "@/components/owner/professionals/tabs/BookingsTab";

export const metadata: Metadata = { title: "Professional bookings" };

/** Figma "Professional Details — Bookings (57:6079)". */
export default function Page() {
  return (
    <ProfessionalTabFrame>
      <BookingsTab />
    </ProfessionalTabFrame>
  );
}
