"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleAlert, CircleCheck, Download, Send } from "lucide-react";
import { formatLongDate } from "@/components/owner/calendar/calendar-utils";
import { useClient } from "@/components/owner/clients/ClientDetail";
import { TabHeading, TableHead, paymentTone, toCsv } from "@/components/owner/clients/client-ui";
import { downloadCsv } from "@/components/owner/dashboard/export-report";
import { useClientDetailFilters } from "@/components/owner/clients/use-clients";
import { EmptyRows, MetricTile, Pagination, SearchInput, actionClass, formatDateTime, primaryClass } from "@/components/owner/professionals/ui";
import { ConfirmModal } from "@/components/owner/shared/ConfirmModal";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { formatUsd } from "@/lib/currency";

const PAGE_SIZE = 8;

/** Figma "Client Details — Payments" (57:2944). */
export function ClientPaymentsTab() {
  const { record, stats, sendPaymentReminder } = useClient();
  const { filters, patch } = useClientDetailFilters();
  const [page, setPage] = useState(1);
  const [confirming, setConfirming] = useState(false);

  const needle = filters.paymentsQuery.trim().toLowerCase();
  const rows = stats.payments.filter(
    (row) => !needle || [row.id, row.bookingId, row.professional, row.service, row.status, row.method].join(" ").toLowerCase().includes(needle),
  );
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const lastReminder = record.activity.find((item) => item.title === "Payment reminder sent");

  const exportCsv = () => {
    const csv = toCsv(
      ["Transaction ID", "Booking", "Date", "Professional", "Service", "Amount (USD)", "Method", "Status"],
      stats.payments.map((row) => [row.status === "Pending" ? "Not charged yet" : row.id, row.bookingId, row.date, row.professional, row.service, row.amount.toFixed(2), row.method, row.status]),
    );
    downloadCsv(`${record.slug}-payments.csv`, csv);
    showToast(`Exported ${stats.payments.length} payments for ${record.name}`);
  };

  return (
    <div className="space-y-5">
      <TabHeading title="Payments" description={`Charges and refunds for ${record.name}'s bookings. Clients pay when they book; cancellations are refunded.`}>
        <button type="button" onClick={exportCsv} disabled={stats.payments.length === 0} className={actionClass}>
          <Download className="size-4" aria-hidden />
          Export payments
        </button>
      </TabHeading>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricTile label="Total paid" value={formatUsd(stats.totalPaid)} context={`Includes ${formatUsd(record.pastSpend)} before Oct 2026`} />
        <MetricTile label="Refunded" value={formatUsd(stats.refunded)} context={`${stats.payments.filter((row) => row.kind === "refund").length} cancelled bookings refunded`} />
        <MetricTile label="Outstanding" value={formatUsd(stats.outstanding)} context={stats.outstanding > 0 ? "Failed or not yet charged" : "Nothing to collect"} />
      </div>

      {stats.outstanding > 0 ? (
        <div role="status" className="flex flex-wrap items-center gap-4 rounded-2xl border border-warning/30 bg-warning-soft px-5 py-4">
          <CircleAlert className="size-5 shrink-0 text-warning" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-foreground">
              {formatUsd(stats.outstanding)} outstanding across {stats.outstandingRows.length} booking{stats.outstandingRows.length === 1 ? "" : "s"}
            </p>
            <p className="text-[11px] leading-[1.45] text-[#4b5468]">
              {stats.outstandingRows.map((row) => `${row.bookingId} (${row.status === "Failed" ? "card declined" : "awaiting charge"})`).join(" · ")}
              {lastReminder ? ` · Last reminder ${formatDateTime(lastReminder.at)} ET` : ""}
            </p>
          </div>
          <button type="button" onClick={() => setConfirming(true)} className={primaryClass}>
            <Send className="size-4" aria-hidden />
            Send payment reminder
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-primary/15 bg-primary-soft/50 px-5 py-3.5">
          <CircleCheck className="size-5 text-success" aria-hidden />
          <p className="text-[12px] text-[#4b5468]">No outstanding balance. Every confirmed booking has been paid.</p>
        </div>
      )}

      <Panel title="Transactions" aside={{ label: `${rows.length} of ${stats.payments.length} transactions` }}>
        <div className="border-b border-border px-5 py-3">
          <SearchInput
            label="Search payments"
            value={filters.paymentsQuery}
            onChange={(paymentsQuery) => {
              patch({ paymentsQuery });
              setPage(1);
            }}
            placeholder="Search transaction, booking, professional or status"
          />
        </div>
        {rows.length === 0 ? (
          <EmptyRows
            title={stats.payments.length ? "No payments match" : "No payments yet"}
            description={stats.payments.length ? "Try a transaction ID, booking ID or status." : `${record.name} has no charges in this period.`}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <TableHead columns={[{ label: "Transaction ID" }, { label: "Date" }, { label: "Amount" }, { label: "Method" }, { label: "Booking" }, { label: "Status" }]} />
              <tbody>
                {rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((row) => (
                  <tr key={`${row.id}-${row.bookingId}`} className="h-16 border-b border-border last:border-0 hover:bg-primary-soft/30">
                    <td className="pl-5">
                      {row.status === "Pending" ? (
                        <span className="text-[13px] font-semibold text-muted-foreground">Not charged yet</span>
                      ) : (
                        <Link
                          href={row.kind === "refund" ? `/owner/payments/refunds/${row.id}` : `/owner/payments/transactions/${row.id}`}
                          className="text-[13px] font-semibold text-primary hover:underline"
                        >
                          {row.id}
                        </Link>
                      )}
                    </td>
                    <td className="text-[12px] text-[#4b5468]">{formatLongDate(row.date)}</td>
                    <td className={`text-[13px] font-semibold tabular-nums ${row.amount < 0 ? "text-danger" : "text-foreground"}`}>{formatUsd(row.amount)}</td>
                    <td className="max-w-[180px] truncate text-[12px] text-[#4b5468]">{row.kind === "refund" ? `Refund to ${row.method}` : row.method}</td>
                    <td>
                      <Link href={`/owner/bookings/${row.bookingId}`} className="text-[13px] font-medium text-foreground hover:text-primary">
                        {row.bookingId}
                      </Link>
                      <p className="text-[11px] text-muted-foreground">
                        {row.service} · {row.professional}
                      </p>
                    </td>
                    <td className="pr-5">
                      <StatusPill tone={paymentTone[row.status]}>{row.status}</StatusPill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {rows.length > 0 && <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} noun="transactions" onPage={setPage} />}
      </Panel>

      <ConfirmModal
        open={confirming}
        title="Send payment reminder?"
        description={`Emails ${record.email} a secure link to pay ${formatUsd(stats.outstanding)} for ${stats.outstandingRows.map((row) => row.bookingId).join(", ")}. The reminder is logged in the Activity Timeline.`}
        confirmLabel="Send reminder"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          sendPaymentReminder(record.id, `${formatUsd(stats.outstanding)} due · ${stats.outstandingRows.map((row) => row.bookingId).join(", ")} · emailed to ${record.email}`);
          setConfirming(false);
          showToast(`Payment reminder sent to ${record.email}`);
        }}
      />
    </div>
  );
}
