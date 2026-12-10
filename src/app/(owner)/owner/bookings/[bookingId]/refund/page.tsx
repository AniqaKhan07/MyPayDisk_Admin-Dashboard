import type { Metadata } from "next";
import { BookingTabFrame } from "@/components/owner/bookings/BookingTabFrame";
import { BookingRefundTab } from "@/components/owner/bookings/tabs/BookingRefundTab";

export const metadata: Metadata = { title: "Refund outcome" };

/** Figma "Booking Refund Outcome Details (57:7100)". */
export default function Page() {
  return (
    <BookingTabFrame>
      <BookingRefundTab />
    </BookingTabFrame>
  );
}
