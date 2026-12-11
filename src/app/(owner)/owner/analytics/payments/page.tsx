import type { Metadata } from "next";
import { ReportShell } from "@/components/owner/analytics/ReportShell";
import { PaymentsReport } from "@/components/owner/analytics/payments/PaymentReport";

export const metadata: Metadata = { title: "Payments & Refunds Report" };

export default function PaymentsReportPage() {
  return (
    <ReportShell
      title="Payments & Refunds Report"
      description="Review professional service payments, transaction outcomes and completed refunds for the selected period."
    >
      <PaymentsReport />
    </ReportShell>
  );
}