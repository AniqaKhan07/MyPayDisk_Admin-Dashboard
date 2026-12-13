"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CalendarCheck, CalendarClock, CalendarDays, CalendarPlus, CalendarX, ChevronRight, Download, LoaderCircle, RotateCcw, ShieldCheck } from "lucide-react";
import { BookingStatusBadge, AuthorityNotice } from "@/components/owner/bookings/booking-ui";
import { NewBookingDialog } from "@/components/owner/bookings/BookingDialogs";
import { PLATFORM_BOOKINGS, bookingStatuses } from "@/components/owner/bookings/bookings-data";
import {
  ALL,
  applyBookingFilters,
  bookingMetrics,
  bookingSortOptions,
  dateOptions,
  formatSlot,
  useBookingFilters,
  useBookings,
  type BookingSortKey,
  type DateOption,
} from "@/components/owner/bookings/use-bookings";
import { formatTimeRange } from "@/components/owner/calendar/calendar-utils";
import { TableHead, paymentTone, toCsv } from "@/components/owner/clients/client-ui";
import { downloadCsv } from "@/components/owner/dashboard/export-report";
import { clientHref, professionalHref } from "@/components/owner/layout/search-index";
import { EmptyRows, FilterSelect, MetricTile, Pagination, SearchInput, actionClass, primaryClass } from "@/components/owner/professionals/ui";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { formatUsd } from "@/lib/currency";
import { useHydrated } from "@/lib/owner-storage";

