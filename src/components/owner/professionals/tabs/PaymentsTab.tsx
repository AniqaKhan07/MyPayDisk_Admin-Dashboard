"use client";

import Link from "next/link";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { formatLongDate } from "@/components/owner/calendar/calendar-utils";
import { useProfessional } from "@/components/owner/professionals/ProfessionalDetail";
import { EmptyRows, FieldRows, FilterSelect, MetricTile, Pagination, SearchInput, actionClass, primaryClass } from "@/components/owner/professionals/ui";
import { ALL, PLATFORM_FEE_RATE, useDetailFilters, type PaymentStatus } from "@/components/owner/professionals/use-professionals";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill, type PillTone } from "@/components/owner/shared/StatusPill";
import { formatUsd } from "@/lib/currency";

const PAGE_SIZE = 5;
const paymentTone: Record<PaymentStatus, PillTone> = { Paid: "success", Pending: "warning", Refunded: "neutral", Failed: "danger" };

/** Figma "Professional Details — Payments" (57:5520). Rows come from this professional's bookings. */
export function PaymentsTab() {
  const { record, stats } = useProfessional();
  const { filters, patch } = useDetailFilters();
  const [page, setPage] = useState(1);
  const payments = stats.payments;
  const needle = filters.paymentsQuery.trim().toLowerCase();
  const rows = payments.filter(
    (row) => (filters.paymentsStatus === ALL || row.status === filters.paymentsStatus) && (!needle || [row.id, row.bookingId, row.client, row.service].join(" ").toLowerCase().includes(needle)),
  );
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const sum = (status: PaymentStatus) => payments.filter((row) => row.status === status).reduce((total, row) => total + row.amount, 0);
  const paid = sum("Paid");
  const fees = payments.filter((row) => row.status === "Paid").reduce((total, row) => total + row.fee, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Payments received" value={formatUsd(paid)} context={`${payments.filter((row) => row.status === "Paid").length} bookings paid at checkout`} />
        <MetricTile label="Awaiting payment" value={formatUsd(sum("Pending"))} context="Pending bookings, charged on confirmation" />
        <MetricTile label="MyPayDesk fees" value={formatUsd(fees)} context={`${PLATFORM_FEE_RATE * 100}% platform fee on paid bookings`} />
        <MetricTile label="Refunded" value={formatUsd(Math.abs(sum("Refunded")))} context={`${payments.filter((row) => row.status === "Refunded").length} cancelled bookings refunded`} />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <SearchInput
          label="Search payments"
          value={filters.paymentsQuery}
          onChange={(paymentsQuery) => {
            patch({ paymentsQuery });
            setPage(1);
          }}
          placeholder="Search payment ID, booking ID, client or service"
        />
        <FilterSelect
          label="Payment status"
          value={filters.paymentsStatus}
          highlight={filters.paymentsStatus !== ALL}
          onChange={(paymentsStatus) => {
            patch({ paymentsStatus });
            setPage(1);
          }}
          options={[{ value: ALL, label: "All statuses" }, ...(["Paid", "Pending", "Failed", "Refunded"] as const).map((status) => ({ value: status, label: status }))]}
        />
      </div>

      <Panel title="Payment records" aside={{ label: `Client payments for ${record.name}'s bookings · USD` }}>
        {rows.length === 0 ? (
          <EmptyRows
            title={payments.length ? "No payments match" : "No payments yet"}
            description={payments.length ? "Try another ID, client or service, or clear the status filter." : "Payments appear here once this professional takes paid bookings."}
            action={
              payments.length ? (
                <button type="button" onClick={() => patch({ paymentsQuery: "", paymentsStatus: ALL })} className={primaryClass}>
                  <RotateCcw className="size-4" aria-hidden />
                  Reset filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead>
                  <tr className="h-[38px] border-b border-border/80 bg-surface/60 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                    <th className="pl-5 font-semibold">Payment</th>
                    <th className="font-semibold">Booking &amp; client</th>
                    <th className="font-semibold">Date</th>
                    <th className="font-semibold">Amount</th>
                    <th className="font-semibold">Status</th>
                    <th className="font-semibold">Service</th>
                    <th className="pr-5 font-semibold">Platform fee</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((row) => (
                    <tr key={row.id} className="h-16 border-b border-border/60 last:border-0 hover:bg-primary-soft/30">
                      <td className="pl-5">
                        {row.status !== "Pending" ? (
                          <Link
                            href={row.kind === "refund" ? `/owner/payments/refunds/${row.id}` : `/owner/payments/transactions/${row.id}`}
                            className="text-[13px] font-semibold text-primary hover:underline"
                          >
                            {row.id}
                          </Link>
                        ) : (
                          <span className="text-[13px] font-semibold text-muted-foreground">Not charged yet</span>
                        )}
                      </td>
                      <td>
                        <Link href={`/owner/bookings/${row.bookingId}`} className="text-[13px] font-medium text-foreground hover:text-primary">
                          {row.bookingId}
                        </Link>
                        <p className="text-[11px] text-muted-foreground">{row.client}</p>
                      </td>
                      <td className="text-[12px] text-[#4b5468]">{formatLongDate(row.date)}</td>
                      <td className={`text-[13px] font-semibold tabular-nums ${row.amount < 0 ? "text-danger" : "text-foreground"}`}>{formatUsd(row.amount)}</td>
                      <td>
                        <StatusPill tone={paymentTone[row.status]}>{row.status}</StatusPill>
                      </td>
                      <td className="text-[12px] text-foreground">{row.service}</td>
                      <td className="pr-5 text-[12px] text-[#4b5468] tabular-nums">{row.fee ? formatUsd(row.fee) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} noun="payments" onPage={setPage} />
          </>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Payout account">
          <FieldRows
            rows={[
              { label: "Payout method", value: `Stripe Connect · ${record.businessName}` },
              { label: "Schedule", value: record.status === "Active" ? "Weekly, every Monday" : "Paused while account is not active" },
            ]}
          />
        </Panel>
        <Panel title="Financial controls">
          <div className="space-y-3 px-5 py-4">
            <p className="text-[12px] leading-[1.45] text-muted-foreground">
              Refunds, disputes and transaction-level adjustments are managed in Payments &amp; Refunds so every money movement has one audit trail.
            </p>
            <Link href="/owner/payments" className={actionClass}>
              Open Payments &amp; Refunds
            </Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}
