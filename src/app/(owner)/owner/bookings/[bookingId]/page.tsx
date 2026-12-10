import type { Metadata } from "next";
import { BookingTabFrame } from "@/components/owner/bookings/BookingTabFrame";
import { BookingOverviewTab } from "@/components/owner/bookings/tabs/BookingOverviewTab";

export const metadata: Metadata = { title: "Booking details" };

/** Figma "Owner Booking Details (57:7880)". */
export default function Page() {
  return (
    <BookingTabFrame>
      <BookingOverviewTab />
    </BookingTabFrame>
  );
}
