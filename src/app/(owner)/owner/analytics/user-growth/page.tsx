import type { Metadata } from "next";
import { ReportShell } from "@/components/owner/analytics/ReportShell";
import { UserGrowthReport } from "@/components/owner/analytics/user-growth/UserGrowthReport";

export const metadata: Metadata = { title: "User Growth Report" };

export default function UserGrowthReportPage() {
  return (
    <ReportShell
      title="User Growth Report"
      description="Understand registration trends and account status across professionals and clients."
    >
      <UserGrowthReport />
    </ReportShell>
  );
}