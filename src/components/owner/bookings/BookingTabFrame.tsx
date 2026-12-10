import { Suspense, type ReactNode } from "react";
import { BookingRecordGate, BookingTabSkeleton } from "@/components/owner/bookings/BookingDetail";

/** Server wrapper for a booking tab page: the record (route param + localStorage) resolves inside Suspense. */
export function BookingTabFrame({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<BookingTabSkeleton />}>
      <BookingRecordGate>{children}</BookingRecordGate>
    </Suspense>
  );
}
