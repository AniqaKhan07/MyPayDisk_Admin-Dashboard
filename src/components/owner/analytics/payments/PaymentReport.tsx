"use client";

import { useMemo, useState } from "react";
import { formatNumber, formatUsdShort } from "@/lib/analytics/format";
import { analyticsMeta as meta } from "@/lib/analytics/overview-data";
import {
  attempts,
  paymentBarGroups,
  paymentLegend,
  paymentStats,
  paymentSummary,
  professionalOptions,
  statusOptions,
  transactionStatusRows,
  transactions,
} from "@/lib/analytics/payments-data";
import { ChartCard } from "../charts/ChartCard";
import { GroupedBarChart } from "../charts/GroupedBarChart";
import { FilterBar, type FilterField } from "../filters/FilterBar";
import { InfoNote } from "../InfoNote";
import { SampleDataBanner } from "../overview/SampleDataNotice";
import { StatGrid } from "../overview/StatCard";
import { ReportFooter } from "../ReportFooter";
import { StatusProgressPanel } from "./StatusProgressPanel";
import { TransactionTable } from "./TransactionTable";

const PAGE_SIZE = 6;

export function PaymentsReport() {
  const [status, setStatus] = useState("all");
  const [professional, setProfessional] = useState("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () =>
      transactions.filter(
        (t) => (status === "all" || t.status === status) && (professional === "all" || t.professional.id === professional),
      ),
    [status, professional],
  );
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const isFiltered = filtered.length !== transactions.length;

  const withReset = (set: (v: string) => void) => (value: string) => {
    set(value);
    setPage(1);
  };

  const fields: FilterField[] = [
    { id: "status-filter", label: "Status", value: status, options: statusOptions, onChange: withReset(setStatus) },
    { id: "professional-filter", label: "Professional", value: professional, options: professionalOptions, onChange: withReset(setProfessional) },
  ];

  return (
    <div className="space-y-6">
      <FilterBar rangeLabel={meta.rangeLabel} currency={meta.currency} fields={fields} />
      <SampleDataBanner rangeLabel={meta.rangeLabel} currency={meta.currency} shownBelow={false} />
      <StatGrid stats={paymentStats} />

      <InfoNote title="Service payment volume, not platform revenue">
        Professional service payments only; subscriptions are excluded. After-refund volume is not platform earnings, a professional
        payout or profit. Pending and failed amounts are excluded from successful gross volume.
      </InfoNote>

      <div className="grid gap-5 lg:grid-cols-[1.9fr_1fr]">
        <ChartCard
          title="Service payments & refunds"
          subtitle="Successful gross service payments and completed refunds · Five-day totals"
          badge={meta.currency}
          legend={paymentLegend}
          showSampleNote={false}
          footerStyle="plain"
          footer={`Sep 2026 · ${meta.currency} per bucket · Refunds shown separately, not stacked on gross payments.`}
        >
          <GroupedBarChart groups={paymentBarGroups} formatY={formatUsdShort} intervals={4} ariaLabel="Gross service payments and refunds per five-day bucket" />
        </ChartCard>

        <StatusProgressPanel
          title="Transaction status"
          subtitle={`${formatNumber(attempts)} attempts · Mutually exclusive statuses`}
          badge="Count"
          rows={transactionStatusRows}
          unit="attempts"
          note={{
            title: `${paymentSummary.refundRecords} completed refund records`,
            text: "Refunds relate to succeeded transactions. They are a subset, not a fourth transaction status.",
          }}
        />
      </div>

      <TransactionTable
        title="Service payment transactions"
        subtitle={`${isFiltered ? "Filtered" : "All"} ${formatNumber(filtered.length)} attempts · Latest first · Related profiles and bookings are linked`}
        badge="Service payments only"
        rows={rows}
        page={page}
        pageSize={PAGE_SIZE}
        total={filtered.length}
        onPageChange={setPage}
      />

      <InfoNote title="How to read this report">
        Gross is successful service payment value; refunded amount is completed refunds linked to successful payments. A fully refunded
        transaction remains Succeeded. No profit is calculated: costs and financial rules have not been supplied.
      </InfoNote>

      <ReportFooter right="As of Sep 30 2026" />
    </div>
  );
}