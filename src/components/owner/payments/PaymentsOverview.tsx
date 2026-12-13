"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { ChevronRight, CircleX, Clock3, CreditCard, Download, LoaderCircle, RotateCcw, ShieldCheck } from "lucide-react";
import { AuthorityNotice } from "@/components/owner/bookings/booking-ui";
import { TableHead, toCsv } from "@/components/owner/clients/client-ui";
import { downloadCsv } from "@/components/owner/dashboard/export-report";
import { PAYMENTS_TODAY } from "@/components/owner/payments/payments-data";
import { PageFooter, RefundStateCell, TxStatusPill, stamp } from "@/components/owner/payments/payment-ui";
import {
  ALL,
  customRangeError,
  dateOptions,
  dayOf,
  filterRefunds,
  filterTransactions,
  paymentStatuses,
  paymentSummary,
  rangeLabel,
  refundSources,
  refundStates,
  refundTypes,
  sortOptions,
  usePayments,
  usePaymentsFilters,
  type DateOption,
  type PaymentsFilters,
  type RecordTab,
  type SortKey,
} from "@/components/owner/payments/use-payments";
import { EmptyRows, FilterSelect, MetricTile, Pagination, SearchInput, actionClass, formatClock, inputClass, primaryClass } from "@/components/owner/professionals/ui";
import { cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { formatUsd } from "@/lib/currency";
import { useHydrated } from "@/lib/owner-storage";

const PAGE_SIZE = 8;
const dayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const dayLabel = (iso: string) => dayFmt.format(new Date(`${dayOf(iso)}T00:00:00Z`));
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export const transactionHref = (id: string) => `/owner/payments/transactions/${id}`;
export const refundHref = (id: string) => `/owner/payments/refunds/${id}`;

/** Two-line date cell: "Oct 12, 2026" / "9:42 AM ET". */
function DateCell({ iso }: { iso: string }) {
  return (
    <>
      <p className="text-[12px] leading-[1.45] text-foreground">{dayLabel(iso)}</p>
      <p className="text-[11px] leading-[1.45] text-muted-foreground">{formatClock(iso)} ET</p>
    </>
  );
}

function People({ client, professional }: { client: string; professional: string }) {
  return (
    <>
      <p className="text-[12px] leading-[1.45] font-medium text-foreground">{client}</p>
      <p className="text-[11px] leading-[1.45] text-muted-foreground">{professional}</p>
    </>
  );
}

/** Clickable table row: the whole row opens the record, inner links keep working. */
function RecordRow({ href, selected, onOpen, children }: { href: string; selected: boolean; onOpen: () => void; children: ReactNode }) {
  const router = useRouter();
  return (
    <tr
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a,button")) return;
        onOpen();
        router.push(href);
      }}
      className={`h-[62px] cursor-pointer border-b border-border align-middle transition last:border-0 ${
        selected ? "bg-primary-soft/70 shadow-[inset_3px_0_0_var(--primary)]" : "hover:bg-primary-soft/30"
      }`}
    >
      {children}
    </tr>
  );
}

