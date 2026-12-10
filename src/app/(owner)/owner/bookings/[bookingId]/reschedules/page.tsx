import type { Metadata } from "next";
import { BookingTabFrame } from "@/components/owner/bookings/BookingTabFrame";
import { BookingReschedulesTab } from "@/components/owner/bookings/tabs/BookingReschedulesTab";

export const metadata: Metadata = { title: "Reschedule history" };

/** Figma "Booking Reschedule History (57:7637)". */
export default function Page() {
  return (
    <BookingTabFrame>
      <BookingReschedulesTab />
    </BookingTabFrame>
  );
}