const PAGE_SIZE = 8;
const number = new Intl.NumberFormat("en-US");
const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Owner "All Bookings" (Figma 57:8125). */
export function BookingsDirectory() {
  const router = useRouter();
  const hydrated = useHydrated();
  const store = useBookings();
  const { views, events } = store;
  const { filters, patch, reset, active } = useBookingFilters();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);

  const filtered = useMemo(() => applyBookingFilters(views, filters), [views, filters]);
  const metrics = useMemo(() => bookingMetrics(views, events, PLATFORM_BOOKINGS), [views, events]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const professionalNames = useMemo(() => [...new Set(views.map((view) => view.event.professional))].sort(), [views]);
  const clientNames = useMemo(() => [...new Set(views.map((view) => view.event.client ?? ""))].filter(Boolean).sort(), [views]);

  const update = (next: Parameters<typeof patch>[0]) => {
    patch(next);
    setPage(1);
  };
  const clearFilters = () => {
    reset();
    setPage(1);
  };

  const exportCsv = () => {
    const csv = toCsv(
      ["Booking", "Stage", "Date", "Time (ET)", "Professional", "Client", "Appointment type", "Duration (min)", "Session", "Status", "Amount (USD)", "Payment", "Payment ID"],
      filtered.map((view) => [
        view.id,
        view.stage,
        view.event.date,
        formatTimeRange(view.event),
        view.event.professional,
        view.event.client ?? "",
        view.service,
        view.event.duration,
        view.event.mode ?? "",
        view.status,
        view.price.toFixed(2),
        view.payment.status,
        view.payment.id,
      ]),
    );
    downloadCsv("mypaydesk-bookings.csv", csv);
    showToast(`Exported ${filtered.length} booking${filtered.length === 1 ? "" : "s"}${active ? " (filtered)" : ""}`);
  };

  return (
    <div className="space-y-6">
      {/* Figma "Page heading" */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl leading-[1.45] sm:text-[28px]font-semibold tracking-tight text-foreground">All Bookings</h1>
          <p className="mt-1 text-xs leading-[1.45] text-muted-foreground">Platform-wide bookings, appointment activity and payment status.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/owner/calendar" className={actionClass}>
            <CalendarDays className="size-4" aria-hidden />
            Open calendar
          </Link>
          <button type="button" onClick={exportCsv} disabled={!hydrated || filtered.length === 0} className={actionClass}>
            <Download className="size-4" aria-hidden />
            Export bookings
          </button>
          <button type="button" onClick={() => setCreating(true)} disabled={!hydrated} className={primaryClass}>
            <CalendarPlus className="size-4" aria-hidden />
            New booking
          </button>
        </div>
      </div>

      {/* Figma "Booking metrics" */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Total bookings" value={hydrated ? number.format(metrics.total) : "—"} context="Across all professionals" icon={<CalendarCheck className="size-4" aria-hidden />} />
        <MetricTile
          label="Upcoming"
          value={hydrated ? number.format(metrics.upcoming) : "—"}
          context={`Confirmed appointments · ${metrics.pending} pending here`}
          icon={<CalendarDays className="size-4" aria-hidden />}
        />
        <MetricTile label="Rescheduled" value={hydrated ? metrics.rescheduledThisMonth : "—"} context="Schedule changes this month" icon={<CalendarClock className="size-4" aria-hidden />} />
        <MetricTile label="Cancelled" value={hydrated ? metrics.cancelledThisMonth : "—"} context={`Cancellations this month · ${number.format(metrics.cancelled)} all-time`} icon={<CalendarX className="size-4" aria-hidden />} />
      </div>

      {/* Figma "Authority notice" */}
      <AuthorityNotice title="Owner authority granted" level="Granted" icon={<ShieldCheck className="size-[18px] text-primary" aria-hidden />}>
        As platform owner you can confirm, reschedule, edit and cancel upcoming bookings. Every change needs a reason, notifies the client and professional, and is logged.
      </AuthorityNotice>

      {/* Figma "Booking directory" */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-[20px] leading-[1.45] font-semibold text-foreground">All bookings</h2>
            <StatusPill tone="primary">{hydrated ? number.format(filtered.length) : "…"}</StatusPill>
          </div>
          <FilterSelect
            label="Sort bookings"
            value={filters.sort}
            onChange={(sort) => update({ sort: sort as BookingSortKey })}
            options={Object.entries(bookingSortOptions).map(([value, label]) => ({ value, label }))}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput label="Search bookings" value={filters.query} onChange={(query) => update({ query })} placeholder="Search booking, client, professional, service or payment ID…" />
          <FilterSelect
            label="Date"
            value={filters.date}
            highlight={filters.date !== "all"}
            onChange={(date) => update({ date: date as DateOption })}
            options={Object.entries(dateOptions).map(([value, label]) => ({ value, label: `Date: ${label}` }))}
          />
          <FilterSelect
            label="Professional"
            value={filters.professional}
            highlight={filters.professional !== ALL}
            onChange={(professional) => update({ professional })}
            options={[{ value: ALL, label: "Professional: All" }, ...professionalNames.map((name) => ({ value: name, label: name }))]}
          />
          <FilterSelect
            label="Client"
            value={filters.client}
            highlight={filters.client !== ALL}
            onChange={(client) => update({ client })}
            options={[{ value: ALL, label: "Client: All" }, ...clientNames.map((name) => ({ value: name, label: name }))]}
          />
          <FilterSelect
            label="Status"
            value={filters.status}
            highlight={filters.status !== ALL}
            onChange={(status) => update({ status })}
            options={[{ value: ALL, label: "Status: All" }, ...bookingStatuses.map((status) => ({ value: status, label: status }))]}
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

        <Panel title="Bookings" aside={{ label: hydrated ? `${filtered.length} of ${views.length} bookings · ${bookingSortOptions[filters.sort]}` : "Loading…" }}>
          {!hydrated ? (
            <div className="flex h-[420px] items-center justify-center gap-2 text-sm text-muted-foreground">
              <LoaderCircle className="size-5 animate-spin" aria-hidden />
              Loading bookings…
            </div>
          ) : rows.length === 0 ? (
            <EmptyRows
              title="No bookings match these filters"
              description="Try another booking ID, client, professional or payment ID, or widen the date and status filters."
              action={
                <button type="button" onClick={clearFilters} className={primaryClass}>
                  <RotateCcw className="size-4" aria-hidden />
                  Reset filters
                </button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1060px] text-left">
                <TableHead
                  columns={[
                    { label: "Booking", className: "w-[150px]" },
                    { label: "Professional", className: "w-[150px]" },
                    { label: "Client", className: "w-[150px]" },
                    { label: "Appointment", className: "w-[190px]" },
                    { label: "Status", className: "w-[120px]" },
                    { label: "Appointment type", className: "w-[170px]" },
                    { label: "Payment", className: "w-[120px]" },
                    { label: <span className="sr-only">Open</span> },
                  ]}
                />
                <tbody>
                  {rows.map((view) => {
                    const href = `/owner/bookings/${view.id}`;
                    return (
                      <tr
                        key={view.id}
                        onClick={(event) => {
                          if ((event.target as HTMLElement).closest("a,button")) return;
                          router.push(href);
                        }}
                        className="h-[68px] cursor-pointer border-b border-border align-middle transition last:border-0 hover:bg-primary-soft/30"
                      >
                        <td className="pl-5">
                          <Link href={href} className="text-[13px] leading-[1.45] font-semibold text-primary hover:underline">
                            {view.id}
                          </Link>
                          <p className="text-[11px] leading-[1.45] text-muted-foreground">{view.stage}</p>
                        </td>
                        <td>
                          <p className="text-[13px] leading-[1.45] text-foreground">{view.event.professional}</p>
                          <Link href={view.professional ? `/owner/professionals/${view.professional.slug}` : professionalHref(view.event.professional)} className="text-[11px] leading-[1.45] text-muted-foreground hover:text-primary">
                            Professional →
                          </Link>
                        </td>
                        <td>
                          <p className="text-[13px] leading-[1.45] text-foreground">{view.event.client}</p>
                          <Link href={view.client ? `/owner/clients/${view.client.slug}` : clientHref(view.event.client ?? "")} className="text-[11px] leading-[1.45] text-muted-foreground hover:text-primary">
                            Client →
                          </Link>
                        </td>
                        <td>
                          <p className="text-[13px] leading-[1.45] text-foreground">{dateFmt.format(new Date(`${view.event.date}T00:00:00Z`))}</p>
                          <p className="text-[11px] leading-[1.45] text-muted-foreground">{formatTimeRange(view.event)}</p>
                        </td>
                        <td>
                          <BookingStatusBadge status={view.status} />
                        </td>
                        <td>
                          <p className="text-[13px] leading-[1.45] text-foreground">{view.service}</p>
                          <p className="text-[11px] leading-[1.45] text-muted-foreground">
                            {view.event.duration} min · {view.event.mode}
                          </p>
                        </td>
                        <td>
                          <p className="text-[13px] leading-[1.45] font-semibold text-foreground tabular-nums">{formatUsd(view.price)}</p>
                          <StatusPill tone={paymentTone[view.payment.status]}>{view.payment.status}</StatusPill>
                        </td>
                        <td className="pr-5 text-right">
                          <Link href={href} aria-label={`Open ${view.id} · ${formatSlot(view.event)}`} className="inline-flex rounded-md p-1.5 text-muted-foreground hover:bg-primary-soft hover:text-primary">
                            <ChevronRight className="size-4" aria-hidden />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {hydrated && filtered.length > 0 && <Pagination page={currentPage} pageSize={PAGE_SIZE} total={filtered.length} noun="bookings" onPage={setPage} />}
        </Panel>
      </section>

      <p className="flex flex-wrap justify-between gap-2 text-[11px] text-muted-foreground">
        <span>Showing the Platform Calendar sample of {number.format(metrics.total)} platform bookings · snapshot Oct 11, 2026</span>
        <span>All dates in America/New_York · USD</span>
      </p>

      {creating && (
        <NewBookingDialog
          store={store}
          onClose={() => setCreating(false)}
          onCreate={(draft) => {
            const created = store.createBooking(draft);
            setCreating(false);
            showToast(`${created.id} booked · ${created.service} with ${created.professional}, ${formatSlot(created)}`);
            router.push(`/owner/bookings/${created.id}`);
          }}
        />
      )}
    </div>
  );
}
