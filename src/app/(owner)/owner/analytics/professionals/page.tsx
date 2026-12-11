import type { Metadata } from "next";
import { ReportShell } from "@/components/owner/analytics/ReportShell";
import { ProfessionalsReport } from "@/components/owner/analytics/professionals/ProfessionalsReport";

export const metadata: Metadata = { title: "Professional Performance Report" };

export default function ProfessionalsReportPage() {
  return (
    <ReportShell
      title="Professional Performance Report"
      description="Explore professional-related bookings and activity without assuming rankings or performance outcomes."
    >
      <ProfessionalsReport />
    </ReportShell>
  );
}