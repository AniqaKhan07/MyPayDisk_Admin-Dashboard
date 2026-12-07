import type { ReactNode } from "react";
import { DetailShell } from "@/components/owner/shared/DetailShell";
import { bookingTabs } from "@/config/owner-nav";

export default function BookingDetailLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ bookingId: string }>;
}) {
  return (
    <DetailShell
      title="Booking details"
      recordId={params.then((p) => p.bookingId)}
      rootPath="/owner/bookings"
      tabs={bookingTabs}
    >
      {children}
    </DetailShell>
  );
}
