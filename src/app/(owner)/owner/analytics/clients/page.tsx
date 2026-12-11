import type { Metadata } from "next";
import { ReportShell } from "@/components/owner/analytics/ReportShell";
import { ClientsReport } from "@/components/owner/analytics/clients/ClientsReport";

export const metadata: Metadata = { title: "Client Activity Report" };

export default function ClientsReportPage() {
  return (
    <ReportShell
      title="Client Activity Report"
      description="Track client registrations, booking activity and engagement trends for the selected reporting period."
    >
      <ClientsReport />
    </ReportShell>
  );
}