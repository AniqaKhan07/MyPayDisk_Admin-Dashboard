import type { Metadata } from "next";
import { ReportShell } from "@/components/owner/analytics/ReportShell";
import { BookingsReport } from "@/components/owner/analytics/bookings/BookingsReport";

export const metadata: Metadata = { title: "Bookings Report" };

export default function BookingsReportPage() {
  return (
    <ReportShell
      title="Bookings Report"
      description="Review booking volume, status outcomes and available professional or event breakdowns."
    >
      <BookingsReport />
    </ReportShell>
  );
}