/** Owner "Payments overview" (Figma 57:9070). */
export function PaymentsOverview() {
  const hydrated = useHydrated();
  const store = usePayments();
  const { transactions } = store;
  const { filters, patch, reset, active } = usePaymentsFilters();
  const [page, setPage] = useState(1);

  const txRows = useMemo(() => filterTransactions(transactions, filters), [transactions, filters]);
  const refundRows = useMemo(() => filterRefunds(transactions, filters), [transactions, filters]);
  const summary = useMemo(() => paymentSummary(transactions, filters), [transactions, filters]);
  const refundCount = useMemo(() => transactions.reduce((count, tx) => count + tx.refunds.length, 0), [transactions]);
  const rangeProblem = customRangeError(filters);

  const onRefunds = filters.tab === "refunds";
  const total = onRefunds ? refundRows.length : txRows.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const slice = <T,>(rows: readonly T[]) => rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const options = useMemo(() => {
    const unique = (values: string[]) => [...new Set(values.filter(Boolean))].sort();
    return {
      professionals: unique(transactions.map((tx) => tx.professional)),
      clients: unique(transactions.map((tx) => tx.client)),
      methods: unique(transactions.map((tx) => tx.methodBrand)),
    };
  }, [transactions]);

  const update = (next: Partial<PaymentsFilters>) => {
    patch(next);
    setPage(1);
  };
  const clearFilters = () => {
    reset();
    setPage(1);
  };

  const exportCsv = () => {
    const file = onRefunds ? "mypaydesk-refunds.csv" : "mypaydesk-payments.csv";
    const csv = onRefunds
      ? toCsv(
          ["Refund", "Payment", "Booking", "Client", "Professional", "Amount (USD)", "% of payment", "Type", "Source", "Category", "Requested (ET)", "Completed (ET)", "Processor reference"],
          refundRows.map(({ refund, tx }) => [
            refund.id,
            tx.id,
            tx.bookingId,
            tx.client,
            tx.professional,
            refund.amount.toFixed(2),
            refund.percent,
            refund.type,
            refund.source,
            refund.category,
            stamp(refund.requestedAt),
            stamp(refund.completedAt),
            refund.processorRef,
          ]),
        )
      : toCsv(
          ["Payment", "Booking", "Client", "Professional", "Service", "Amount (USD)", "Payment status", "Refund status", "Refunded (USD)", "Net (USD)", "MyPayDesk fee 5% (USD)", "Method", "Payment date (ET)", "Processor reference"],
          txRows.map((tx) => [
            tx.id,
            tx.bookingId,
            tx.client,
            tx.professional,
            tx.service,
            tx.amount.toFixed(2),
            tx.status,
            tx.refundState,
            tx.refunded.toFixed(2),
            tx.net.toFixed(2),
            tx.fee.toFixed(2),
            tx.methodLabel,
            stamp(tx.createdAt),
            tx.processorRef,
          ]),
        );
    downloadCsv(file, csv);
    store.logExport({ file, scope: `${onRefunds ? "Refunds" : "Transactions"} · ${rangeLabel(filters)}${active ? " · filtered" : ""}`, rows: total });
    showToast(`Exported ${plural(total, onRefunds ? "refund" : "transaction")}${active ? " (filtered)" : ""}`);
  };

  const lastExport = store.records.exports[0];
  const tabs: { id: RecordTab; label: string; count: number }[] = [
    { id: "transactions", label: "All transactions", count: transactions.length },
    { id: "refunds", label: "Refunds", count: refundCount },
  ];

  return (
    <div className="space-y-6">
      {/* Figma "Page heading" */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl leading-[1.45] font-semibold tracking-tight text-foreground sm:text-[28px]">Payments overview</h1>
          <p className="mt-1 text-[13px] leading-[1.45] text-muted-foreground">Monitor service payments and refunds across all clients and professionals.</p>
        </div>
        <button type="button" onClick={exportCsv} disabled={!hydrated || total === 0 || Boolean(rangeProblem)} className={actionClass}>
          <Download className="size-4" aria-hidden />
          Export records
        </button>
      </div>

      {/* Figma "Payment summaries" */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Service payments processed"
          value={hydrated ? formatUsd(summary.processed.amount) : "—"}
          context={hydrated ? `${plural(summary.processed.count, "successful payment")}` : "Loading…"}
          icon={<CreditCard className="size-4" aria-hidden />}
        />
        <MetricTile
          label="Refunded amount"
          value={hydrated ? formatUsd(summary.refunded.amount) : "—"}
          context={hydrated ? `${plural(summary.refunded.count, "completed refund")}` : "Loading…"}
          icon={<RotateCcw className="size-4" aria-hidden />}
        />
        <MetricTile
          label="Pending payments"
          value={hydrated ? formatUsd(summary.pending.amount) : "—"}
          context={hydrated ? `${plural(summary.pending.count, "payment")} awaiting confirmation` : "Loading…"}
          icon={<Clock3 className="size-4" aria-hidden />}
        />
        <MetricTile
          label="Failed payments"
          value={hydrated ? formatUsd(summary.failed.amount) : "—"}
          context={hydrated ? `${plural(summary.failed.count, "unsuccessful payment")}` : "Loading…"}
          icon={<CircleX className="size-4" aria-hidden />}
        />
      </div>
      <p className="-mt-2 flex flex-wrap justify-between gap-2 text-[11px] leading-[1.45] text-muted-foreground">
        <span>Service-payment volume, not MyPayDesk revenue or earnings. MyPayDesk keeps a 5% platform fee on captured payments.</span>
        <span>{rangeLabel(filters)} · USD</span>
      </p>

      {/* Figma "Transaction list" */}
      <section className={`overflow-hidden ${cardClassName}`}>
        <div className="flex min-h-[54px] flex-wrap items-center justify-between gap-x-6 border-b border-border px-5">
          <div role="tablist" aria-label="Record type" className="flex h-[54px] gap-6">
            {tabs.map((tab) => {
              const selected = filters.tab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => update({ tab: tab.id })}
                  className={`-mb-px flex items-center gap-[7px] border-b-2 text-[13px] leading-[1.45] font-semibold transition ${
                    selected ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                  <span className="text-[11px] font-normal">{hydrated ? tab.count : "…"}</span>
                </button>
              );
            })}
          </div>
          <p className="py-2 text-[11px] leading-[1.45] text-muted-foreground">
            {filters.selected ? `Selected record ${filters.selected} highlighted` : "Platform-wide records"} · {sortOptions[filters.sort]}
          </p>
        </div>

        {/* Figma "Search and filters" */}
        <div className="space-y-3 border-b border-border px-5 py-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <SearchInput
              label={onRefunds ? "Search refunds" : "Search transactions"}
              value={filters.query}
              onChange={(query) => update({ query })}
              placeholder="Search reference, booking, client or professional"
            />
            <FilterSelect
              label="Date"
              value={filters.date}
              highlight={filters.date !== "all"}
              onChange={(date) => update({ date: date as DateOption })}
              options={Object.entries(dateOptions).map(([value, label]) => ({ value, label: `Date: ${label}` }))}
            />
            {onRefunds ? (
              <>
                <FilterSelect
                  label="Refund type"
                  value={filters.refundType}
                  highlight={filters.refundType !== ALL}
                  onChange={(refundType) => update({ refundType })}
                  options={[{ value: ALL, label: "Type: All" }, ...refundTypes.map((value) => ({ value, label: value }))]}
                />
                <FilterSelect
                  label="Refund source"
                  value={filters.source}
                  highlight={filters.source !== ALL}
                  onChange={(source) => update({ source })}
                  options={[{ value: ALL, label: "Source: All" }, ...refundSources.map((value) => ({ value, label: value }))]}
                />
              </>
            ) : (
              <>
                <FilterSelect
                  label="Payment status"
                  value={filters.payment}
                  highlight={filters.payment !== ALL}
                  onChange={(payment) => update({ payment })}
                  options={[{ value: ALL, label: "Payment: All" }, ...paymentStatuses.map((value) => ({ value, label: value }))]}
                />
                <FilterSelect
                  label="Refund status"
                  value={filters.refundState}
                  highlight={filters.refundState !== ALL}
                  onChange={(refundState) => update({ refundState })}
                  options={[{ value: ALL, label: "Refund: All" }, ...refundStates.map((value) => ({ value, label: value === "Partial" || value === "Full" ? `${value} refund` : value }))]}
                />
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <FilterSelect
              label="Professional"
              value={filters.professional}
              highlight={filters.professional !== ALL}
              onChange={(professional) => update({ professional })}
              options={[{ value: ALL, label: "Professional: All" }, ...options.professionals.map((value) => ({ value, label: value }))]}
            />
            <FilterSelect
              label="Client"
              value={filters.client}
              highlight={filters.client !== ALL}
              onChange={(client) => update({ client })}
              options={[{ value: ALL, label: "Client: All" }, ...options.clients.map((value) => ({ value, label: value }))]}
            />
            <FilterSelect
              label="Payment method"
              value={filters.method}
              highlight={filters.method !== ALL}
              onChange={(method) => update({ method })}
              options={[{ value: ALL, label: "Method: All" }, ...options.methods.map((value) => ({ value, label: value }))]}
            />
            <FilterSelect
              label="Sort records"
              value={filters.sort}
              onChange={(sort) => update({ sort: sort as SortKey })}
              options={Object.entries(sortOptions).map(([value, label]) => ({ value, label: `Sort: ${label}` }))}
            />
            <button
              type="button"
              onClick={clearFilters}
              disabled={!active}
              className="inline-flex h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold text-primary hover:bg-primary-soft disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Reset filters
            </button>
          </div>
          {filters.date === "custom" && (
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-[12px] font-semibold text-foreground">
                From
                <input
                  type="date"
                  value={filters.from}
                  max={filters.to || undefined}
                  onChange={(event) => update({ from: event.target.value })}
                  aria-invalid={Boolean(rangeProblem)}
                  className={`mt-1 block w-44 ${inputClass}`}
                />
              </label>
              <label className="text-[12px] font-semibold text-foreground">
                To
                <input
                  type="date"
                  value={filters.to}
                  min={filters.from || undefined}
                  onChange={(event) => update({ to: event.target.value })}
                  aria-invalid={Boolean(rangeProblem)}
                  className={`mt-1 block w-44 ${inputClass}`}
                />
              </label>
              {rangeProblem ? (
                <p role="alert" className="pb-2.5 text-[11px] text-danger">
                  {rangeProblem} Showing all dates until it&apos;s fixed.
                </p>
              ) : (
                <p className="pb-2.5 text-[11px] text-muted-foreground">Payment dates in America/New_York · snapshot {PAYMENTS_TODAY}</p>
              )}
            </div>
          )}
        </div>

        {!hydrated ? (
          <div className="flex h-[420px] items-center justify-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
            Loading payments…
          </div>
        ) : total === 0 ? (
          <EmptyRows
            title={onRefunds ? "No refunds match these filters" : "No transactions match these filters"}
            description="Try another payment, refund or booking reference, or widen the date, status, people and method filters."
            action={
              active ? (
                <button type="button" onClick={clearFilters} className={primaryClass}>
                  <RotateCcw className="size-4" aria-hidden />
                  Reset filters
                </button>
              ) : undefined
            }
          />
        ) : onRefunds ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <TableHead
                columns={[
                  { label: "Refund reference", className: "w-[150px]" },
                  { label: "Transaction", className: "w-[110px]" },
                  { label: "Booking", className: "w-[100px]" },
                  { label: "Client / Professional", className: "w-[170px]" },
                  { label: "Amount", className: "w-[100px]" },
                  { label: "Type", className: "w-[150px]" },
                  { label: "Completed ↓", className: "w-[120px]" },
                  { label: <span className="sr-only">Open</span> },
                ]}
              />
              <tbody>
                {slice(refundRows).map(({ refund, tx }) => {
                  const selected = filters.selected === refund.id;
                  return (
                    <RecordRow key={refund.id} href={refundHref(refund.id)} selected={selected} onOpen={() => patch({ selected: refund.id })}>
                      <td className="pl-5">
                        <Link href={refundHref(refund.id)} onClick={() => patch({ selected: refund.id })} className="text-[12px] leading-[1.45] font-semibold text-primary hover:underline">
                          {refund.id}
                        </Link>
                        <p className="text-[11px] leading-[1.45] text-primary">{selected ? "Selected record" : refund.category}</p>
                      </td>
                      <td>
                        <Link href={transactionHref(tx.id)} className="text-[12px] text-primary hover:underline">
                          {tx.id}
                        </Link>
                      </td>
                      <td>
                        <Link href={`/owner/bookings/${tx.bookingId}`} className="text-[12px] text-primary hover:underline">
                          {tx.bookingId}
                        </Link>
                      </td>
                      <td>
                        <People client={tx.client} professional={tx.professional} />
                      </td>
                      <td className="text-[12px] font-semibold text-foreground tabular-nums">{formatUsd(refund.amount)}</td>
                      <td>
                        <StatusPill tone={refund.type === "Full refund" ? "neutral" : "info"}>{refund.type}</StatusPill>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{refund.source}</p>
                      </td>
                      <td>
                        <DateCell iso={refund.completedAt} />
                      </td>
                      <td className="pr-5 text-right">
                        <Link href={refundHref(refund.id)} onClick={() => patch({ selected: refund.id })} aria-label={`Open ${refund.id}`} className="inline-flex rounded-md p-1.5 text-muted-foreground hover:bg-primary-soft hover:text-primary">
                          <ChevronRight className="size-4" aria-hidden />
                        </Link>
                      </td>
                    </RecordRow>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <TableHead
                columns={[
                  { label: "Transaction reference", className: "w-[150px]" },
                  { label: "Booking", className: "w-[100px]" },
                  { label: "Client / Professional", className: "w-[180px]" },
                  { label: "Amount", className: "w-[90px]" },
                  { label: "Payment status", className: "w-[150px]" },
                  { label: "Refund status", className: "w-[140px]" },
                  { label: "Payment date", className: "w-[120px]" },
                  { label: <span className="sr-only">Open</span> },
                ]}
              />
              <tbody>
                {slice(txRows).map((tx) => {
                  const selected = filters.selected === tx.id;
                  return (
                    <RecordRow key={tx.id} href={transactionHref(tx.id)} selected={selected} onOpen={() => patch({ selected: tx.id })}>
                      <td className="pl-5">
                        <Link href={transactionHref(tx.id)} onClick={() => patch({ selected: tx.id })} className="text-[12px] leading-[1.45] font-semibold text-primary hover:underline">
                          {tx.id}
                        </Link>
                        <p className="text-[11px] leading-[1.45] text-muted-foreground">{selected ? <span className="text-primary">Selected record</span> : tx.methodLabel}</p>
                      </td>
                      <td>
                        <Link href={`/owner/bookings/${tx.bookingId}`} className="text-[12px] text-primary hover:underline">
                          {tx.bookingId}
                        </Link>
                      </td>
                      <td>
                        <People client={tx.client} professional={tx.professional} />
                      </td>
                      <td className="text-[12px] font-semibold text-foreground tabular-nums">{formatUsd(tx.amount)}</td>
                      <td>
                        <TxStatusPill status={tx.status} />
                      </td>
                      <td>
                        <RefundStateCell tx={tx} />
                      </td>
                      <td>
                        <DateCell iso={tx.createdAt} />
                      </td>
                      <td className="pr-5 text-right">
                        <Link href={transactionHref(tx.id)} onClick={() => patch({ selected: tx.id })} aria-label={`Open ${tx.id}`} className="inline-flex rounded-md p-1.5 text-muted-foreground hover:bg-primary-soft hover:text-primary">
                          <ChevronRight className="size-4" aria-hidden />
                        </Link>
                      </td>
                    </RecordRow>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {hydrated && total > 0 && <Pagination page={currentPage} pageSize={PAGE_SIZE} total={total} noun={onRefunds ? "refunds" : "transactions"} onPage={setPage} />}
      </section>

      {/* Figma "Refund permission notice" — owner authority is granted in this build (see Bookings). */}
      <AuthorityNotice title="Refund authority granted" level="Granted" icon={<ShieldCheck className="size-[18px] text-primary" aria-hidden />}>
        As platform owner you can issue full or partial refunds on captured payments, remind clients about pending or failed payments, and add internal notes. Every action is logged on the
        record.
      </AuthorityNotice>

      <PageFooter right={lastExport ? `Last export ${stamp(lastExport.at)} · ${lastExport.file} · ${plural(lastExport.rows, "row")}` : "Snapshot Oct 11, 2026 · times in ET · USD"} />
    </div>
  );
}
