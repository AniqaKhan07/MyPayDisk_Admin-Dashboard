import type { Metadata } from "next";
import { BookingsDirectory } from "@/components/owner/bookings/BookingsDirectory";

export const metadata: Metadata = { title: "All Bookings" };

/** Figma "All Bookings" (57:8125). */
export default function BookingsPage() {
  return <BookingsDirectory />;
}
