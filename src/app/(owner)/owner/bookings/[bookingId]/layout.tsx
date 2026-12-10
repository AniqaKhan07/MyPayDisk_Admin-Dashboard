import { Suspense, type ReactNode } from "react";
import { BookingDetailHeader, BookingHeaderSkeleton, BookingUiProvider } from "@/components/owner/bookings/BookingDetail";

/**
 * Shared header, tabs and owner actions for every booking detail frame.
 * `{children}` always renders (never behind the header's Suspense or a hydration check), so
 * Next.js can validate each tab segment for instant navigation. The header and each tab read the
 * route param inside their own <Suspense> boundary.
 */
export default function BookingDetailLayout({ children }: { children: ReactNode }) {
  return (
    <BookingUiProvider>
      <div className="space-y-6">
        <Suspense fallback={<BookingHeaderSkeleton />}>
          <BookingDetailHeader />
        </Suspense>
        {children}
      </div>
    </BookingUiProvider>
  );
}
