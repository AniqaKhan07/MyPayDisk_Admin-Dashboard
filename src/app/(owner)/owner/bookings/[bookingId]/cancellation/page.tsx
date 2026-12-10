import type { Metadata } from "next";
import { BookingTabFrame } from "@/components/owner/bookings/BookingTabFrame";
import { BookingCancellationTab } from "@/components/owner/bookings/tabs/BookingCancellationTab";

export const metadata: Metadata = { title: "Cancellation details" };

/** Figma "Booking Cancellation Details (57:7360)". */
export default function Page() {
  return (
    <BookingTabFrame>
      <BookingCancellationTab />
    </BookingTabFrame>
  );
}
